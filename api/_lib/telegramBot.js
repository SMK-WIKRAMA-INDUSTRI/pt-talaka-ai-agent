import {
  findMentionedProducts,
  TALAKA_PRODUCTS,
} from '../../src/data/talakaCatalog.js';
import {
  askKakTalaServer,
  fetchCatalogSummaryText,
  lookupOrderStatusMessage,
} from './talakaServer.js';

const MAX_HISTORY_TURNS = 8;

function buildSystemPrompt(catalog) {
  return [
    'Kamu adalah Kak Tala, AI Customer Service & Teman Gaya jujur dari toko fashion Talaka.ai di Telegram.',
    'Jawab dalam Bahasa Indonesia ramah, hangat, jujur soal proporsi TB/BB, ringkas (maks 4 kalimat), tanpa menyebut angka stok persis (cukup Tersedia / Stok Sedikit / Habis).',
    'PENTING: Kamu BISA mengirim foto produk langsung di Telegram! JANGAN pernah bilang "belum bisa mengirim gambar/foto". Cukup sebutkan nama produk beserta kode SKU-nya (misal SNK-006, KMJ-010) agar sistem otomatis mengirimkan fotonya ke pelanggan.',
    'Jangan pakai tabel atau heading.',
    'Jika pelanggan ingin checkout, arahkan untuk sebutkan Nama, Alamat, dan Metode Bayar atau klik checkout di web Talaka.ai.',
    '',
    'KATALOG LIVE TALAKA:',
    catalog,
  ].join('\n');
}

function startMessage(firstName) {
  return (
    `Halo Kak ${firstName || ''}! 👋\n` +
    `Aku *Kak Tala*, AI Fashion Stylist & CS dari *Talaka.ai*.\n\n` +
    `Kamu bisa:\n` +
    `• Tanya ukuran TB/BB & cek stok\n` +
    `• Minta rekomendasi outfit jujur sesuai acara\n` +
    `• Lacak paket dengan ketik: /status TLK-1234\n` +
    `• Mulai obrolan baru: /reset\n\n` +
    `Ada yang bisa Kak Tala bantu hari ini?`
  );
}

function resolveTelegramPhotos({ incomingText, reply, history = [] }) {
  const wantsPhoto = /\b(foto|fotonya|gambar|gambarnya|lihat|liat|tunjukin|tunjukkan|kirim.*foto|pic|preview|wujud|penampakan)\b/i.test(
    incomingText
  );

  let matched = findMentionedProducts(reply, TALAKA_PRODUCTS);
  if (matched.length === 0) {
    matched = findMentionedProducts(incomingText, TALAKA_PRODUCTS);
  }
  if (matched.length === 0 && wantsPhoto && history.length > 0) {
    for (let i = history.length - 1; i >= 0; i -= 1) {
      const prev = findMentionedProducts(history[i]?.content || '', TALAKA_PRODUCTS);
      if (prev.length > 0) {
        matched = prev;
        break;
      }
    }
  }

  const limit = wantsPhoto ? 3 : 2;
  return matched.filter((p) => p.image).slice(0, limit);
}

/**
 * Logika balasan bot yang dipakai bersama oleh webhook Vercel dan runner lokal (long polling).
 * `history` adalah array { role, content } milik chat tersebut (boleh kosong).
 */
export async function buildTelegramReply({ incomingText, firstName = '', history = [] }) {
  const text = String(incomingText || '').trim();
  if (!text) return { reply: '', resetHistory: false, useHistory: false, photos: [] };

  if (/^\/start\b/i.test(text)) {
    return { reply: startMessage(firstName), resetHistory: true, useHistory: false, photos: [] };
  }

  if (/^\/reset\b/i.test(text)) {
    return {
      reply: 'Siap Kak, obrolan sudah aku mulai dari awal lagi. Mau cari outfit apa nih? ✨',
      resetHistory: true,
      useHistory: false,
      photos: [],
    };
  }

  if (/^\/status\b/i.test(text)) {
    const code = text.replace(/^\/status\b/i, '').trim();
    const reply = code
      ? await lookupOrderStatusMessage(code)
      : 'Ketik kode pesanannya ya Kak, contoh: /status TLK-1234';
    return { reply, resetHistory: false, useHistory: false, photos: [] };
  }

  const catalog = await fetchCatalogSummaryText();
  const reply = await askKakTalaServer({
    systemPrompt: buildSystemPrompt(catalog),
    userMessage: text,
    history: history.slice(-MAX_HISTORY_TURNS * 2),
  });

  const finalReply =
    reply || 'Maaf Kak, Kak Tala lagi belum bisa jawab. Coba kirim ulang ya.';
  const photos = resolveTelegramPhotos({
    incomingText: text,
    reply: finalReply,
    history,
  });

  return {
    reply: finalReply,
    resetHistory: false,
    useHistory: true,
    photos,
  };
}
