// Runner lokal bot Telegram Kak Tala (long polling, tanpa perlu domain HTTPS publik).
// Jalankan:  npm run bot            -> bot aktif membalas chat Telegram
//            npm run bot -- --selftest "pertanyaan"  -> tes jawaban AI tanpa Telegram
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !process.env[key]) process.env[key] = value;
  }
}

loadEnvFile(path.join(ROOT, '.env'));
loadEnvFile(path.join(ROOT, '.env.local'));

// Import setelah env dimuat agar getServerConfig membaca token & API key
const { sendTelegramMessage, sendTelegramPhoto, supabaseRest } = await import(
  '../api/_lib/talakaServer.js'
);
const { buildTelegramReply } = await import('../api/_lib/telegramBot.js');

const TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
const API = `https://api.telegram.org/bot${TOKEN}`;
const chatHistories = new Map();

function log(...args) {
  const time = new Date().toLocaleTimeString('id-ID');
  console.log(`[${time}]`, ...args);
}

async function tg(method, body = {}) {
  const res = await fetch(`${API}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!data.ok) {
    throw new Error(`${method} gagal: ${data.description || res.status}`);
  }
  return data.result;
}

async function runSelfTest(question) {
  log('SELFTEST pertanyaan:', question);
  const { reply } = await buildTelegramReply({ incomingText: question, firstName: 'Tester' });
  log('SELFTEST jawaban Kak Tala:\n' + reply);
}

async function handleMessage(msg) {
  const chatId = msg?.chat?.id;
  const text = (msg?.text || '').trim();
  if (!chatId || !text) return;

  const name = msg.from?.username || msg.from?.first_name || chatId;
  log(`<- ${name}: ${text}`);

  tg('sendChatAction', { chat_id: chatId, action: 'typing' }).catch(() => {});

  const history = chatHistories.get(chatId) || [];
  try {
    const { reply, resetHistory, useHistory, photos, checkoutUrl, replyMarkup } =
      await buildTelegramReply({
        incomingText: text,
        firstName: msg.from?.first_name || '',
        history,
      });

    if (resetHistory) chatHistories.delete(chatId);
    if (useHistory) {
      chatHistories.set(chatId, [
        ...history,
        { role: 'user', content: text },
        { role: 'assistant', content: reply },
      ].slice(-16));
    }

    const senderUsername =
      msg.from?.username || msg.from?.first_name || `tg_${chatId}`;
    supabaseRest('chat_messages', {
      method: 'POST',
      body: [
        {
          session_id: `telegram-${chatId}`,
          username: senderUsername,
          role: 'user',
          content: text,
          page_context: 'telegram-bot',
        },
        {
          session_id: `telegram-${chatId}`,
          username: senderUsername,
          role: 'assistant',
          content: reply,
          page_context: 'telegram-bot',
        },
      ],
    }).catch(() => {});

    const messageText =
      checkoutUrl && !replyMarkup
        ? `${reply}\n\n🛒 Lanjut checkout di web: ${checkoutUrl}`
        : reply;
    const result = await sendTelegramMessage(chatId, messageText, { replyMarkup });
    if (result.sent) {
      log(`-> ${name}: ${reply.replace(/\s+/g, ' ').slice(0, 120)}...`);
    } else {
      log('Gagal kirim balasan:', result.reason);
    }

    if (Array.isArray(photos) && photos.length > 0) {
      tg('sendChatAction', { chat_id: chatId, action: 'upload_photo' }).catch(() => {});
      for (const product of photos) {
        const relPath = String(product.image || '').replace(/^\/+/, '');
        const fullPath = path.join(ROOT, 'public', relPath);
        const caption = `${product.name} (${product.sku}) — ${product.priceFormatted}`;
        const photoRes = await sendTelegramPhoto(chatId, fullPath, caption);
        if (photoRes.sent) {
          log(`-> [FOTO] ${product.sku} terkirim ke ${name}`);
        } else {
          log(`Gagal kirim foto ${product.sku}:`, photoRes.reason);
        }
      }
    }
  } catch (err) {
    log('Error memproses pesan:', err.message);
    await sendTelegramMessage(
      chatId,
      'Maaf Kak, Kak Tala lagi ada gangguan sebentar. Coba kirim ulang ya 🙏'
    );
  }
}

async function startPolling() {
  if (!TOKEN) {
    console.error('TELEGRAM_BOT_TOKEN belum diisi di .env');
    process.exit(1);
  }

  const me = await tg('getMe');
  // Long polling tidak bisa jalan kalau masih ada webhook terdaftar
  await tg('deleteWebhook', { drop_pending_updates: false });
  log(`Bot aktif: @${me.username} (${me.first_name}). Tekan Ctrl+C untuk berhenti.`);

  let offset = 0;
  while (true) {
    try {
      const updates = await tg('getUpdates', {
        offset,
        timeout: 30,
        allowed_updates: ['message', 'edited_message'],
      });
      for (const update of updates) {
        offset = update.update_id + 1;
        const msg = update.message || update.edited_message;
        // Proses tanpa menunggu agar chat dari banyak user tidak saling antre
        handleMessage(msg);
      }
    } catch (err) {
      log('Polling error, coba lagi 3 detik:', err.message);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

const selfTestIdx = process.argv.indexOf('--selftest');
if (selfTestIdx !== -1) {
  const question =
    process.argv.slice(selfTestIdx + 1).join(' ') ||
    'Kak, TB 170 BB 65 cocok sneaker apa buat ngampus?';
  await runSelfTest(question);
} else {
  await startPolling();
}
