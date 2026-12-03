import crypto from 'node:crypto';
import { getServerConfig, supabaseRest } from './_lib/talakaServer.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  const { midtransServerKey } = getServerConfig();
  if (!midtransServerKey) {
    return res.status(400).json({ ok: false, error: 'MIDTRANS_SERVER_KEY belum diatur.' });
  }

  const body = req.body || {};
  const {
    order_id: orderCode = '',
    status_code: statusCode = '',
    gross_amount: grossAmount = '',
    signature_key: signatureKey = '',
    transaction_status: txStatus = '',
    fraud_status: fraudStatus = '',
    payment_type: paymentType = '',
  } = body;

  if (!orderCode || !statusCode || !grossAmount || !signatureKey) {
    return res.status(400).json({ ok: false, error: 'Payload Midtrans tidak lengkap.' });
  }

  const expectedSig = crypto
    .createHash('sha512')
    .update(`${orderCode}${statusCode}${grossAmount}${midtransServerKey}`)
    .digest('hex');

  if (expectedSig !== signatureKey) {
    return res.status(403).json({ ok: false, error: 'Invalid Midtrans signature.' });
  }

  const isPaid =
    txStatus === 'settlement' ||
    (txStatus === 'capture' && fraudStatus !== 'challenge');

  const note = isPaid
    ? `Pembayaran Midtrans LUNAS (${paymentType || 'online'})`
    : `Status Midtrans: ${txStatus} (${paymentType || 'online'})`;

  await supabaseRest('order_tracking_logs', {
    method: 'POST',
    body: {
      order_code: orderCode,
      status: 'diproses',
      location: 'Pembayaran Midtrans',
      note,
    },
  });

  if (isPaid) {
    await supabaseRest(`orders?order_code=eq.${encodeURIComponent(orderCode)}`, {
      method: 'PATCH',
      body: {
        payment_method: `Midtrans (${paymentType || 'Lunas'})`,
        updated_at: new Date().toISOString(),
      },
    });
  }

  return res.status(200).json({ ok: true, orderCode, paid: isPaid, txStatus });
}
