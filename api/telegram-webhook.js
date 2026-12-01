import { sendTelegramMessage, supabaseRest } from './_lib/talakaServer.js';
import { buildTelegramReply } from './_lib/telegramBot.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    return res.status(200).json({
      ok: true,
      service: 'Talaka.ai Telegram Webhook (Kak Tala)',
      usage: 'Set Telegram setWebhook URL ke endpoint ini dengan TELEGRAM_BOT_TOKEN di Vercel Env.',
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const update = req.body || {};
    const msg = update.message || update.edited_message;
    const chatId = msg?.chat?.id;
    const incomingText = (msg?.text || '').trim();
    const senderName =
      msg?.from?.username || msg?.from?.first_name || `tg_${chatId || 'guest'}`;

    if (!chatId || !incomingText) {
      return res.status(200).json({ ok: true, skipped: true });
    }

    const { reply: replyText, replyMarkup } = await buildTelegramReply({
      incomingText,
      firstName: msg?.from?.first_name || '',
    });
    if (!replyText) {
      return res.status(200).json({ ok: true, skipped: true });
    }

    await supabaseRest('chat_messages', {
      method: 'POST',
      body: [
        {
          session_id: `telegram-${chatId}`,
          username: senderName,
          role: 'user',
          content: incomingText,
          page_context: 'telegram-bot',
        },
        {
          session_id: `telegram-${chatId}`,
          username: senderName,
          role: 'assistant',
          content: replyText,
          page_context: 'telegram-bot',
        },
      ],
    });

    const tgResult = await sendTelegramMessage(chatId, replyText, { replyMarkup });
    return res.status(200).json({ ok: true, telegram: tgResult });
  } catch (err) {
    console.error('Telegram webhook error:', err);
    return res.status(200).json({ ok: false, error: err.message });
  }
}
