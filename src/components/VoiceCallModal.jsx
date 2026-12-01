import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  RefreshCw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import talaTeleponBerbicara from '../assets/telpon/tala-telepon-berbicara.gif';
import talaTeleponBerpamitan from '../assets/telpon/tala-telepon-berpamitan.gif';
import talaTeleponBerpikir from '../assets/telpon/tala-telepon-berpikir.gif';
import talaTeleponBingung from '../assets/telpon/tala-telepon-bingung.gif';
import talaTeleponMendengarkan from '../assets/telpon/tala-telepon-mendengarkan.gif';
import talaTeleponMenghubungkan from '../assets/telpon/tala-telepon-menghubungkan.gif';
import talaTeleponMenunggu from '../assets/telpon/tala-telepon-menunggu.gif';
import talaTeleponMenyapa from '../assets/telpon/tala-telepon-menyapa.gif';
import talaTeleponMintaMaaf from '../assets/telpon/tala-telepon-minta-maaf.gif';
import talaTeleponSenang from '../assets/telpon/tala-telepon-senang.gif';
import {
  createStreamingSpeechQueue,
  hasDeepgramApiKey,
  speakIndonesianAuto,
  stopBrowserIndonesianSpeech,
  transcribeAudioWithDeepgram,
} from '../services/deepgram';
import { playCallSoundEffect } from '../services/callSound';

const CALL_STATE_ASSETS = {
  connecting: talaTeleponMenghubungkan,
  greeting: talaTeleponMenyapa,
  listening: talaTeleponMendengarkan,
  transcribing: talaTeleponBerpikir,
  thinking: talaTeleponBerpikir,
  speaking: talaTeleponBerbicara,
  happy: talaTeleponSenang,
  apologizing: talaTeleponMintaMaaf,
  confused: talaTeleponBingung,
  waiting: talaTeleponMenunggu,
  parting: talaTeleponBerpamitan,
  muted: talaTeleponMendengarkan,
  error: talaTeleponBingung,
};

const UTTERANCE_SILENCE_MS = 750;
const VOICE_START_RMS = 3.2;
const VOICE_HOLD_RMS = 2.4;
const VOICE_START_FRAMES = 3;

function isClosingThanks(transcript) {
  const text = String(transcript || '').toLowerCase();
  const expressedThanks =
    /\b(terima kasih|makasih|makasi|thanks|thank you)\b/.test(text);
  const hasFollowUp =
    /[?]|\b(tapi|tetapi|namun|sekalian|lalu|terus|mau|bisa|tolong|kalau|apakah|ada|tanya|pertanyaan|satu lagi)\b/.test(
      text
    );

  return expressedThanks && !hasFollowUp;
}

function formatCallDuration(totalSec) {
  const mins = String(Math.floor(totalSec / 60)).padStart(2, '0');
  const secs = String(totalSec % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function VoiceCallSession({ onClose, botName, onCallTurn }) {
  const [callState, setCallState] = useState('connecting');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [micLevel, setMicLevel] = useState(0);
  const [lastUserText, setLastUserText] = useState('');
  const [lastBotText, setLastBotText] = useState('');
  const [callError, setCallError] = useState('');

  const isActiveRef = useRef(false);
  const isEndingRef = useRef(false);
  const isMutedRef = useRef(false);
  const speakerOnRef = useRef(true);
  const streamRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const recorderRef = useRef(null);
  const chunksRef = useRef([]);
  const vadRafRef = useRef(null);
  const bargeInRafRef = useRef(null);
  const speechTurnRef = useRef(0);
  const waitingRef = useRef(false);
  const activeAudioRef = useRef(null);
  const activeAudioUrlRef = useRef(null);
  const turnAbortRef = useRef(null);
  const startListeningRef = useRef(null);
  const partingTimerRef = useRef(null);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    speakerOnRef.current = speakerOn;
  }, [speakerOn]);

  const stopBargeInDetection = useCallback(() => {
    if (bargeInRafRef.current) {
      cancelAnimationFrame(bargeInRafRef.current);
      bargeInRafRef.current = null;
    }
  }, []);

  const stopPlayback = useCallback(() => {
    if (turnAbortRef.current) {
      turnAbortRef.current.abort();
      turnAbortRef.current = null;
    }
    if (activeAudioRef.current) {
      if (typeof activeAudioRef.current.cancel === 'function') {
        activeAudioRef.current.cancel();
      } else if (typeof activeAudioRef.current.pause === 'function') {
        activeAudioRef.current.pause();
      }
      activeAudioRef.current = null;
    }
    if (activeAudioUrlRef.current) {
      URL.revokeObjectURL(activeAudioUrlRef.current);
      activeAudioUrlRef.current = null;
    }
    stopBrowserIndonesianSpeech();
  }, []);

  const startBargeInDetection = useCallback(
    (speechTurn) => {
      const analyser = analyserRef.current;
      if (!analyser) return;

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      let voicedFrames = 0;
      const armedAt = Date.now() + 350;

      const monitorVoice = () => {
        if (
          !isActiveRef.current ||
          speechTurnRef.current !== speechTurn
        ) {
          return;
        }

        if (isMutedRef.current || Date.now() < armedAt) {
          bargeInRafRef.current = requestAnimationFrame(monitorVoice);
          return;
        }

        analyser.getByteTimeDomainData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i += 1) {
          const value = (dataArray[i] - 128) / 128;
          sum += value * value;
        }
        const rms = Math.sqrt(sum / dataArray.length) * 100;

        if (rms > 9) {
          voicedFrames += 1;
        } else {
          voicedFrames = 0;
        }

        if (voicedFrames >= 10) {
          stopBargeInDetection();
          speechTurnRef.current += 1;
          stopPlayback();
          startListeningRef.current?.();
          return;
        }

        bargeInRafRef.current = requestAnimationFrame(monitorVoice);
      };

      stopBargeInDetection();
      bargeInRafRef.current = requestAnimationFrame(monitorVoice);
    },
    [stopBargeInDetection, stopPlayback]
  );

  const releaseMediaResources = useCallback(() => {
    isActiveRef.current = false;
    stopBargeInDetection();
    if (vadRafRef.current) {
      cancelAnimationFrame(vadRafRef.current);
      vadRafRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        // Abaikan jika sudah berhenti
      }
    }
    recorderRef.current = null;
    stopPlayback();

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
  }, [stopBargeInDetection, stopPlayback]);

  const beginParting = useCallback(() => {
    if (isEndingRef.current) return;
    isEndingRef.current = true;
    speechTurnRef.current += 1;
    playCallSoundEffect('hangup');
    setCallState('parting');
    releaseMediaResources();
    partingTimerRef.current = setTimeout(() => {
      partingTimerRef.current = null;
      onClose();
    }, 1800);
  }, [onClose, releaseMediaResources]);

  const speakAndThen = useCallback(
    async (
      text,
      nextStep,
      {
        reaction = null,
        reactionDurationMs = 0,
        preferBrowserId = false,
      } = {}
    ) => {
      if (!isActiveRef.current) return;
      if (!speakerOnRef.current) {
        nextStep?.();
        return;
      }

      const speechTurn = speechTurnRef.current + 1;
      speechTurnRef.current = speechTurn;
      stopBargeInDetection();
      stopPlayback();

      if (reaction) {
        setCallState(reaction);
        if (reactionDurationMs > 0) {
          await new Promise((resolve) => setTimeout(resolve, reactionDurationMs));
          if (
            !isActiveRef.current ||
            speechTurnRef.current !== speechTurn
          ) {
            return;
          }
        }
      }

      setCallState('speaking');
      const handleSpeechEnd = () => {
        if (speechTurnRef.current !== speechTurn) return;
        stopBargeInDetection();
        stopPlayback();
        if (isActiveRef.current) nextStep?.();
      };

      try {
        let controller;
        try {
          controller = await speakIndonesianAuto(text, {
            onEnd: handleSpeechEnd,
            onError: handleSpeechEnd,
            preferBrowserId,
          });
        } catch (error) {
          if (!preferBrowserId) throw error;
          controller = await speakIndonesianAuto(text, {
            onEnd: handleSpeechEnd,
            onError: handleSpeechEnd,
          });
        }
        if (
          !isActiveRef.current ||
          speechTurnRef.current !== speechTurn
        ) {
          controller.cancel();
          return;
        }
        activeAudioRef.current = controller;
        startBargeInDetection(speechTurn);
      } catch {
        handleSpeechEnd();
      }
    },
    [startBargeInDetection, stopBargeInDetection, stopPlayback]
  );

  const startListeningTurn = useCallback(() => {
    if (!isActiveRef.current || isEndingRef.current || !streamRef.current) return;

    if (isMutedRef.current) {
      setCallState('muted');
      return;
    }

    const startsWaiting = waitingRef.current;
    setCallState(startsWaiting ? 'waiting' : 'listening');
    stopBargeInDetection();
    setCallError('');

    const preferredMime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
      ? 'audio/webm;codecs=opus'
      : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : '';

    const recorder = preferredMime
      ? new MediaRecorder(streamRef.current, { mimeType: preferredMime })
      : new MediaRecorder(streamRef.current);

    chunksRef.current = [];
    recorderRef.current = recorder;

    let hasSpoken = false;
    let voicedFrames = 0;
    let maxObservedRms = 0;
    let isWaiting = startsWaiting;
    let lastVoiceAt = Date.now();
    const startedAt = Date.now();
    let stoppedManually = false;

    if (audioCtxRef.current?.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) {
        chunksRef.current.push(ev.data);
      }
    };

    recorder.onstop = async () => {
      if (vadRafRef.current) {
        cancelAnimationFrame(vadRafRef.current);
        vadRafRef.current = null;
      }
      setMicLevel(0);

      if (!isActiveRef.current) return;
      if (isMutedRef.current) {
        setCallState('muted');
        return;
      }

      const blob = new Blob(chunksRef.current, {
        type: (recorder.mimeType || 'audio/webm').split(';')[0],
      });

      const analyserDeadWithAudio =
        maxObservedRms === 0 && blob.size >= 8000;

      if ((!hasSpoken && !stoppedManually && !analyserDeadWithAudio) || blob.size < 3500) {
        if (isActiveRef.current) startListeningRef.current?.();
        return;
      }

      if (isActiveRef.current) {
        setCallState('transcribing');
      }
      try {
        const transcript = await transcribeAudioWithDeepgram(blob);
        if (!isActiveRef.current) return;

        setLastUserText(transcript);
        setCallState('thinking');

        const speechTurn = speechTurnRef.current + 1;
        speechTurnRef.current = speechTurn;
        stopBargeInDetection();
        stopPlayback();

        const abortController = new AbortController();
        turnAbortRef.current = abortController;
        const shouldCloseAfterReply = isClosingThanks(transcript);

        let speechQueue = null;
        if (speakerOnRef.current) {
          speechQueue = createStreamingSpeechQueue({
            onStartSpeaking: () => {
              if (!isActiveRef.current || speechTurnRef.current !== speechTurn) {
                return;
              }
              setCallState('speaking');
              startBargeInDetection(speechTurn);
            },
            onAllEnded: () => {
              if (speechTurnRef.current !== speechTurn) return;
              stopBargeInDetection();
              activeAudioRef.current = null;
              if (!isActiveRef.current) return;
              if (shouldCloseAfterReply) {
                beginParting();
              } else {
                startListeningRef.current?.();
              }
            },
            onError: () => {
              if (speechTurnRef.current !== speechTurn) return;
              stopBargeInDetection();
              activeAudioRef.current = null;
              if (isActiveRef.current) startListeningRef.current?.();
            },
          });
          activeAudioRef.current = { cancel: speechQueue.cancel };
        }

        const reply = await onCallTurn(transcript, {
          signal: abortController.signal,
          onSentence: (sentence) => {
            if (!isActiveRef.current || speechTurnRef.current !== speechTurn) {
              return;
            }
            speechQueue?.push(sentence);
          },
        });

        if (turnAbortRef.current === abortController) {
          turnAbortRef.current = null;
        }
        if (!isActiveRef.current || speechTurnRef.current !== speechTurn) {
          speechQueue?.cancel();
          return;
        }

        setLastBotText(reply);

        if (speechQueue) {
          speechQueue.finish();
        } else if (shouldCloseAfterReply) {
          beginParting();
        } else {
          startListeningRef.current?.();
        }
      } catch (err) {
        if (err?.name === 'AbortError' || !isActiveRef.current) return;
        const msg = err?.message || '';
        if (
          msg.includes('tidak terdeteksi') ||
          msg.includes('Rekaman suara kosong') ||
          msg.includes('corrupt or unsupported data')
        ) {
          const retryPrompt =
            'Maaf Kak, suaranya belum terdengar jelas. Boleh diulangi sekali lagi?';
          setLastBotText(retryPrompt);
          speakAndThen(
            retryPrompt,
            () => startListeningRef.current?.(),
            { reaction: 'confused' }
          );
          return;
        }
        setCallError(msg || 'Gagal memproses suara.');
        setTimeout(() => {
          if (isActiveRef.current) startListeningRef.current?.();
        }, 1400);
      }
    };

    recorder.start(250);

    const analyser = analyserRef.current;
    const dataArray = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;

    const monitorSilence = () => {
      if (!isActiveRef.current || recorderRef.current !== recorder) return;
      if (recorder.state !== 'recording') return;

      if (isMutedRef.current) {
        stoppedManually = false;
        recorder.stop();
        return;
      }

      if (analyser && dataArray) {
        analyser.getByteTimeDomainData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i += 1) {
          const val = (dataArray[i] - 128) / 128;
          sum += val * val;
        }
        const rms = Math.sqrt(sum / dataArray.length) * 100;
        if (rms > maxObservedRms) maxObservedRms = rms;
        const normalized = Math.min(100, Math.round(rms * 5));
        setMicLevel(normalized);

        if (!hasSpoken) {
          if (rms > VOICE_START_RMS) {
            voicedFrames += 1;
            if (voicedFrames >= VOICE_START_FRAMES) {
              if (isWaiting) {
                isWaiting = false;
                waitingRef.current = false;
                setCallState('listening');
              }
              hasSpoken = true;
              lastVoiceAt = Date.now();
            }
          } else {
            voicedFrames = 0;
          }
        } else if (rms > VOICE_HOLD_RMS) {
          lastVoiceAt = Date.now();
        }
      }

      const now = Date.now();
      const silenceMs = now - lastVoiceAt;
      const totalMs = now - startedAt;

      if (analyser && !hasSpoken && !isWaiting && totalMs > 6000) {
        isWaiting = true;
        waitingRef.current = true;
        setCallState('waiting');
      }

      if ((hasSpoken && silenceMs > UTTERANCE_SILENCE_MS) || totalMs > 12000) {
        stoppedManually = hasSpoken;
        recorder.stop();
        return;
      }

      vadRafRef.current = requestAnimationFrame(monitorSilence);
    };

    vadRafRef.current = requestAnimationFrame(monitorSilence);
  }, [
    onCallTurn,
    beginParting,
    speakAndThen,
    startBargeInDetection,
    stopBargeInDetection,
    stopPlayback,
  ]);

  useEffect(() => {
    startListeningRef.current = startListeningTurn;
  }, [startListeningTurn]);

  useEffect(() => {
    let cancelled = false;
    isActiveRef.current = true;

    async function initCall() {
      if (!hasDeepgramApiKey()) {
        setCallError('VITE_DEEPGRAM_API_KEY belum diisi di file .env.');
        setCallState('error');
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        setCallError('Browser ini tidak mendukung akses mikrofon.');
        setCallState('error');
        return;
      }

      try {
        let stream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
        } catch (firstErr) {
          const name = firstErr?.name || '';
          if (
            name === 'NotReadableError' ||
            name === 'TrackStartError' ||
            name === 'OverconstrainedError'
          ) {
            await new Promise((r) => setTimeout(r, 250));
            if (cancelled || !isActiveRef.current) return;
            try {
              stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            } catch (secondErr) {
              // Fallback jika perangkat mic default Windows bermasalah (mis. virtual/Bluetooth mic)
              const devices =
                (await navigator.mediaDevices.enumerateDevices?.().catch(() => [])) || [];
              const mics = devices.filter((d) => d.kind === 'audioinput' && d.deviceId);
              for (const mic of mics) {
                if (cancelled || !isActiveRef.current) return;
                try {
                  stream = await navigator.mediaDevices.getUserMedia({
                    audio: { deviceId: { exact: mic.deviceId } },
                  });
                  break;
                } catch {
                  // Coba perangkat audioinput berikutnya
                }
              }
              if (!stream) throw secondErr;
            }
          } else {
            throw firstErr;
          }
        }
        if (cancelled || !isActiveRef.current) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;

        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          try {
            const ctx = new AudioCtx();
            if (ctx.state === 'suspended') {
              await ctx.resume().catch(() => {});
            }
            const source = ctx.createMediaStreamSource(stream);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 512;
            source.connect(analyser);
            audioCtxRef.current = ctx;
            analyserRef.current = analyser;
          } catch {
            // Tetap lanjut dengan MediaRecorder walau AudioContext dibatasi browser
          }
        }

        if (cancelled || !isActiveRef.current) return;
        const greeting = 'Halo!';
        setLastBotText(greeting);
        speakAndThen(greeting, () => startListeningRef.current?.(), {
          preferBrowserId: true,
        });
      } catch (err) {
        if (!cancelled) {
          const errName = err?.name || '';
          const msg =
            errName === 'NotFoundError' || errName === 'DevicesNotFoundError'
              ? 'Mikrofon tidak ditemukan di perangkat ini. Cek sambungan mic/headset lalu coba lagi.'
              : errName === 'NotReadableError' || errName === 'TrackStartError'
                ? 'Mikrofon sedang dipakai aplikasi lain. Tutup aplikasi lain yang memakai mic lalu coba lagi.'
                : errName === 'NotAllowedError' || errName === 'PermissionDeniedError'
                  ? 'Akses mikrofon ditolak. Izinkan mikrofon di browser untuk mulai telepon.'
                  : err?.message || 'Gagal mengakses mikrofon di browser.';
          setCallError(msg);
          setCallState('error');
        }
      }
    }

    // Tunda 60ms agar React StrictMode double-mount tidak memanggil getUserMedia 2x bersamaan
    const initTimer = setTimeout(() => {
      if (!cancelled) initCall();
    }, 60);

    const timer = setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);

    return () => {
      cancelled = true;
      clearTimeout(initTimer);
      clearInterval(timer);
      if (partingTimerRef.current) {
        clearTimeout(partingTimerRef.current);
        partingTimerRef.current = null;
      }
      releaseMediaResources();
    };
  }, [botName, releaseMediaResources, speakAndThen]);

  const handleToggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      if (!next && callState === 'muted') {
        startListeningRef.current?.();
      }
      return next;
    });
  };

  const handleHangUp = beginParting;

  const statusMeta = {
    connecting: {
      label: 'Menghubungkan ke Deepgram Voice...',
      badge: 'CONNECTING',
      ring: 'border-slate-500/40',
    },
    greeting: {
      label: `${botName} menyapa...`,
      badge: 'GREETING',
      ring: 'border-emerald-400',
    },
    listening: {
      label: 'Mendengarkan suaramu (bicara langsung)...',
      badge: 'LISTENING',
      ring: 'border-rose-400',
    },
    transcribing: {
      label: 'Deepgram menerjemahkan suaramu...',
      badge: 'STT_NOVA2',
      ring: 'border-amber-400',
    },
    thinking: {
      label: `${botName} sedang menyiapkan saran gaya...`,
      badge: 'THINKING',
      ring: 'border-blue-400',
    },
    speaking: {
      label: `${botName} sedang berbicara...`,
      badge: 'TTS_AURA2',
      ring: 'border-emerald-400',
    },
    happy: {
      label: 'Tala senang mendengar kabar baik...',
      badge: 'HAPPY',
      ring: 'border-emerald-400',
    },
    apologizing: {
      label: 'Tala sedang menyiapkan bantuan...',
      badge: 'APOLOGY',
      ring: 'border-amber-400',
    },
    confused: {
      label: 'Tala belum menangkap ucapanmu...',
      badge: 'UNCLEAR',
      ring: 'border-amber-400',
    },
    waiting: {
      label: 'Tala menunggu kamu bicara...',
      badge: 'WAITING',
      ring: 'border-slate-400',
    },
    parting: {
      label: 'Tala berpamitan...',
      badge: 'ENDING',
      ring: 'border-rose-400',
    },
    muted: {
      label: 'Mikrofon dimatikan (Mute)',
      badge: 'MUTED',
      ring: 'border-slate-600',
    },
    error: {
      label: 'Koneksi suara bermasalah',
      badge: 'ERROR',
      ring: 'border-rose-500',
    },
  }[callState];

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-end sm:items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-3xl bg-slate-900 border border-white/15 text-white shadow-2xl flex flex-col">
        {/* Top Call Bar */}
        <div className="px-4 sm:px-6 pt-4 sm:pt-5 pb-3 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono font-bold tracking-wider text-emerald-300">
              VOICE_CALL · {statusMeta.badge}
            </span>
          </div>
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-mono font-bold text-white">
            {formatCallDuration(elapsedSec)}
          </span>
        </div>

        {/* Center Avatar & Live Audio Pulse */}
        <div className="px-4 sm:px-6 py-5 sm:py-7 flex flex-col items-center text-center space-y-4">
          <div className="relative flex items-center justify-center">
            <div
              style={{
                transform: `scale(${
                  callState === 'listening'
                    ? 1 + Math.min(0.28, micLevel / 250)
                    : callState === 'speaking'
                      ? 1.15
                      : 1
                })`,
              }}
              className={`absolute -inset-3 rounded-full border-2 ${statusMeta.ring} transition-transform duration-150 ${
                callState === 'speaking' || callState === 'listening'
                  ? 'opacity-80 animate-pulse'
                  : 'opacity-30'
              }`}
            />
            <div className="w-24 h-24 rounded-full bg-white p-2 shadow-xl relative z-10 flex items-center justify-center overflow-hidden">
              <img
                src={CALL_STATE_ASSETS[callState] || talaTeleponMendengarkan}
                alt={botName}
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <div>
            <h3 className="text-xl font-black tracking-tight text-white">
              {botName}
            </h3>
            <p className="text-xs text-slate-300 mt-1 flex items-center justify-center gap-1.5">
              {(callState === 'transcribing' ||
                callState === 'thinking' ||
                callState === 'connecting') && (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#D6B7A5]" />
              )}
              <span>{statusMeta.label}</span>
            </p>
          </div>

          {/* Live Transcript & Reply Preview */}
          <div className="w-full rounded-2xl bg-white/5 border border-white/10 p-3.5 text-left space-y-2 min-h-[96px]">
            {callError ? (
              <div className="text-xs text-rose-300 font-medium">{callError}</div>
            ) : (
              <>
                {lastUserText && (
                  <div className="text-[11px] text-slate-300">
                    <span className="font-mono font-bold text-rose-300">
                      KAMU:
                    </span>{' '}
                    {lastUserText}
                  </div>
                )}
                {lastBotText ? (
                  <div className="text-xs text-white leading-relaxed line-clamp-3">
                    <span className="font-mono font-bold text-emerald-300">
                      {botName.toUpperCase()}:
                    </span>{' '}
                    {lastBotText}
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#D6B7A5]" />
                    <span>
                      Bicara santai seperti telepon biasa. Semua percakapan juga
                      otomatis tersimpan di chat.
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Bottom Call Controls */}
        <div className="px-4 sm:px-6 pb-5 sm:pb-6 pt-2 flex items-center justify-center gap-5 sm:gap-4">
          <button
            type="button"
            onClick={handleToggleMute}
            disabled={callState === 'parting'}
            className={`w-14 h-14 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border transition cursor-pointer ${
              isMuted
                ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                : 'bg-white/10 border-white/15 text-white hover:bg-white/20'
            }`}
            title={isMuted ? 'Nyalakan Mikrofon' : 'Matikan Mikrofon (Mute)'}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={handleHangUp}
            disabled={callState === 'parting'}
            className="w-16 h-16 sm:w-14 sm:h-14 rounded-full bg-rose-600 hover:bg-rose-700 text-white flex items-center justify-center shadow-lg shadow-rose-900/40 transition cursor-pointer"
            title="Tutup Telepon"
          >
            <PhoneOff className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={() => {
              setSpeakerOn((prev) => {
                const next = !prev;
                if (!next) {
                  if (callState === 'speaking') {
                    stopBargeInDetection();
                    speechTurnRef.current += 1;
                    stopPlayback();
                    startListeningRef.current?.();
                  } else {
                    stopPlayback();
                  }
                }
                return next;
              });
            }}
            disabled={callState === 'parting'}
            className={`w-14 h-14 sm:w-12 sm:h-12 rounded-full flex items-center justify-center border transition cursor-pointer ${
              !speakerOn
                ? 'bg-slate-800 border-white/15 text-slate-400'
                : 'bg-white/10 border-white/15 text-white hover:bg-white/20'
            }`}
            title={speakerOn ? 'Matikan Speaker' : 'Nyalakan Speaker'}
          >
            {speakerOn ? (
              <Volume2 className="w-5 h-5" />
            ) : (
              <VolumeX className="w-5 h-5" />
            )}
          </button>
        </div>

        <div className="pb-3 text-center text-[10px] font-mono text-slate-500 flex items-center justify-center gap-1">
          <Phone className="w-3 h-3" />
          <span>POWERED BY DEEPGRAM NOVA-2 &amp; AURA-2</span>
        </div>
      </div>
    </div>
  );
}

export default function VoiceCallModal({
  isOpen,
  onClose,
  botName = 'Kak Tala',
  onCallTurn,
}) {
  if (!isOpen) return null;
  return (
    <VoiceCallSession
      onClose={onClose}
      botName={botName}
      onCallTurn={onCallTurn}
    />
  );
}
