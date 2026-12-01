const DEEPGRAM_LISTEN_URL =
  'https://api.deepgram.com/v1/listen?model=nova-2&language=id&smart_format=true&punctuate=true';
const DEEPGRAM_SPEAK_URL =
  'https://api.deepgram.com/v2/speak?model=flux-dewi-id';

export function getDeepgramApiKey() {
  return (import.meta.env.VITE_DEEPGRAM_API_KEY || '').trim();
}

export function hasDeepgramApiKey() {
  return Boolean(getDeepgramApiKey());
}

function cleanTextForSpeech(raw) {
  return String(raw || '')
    .replace(/\[TALAKA_CHECKOUT\][\s\S]*?\[\/TALAKA_CHECKOUT\]/g, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/`([^`\n]+)`/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/\[[^\]]+\]/g, '')
    .replace(/[^\p{L}\p{N}\s.,!?%:/-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 950);
}

/**
 * Speech-to-Text (STT): Ubah rekaman suara dari browser menjadi teks Bahasa Indonesia
 * menggunakan Deepgram Listen API (model nova-2, language=id).
 */
export async function transcribeAudioWithDeepgram(audioBlob) {
  const apiKey = getDeepgramApiKey();
  if (!apiKey) {
    throw new Error(
      'API key Deepgram belum diisi. Tambahkan VITE_DEEPGRAM_API_KEY di file .env.'
    );
  }
  if (!audioBlob || audioBlob.size === 0) {
    throw new Error('Rekaman suara kosong. Coba bicara lebih dekat ke mikrofon.');
  }

  const rawType = audioBlob.type || 'audio/webm';
  const contentType = rawType.split(';')[0].trim() || 'audio/webm';
  const response = await fetch(DEEPGRAM_LISTEN_URL, {
    method: 'POST',
    headers: {
      Authorization: `Token ${apiKey}`,
      'Content-Type': contentType,
    },
    body: audioBlob,
  });

  if (!response.ok) {
    const errText = await response.text();
    if (response.status === 401 || response.status === 403) {
      throw new Error('Token Deepgram tidak valid atau kedaluwarsa (401).');
    }
    if (response.status === 402) {
      throw new Error('Kuota / saldo Deepgram habis (402).');
    }
    throw new Error(`Deepgram STT gagal (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const transcript =
    data?.results?.channels?.[0]?.alternatives?.[0]?.transcript?.trim() || '';

  if (!transcript) {
    throw new Error(
      'Suara tidak terdeteksi atau kurang jelas. Coba rekam ulang ya.'
    );
  }

  return transcript;
}

/**
 * Text-to-Speech (TTS): Ubah balasan teks AI menjadi audio MP3 menggunakan Deepgram Speak API.
 * Mengembalikan Blob URL audio (audio/mpeg).
 */
export async function synthesizeSpeechWithDeepgram(text) {
  const apiKey = getDeepgramApiKey();
  if (!apiKey) {
    throw new Error(
      'API key Deepgram belum diisi. Tambahkan VITE_DEEPGRAM_API_KEY di file .env.'
    );
  }

  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) {
    throw new Error('Tidak ada teks yang bisa dibacakan.');
  }

  const response = await fetch(DEEPGRAM_SPEAK_URL, {
    method: 'POST',
    headers: {
      Authorization: `Token ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ text: cleaned }),
  });

  if (!response.ok) {
    const errText = await response.text();
    if (response.status === 401 || response.status === 403) {
      throw new Error('Token Deepgram tidak valid untuk TTS (401).');
    }
    throw new Error(`Deepgram TTS gagal (${response.status}): ${errText}`);
  }

  const audioBlob = await response.blob();
  return URL.createObjectURL(audioBlob);
}

function pickIndonesianBrowserVoice(voices) {
  const idVoices = (voices || []).filter((v) =>
    (v.lang || '').toLowerCase().startsWith('id')
  );
  if (idVoices.length === 0) return null;

  return (
    idVoices.find((v) => /gadis|google bahasa indonesia|natural/i.test(v.name)) ||
    idVoices.find((v) => /female|wanita|damayanti/i.test(v.name)) ||
    idVoices[0]
  );
}

function loadBrowserVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve([]);
  }
  const existing = window.speechSynthesis.getVoices();
  if (existing && existing.length > 0) {
    return Promise.resolve(existing);
  }
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      resolve(window.speechSynthesis.getVoices() || []);
    }, 300);
    window.speechSynthesis.onvoiceschanged = () => {
      clearTimeout(timer);
      resolve(window.speechSynthesis.getVoices() || []);
    };
  });
}

export function stopBrowserIndonesianSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function splitSentencesForSpeech(raw) {
  const cleaned = cleanTextForSpeech(raw);
  if (!cleaned) return [];
  const parts = cleaned.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [cleaned];
  const merged = [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    if (merged.length > 0 && merged[merged.length - 1].length < 28) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${trimmed}`;
    } else {
      merged.push(trimmed);
    }
  }
  return merged;
}

/**
 * Antrean TTS berbasis kalimat dengan prefetch paralel:
 * Kalimat ke-1 langsung diputar begitu siap, sementara kalimat ke-2 dst
 * sudah di-synthesize di background agar tidak ada jeda antar kalimat.
 */
export function createStreamingSpeechQueue({
  onStartSpeaking,
  onAllEnded,
  onError,
  preferBrowserId = false,
} = {}) {
  let cancelled = false;
  let finishedInput = false;
  let startedSpeaking = false;
  let currentAudio = null;
  let currentUrl = null;
  const queue = []; // Array<{ promise: Promise<string | null>, text: string }>
  let isPlayingLoop = false;

  const cleanupCurrentAudio = () => {
    if (currentAudio) {
      currentAudio.onended = null;
      currentAudio.onerror = null;
      currentAudio.pause();
      currentAudio = null;
    }
    if (currentUrl) {
      URL.revokeObjectURL(currentUrl);
      currentUrl = null;
    }
  };

  const playBrowserUtterance = (sentence) =>
    new Promise((resolve) => {
      if (cancelled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        resolve();
        return;
      }
      loadBrowserVoices().then((voices) => {
        if (cancelled) {
          resolve();
          return;
        }
        const idVoice = pickIndonesianBrowserVoice(voices);
        if (!idVoice) {
          resolve();
          return;
        }
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(sentence);
        utterance.voice = idVoice;
        utterance.lang = idVoice.lang || 'id-ID';
        utterance.rate = 1.04;
        utterance.pitch = 1.03;
        let settled = false;
        const safetyTimer = setTimeout(() => {
          if (settled) return;
          settled = true;
          resolve();
        }, Math.max(2500, sentence.length * 90));
        const finish = () => {
          if (settled) return;
          settled = true;
          clearTimeout(safetyTimer);
          resolve();
        };
        utterance.onend = finish;
        utterance.onerror = finish;
        if (!startedSpeaking) {
          startedSpeaking = true;
          onStartSpeaking?.();
        }
        window.speechSynthesis.speak(utterance);
      });
    });

  const playUrl = (url) =>
    new Promise((resolve, reject) => {
      if (cancelled) {
        URL.revokeObjectURL(url);
        resolve();
        return;
      }
      const audio = new Audio(url);
      currentAudio = audio;
      currentUrl = url;

      audio.onended = () => {
        cleanupCurrentAudio();
        resolve();
      };
      audio.onerror = () => {
        cleanupCurrentAudio();
        reject(new Error('Gagal memutar audio Deepgram.'));
      };

      if (!startedSpeaking) {
        startedSpeaking = true;
        onStartSpeaking?.();
      }
      audio.play().catch((err) => {
        cleanupCurrentAudio();
        reject(err);
      });
    });

  const drainQueue = async () => {
    if (isPlayingLoop) return;
    isPlayingLoop = true;

    try {
      while (!cancelled && queue.length > 0) {
        const item = queue.shift();
        const url = await item.promise;
        if (cancelled) {
          if (url) URL.revokeObjectURL(url);
          break;
        }
        if (url) {
          try {
            await playUrl(url);
          } catch {
            await playBrowserUtterance(item.text);
          }
        } else {
          await playBrowserUtterance(item.text);
        }
      }

      if (!cancelled && finishedInput && queue.length === 0) {
        onAllEnded?.();
      }
    } catch (err) {
      if (!cancelled) onError?.(err);
    } finally {
      isPlayingLoop = false;
      if (!cancelled && queue.length > 0) {
        drainQueue();
      }
    }
  };

  const push = (rawSentence) => {
    if (cancelled) return;
    const cleaned = cleanTextForSpeech(rawSentence);
    if (!cleaned) return;

    const useDeepgram = !preferBrowserId && hasDeepgramApiKey();
    const promise = useDeepgram
      ? synthesizeSpeechWithDeepgram(cleaned).catch(() => null)
      : Promise.resolve(null);

    queue.push({ promise, text: cleaned });
    drainQueue();
  };

  const finish = () => {
    finishedInput = true;
    if (!cancelled && !isPlayingLoop && queue.length === 0) {
      onAllEnded?.();
    }
  };

  const cancel = () => {
    cancelled = true;
    cleanupCurrentAudio();
    stopBrowserIndonesianSpeech();
    while (queue.length > 0) {
      const item = queue.shift();
      item.promise.then((url) => {
        if (url) URL.revokeObjectURL(url);
      });
    }
  };

  return { push, finish, cancel };
}

/**
 * Putar suara AI dengan aksen Bahasa Indonesia asli (Deepgram Aura-2 dengan
 * pipelining per kalimat agar respons langsung terdengar tanpa menunggu seluruh teks).
 */
export async function speakIndonesianAuto(
  text,
  { onReady, onEnd, onError, preferBrowserId = false } = {}
) {
  const sentences = splitSentencesForSpeech(text);
  if (sentences.length === 0) {
    throw new Error('Tidak ada teks yang bisa dibacakan.');
  }

  if (preferBrowserId || !hasDeepgramApiKey()) {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const voices = await loadBrowserVoices();
      const idVoice = pickIndonesianBrowserVoice(voices);
      if (idVoice) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(sentences.join(' '));
        utterance.voice = idVoice;
        utterance.lang = idVoice.lang || 'id-ID';
        utterance.rate = 1.03;
        utterance.pitch = 1.04;

        let finished = false;
        const safetyTimer = setTimeout(() => {
          if (finished) return;
          finished = true;
          onEnd?.();
        }, Math.max(2500, sentences.join(' ').length * 90));
        utterance.onend = () => {
          if (finished) return;
          finished = true;
          clearTimeout(safetyTimer);
          onEnd?.();
        };
        utterance.onerror = (ev) => {
          if (finished) return;
          finished = true;
          clearTimeout(safetyTimer);
          if (ev?.error === 'interrupted' || ev?.error === 'canceled') {
            onEnd?.();
            return;
          }
          onError?.(new Error('Gagal memutar suara Bahasa Indonesia.'));
        };

        onReady?.();
        window.speechSynthesis.speak(utterance);
        return {
          mode: 'browser-id',
          cancel: () => {
            finished = true;
            clearTimeout(safetyTimer);
            window.speechSynthesis.cancel();
          },
        };
      }
    }
  }

  const speechQueue = createStreamingSpeechQueue({
    onStartSpeaking: () => onReady?.(),
    onAllEnded: () => onEnd?.(),
    onError: (err) => onError?.(err),
    preferBrowserId,
  });

  sentences.forEach((s) => speechQueue.push(s));
  speechQueue.finish();

  return {
    mode: 'deepgram-pipelined',
    cancel: speechQueue.cancel,
  };
}
