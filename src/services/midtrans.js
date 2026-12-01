export function getMidtransClientKey() {
  return (import.meta.env.VITE_MIDTRANS_CLIENT_KEY || '').trim();
}

export function isMidtransProduction() {
  return (
    String(import.meta.env.VITE_MIDTRANS_IS_PRODUCTION || '')
      .trim()
      .toLowerCase() === 'true'
  );
}

export function hasMidtransClientKey() {
  return Boolean(getMidtransClientKey());
}

let snapScriptPromise = null;

export function loadMidtransSnapScript() {
  const clientKey = getMidtransClientKey();
  if (!clientKey) {
    return Promise.reject(
      new Error('VITE_MIDTRANS_CLIENT_KEY belum diisi di file .env.')
    );
  }
  if (typeof window !== 'undefined' && window.snap?.pay) {
    return Promise.resolve(window.snap);
  }
  if (snapScriptPromise) return snapScriptPromise;

  snapScriptPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector('script[data-midtrans-snap="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve(window.snap));
      existing.addEventListener('error', () => {
        snapScriptPromise = null;
        reject(new Error('Gagal memuat Midtrans Snap.js.'));
      });
      return;
    }

    const script = document.createElement('script');
    script.src = isMidtransProduction()
      ? 'https://app.midtrans.com/snap/snap.js'
      : 'https://app.sandbox.midtrans.com/snap/snap.js';
    script.setAttribute('data-client-key', clientKey);
    script.setAttribute('data-midtrans-snap', 'true');
    script.async = true;
    script.onload = () => resolve(window.snap);
    script.onerror = () => {
      snapScriptPromise = null;
      reject(new Error('Gagal memuat Midtrans Snap.js.'));
    };
    document.head.appendChild(script);
  });

  return snapScriptPromise;
}

export async function requestMidtransSnapToken(orderPayload) {
  const res = await fetch('/api/midtrans-token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderPayload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.ok || !data.token) {
    throw new Error(data.error || 'Gagal mendapatkan token pembayaran Midtrans.');
  }
  return data;
}

export async function openMidtransPayment(order) {
  const [snap, { token, redirectUrl }] = await Promise.all([
    loadMidtransSnapScript(),
    requestMidtransSnapToken(order),
  ]);

  if (!snap?.pay) {
    if (redirectUrl) {
      window.open(redirectUrl, '_blank', 'noopener,noreferrer');
      return { status: 'pending', redirectUrl };
    }
    throw new Error('Midtrans Snap tidak siap.');
  }

  return new Promise((resolve, reject) => {
    snap.pay(token, {
      onSuccess: (result) => resolve({ status: 'paid', result }),
      onPending: (result) => resolve({ status: 'pending', result }),
      onError: (result) =>
        reject(
          new Error(
            result?.status_message || 'Pembayaran Midtrans gagal diproses.'
          )
        ),
      onClose: () => resolve({ status: 'closed' }),
    });
  });
}
