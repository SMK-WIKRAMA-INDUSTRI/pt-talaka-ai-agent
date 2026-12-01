import { getServerConfig } from './_lib/talakaServer.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  const { midtransServerKey, midtransIsProduction } = getServerConfig();
  if (!midtransServerKey) {
    return res.status(400).json({
      ok: false,
      error: 'MIDTRANS_SERVER_KEY belum diisi di file .env.',
    });
  }

  const {
    orderCode = '',
    totalPrice = 0,
    customerName = '',
    customerPhone = '',
    shippingAddress = '',
    items = [],
  } = req.body || {};

  const grossAmount = Math.round(Number(totalPrice) || 0);
  if (!orderCode || grossAmount <= 0) {
    return res.status(400).json({
      ok: false,
      error: 'orderCode dan totalPrice harus valid.',
    });
  }

  const snapBaseUrl = midtransIsProduction
    ? 'https://app.midtrans.com/snap/v1/transactions'
    : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

  const authHeader = `Basic ${Buffer.from(`${midtransServerKey}:`).toString('base64')}`;
  const itemDetails = Array.isArray(items) && items.length > 0
    ? items.map((it, idx) => ({
        id: String(it.sku || `ITEM-${idx + 1}`).slice(0, 50),
        price: Math.round(Number(it.price) || 0),
        quantity: Math.max(1, Math.round(Number(it.qty) || 1)),
        name: String(`${it.name || 'Produk Talaka'} (${it.color || '-'}, ${it.size || '-'})`).slice(0, 50),
      }))
    : undefined;

  // Pastikan jumlah item_details sama persis dengan gross_amount jika ada diskon/selisih
  const itemsSum = itemDetails
    ? itemDetails.reduce((sum, it) => sum + it.price * it.quantity, 0)
    : 0;

  const payload = {
    transaction_details: {
      order_id: String(orderCode).slice(0, 50),
      gross_amount: grossAmount,
    },
    ...(itemDetails && itemsSum === grossAmount ? { item_details: itemDetails } : {}),
    customer_details: {
      first_name: String(customerName || 'Pelanggan Talaka').slice(0, 50),
      phone: String(customerPhone || '').slice(0, 20),
      shipping_address: {
        address: String(shippingAddress || '').slice(0, 200),
      },
    },
  };

  try {
    const response = await fetch(snapBaseUrl, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.token) {
      return res.status(response.status || 502).json({
        ok: false,
        error: data.error_messages?.join(', ') || 'Gagal membuat transaksi Midtrans.',
      });
    }

    return res.status(200).json({
      ok: true,
      token: data.token,
      redirectUrl: data.redirect_url || '',
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err.message || 'Gagal menghubungi Midtrans.',
    });
  }
}
