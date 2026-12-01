export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: { message: 'Method Not Allowed' } });
  }

  const authHeader =
    req.headers.authorization ||
    (process.env.VITE_DEEPSEEK_API_KEY
      ? `Bearer ${process.env.VITE_DEEPSEEK_API_KEY.trim()}`
      : '');

  if (!authHeader) {
    return res.status(401).json({ error: { message: 'API key tidak tersedia.' } });
  }

  try {
    const upstream = await fetch('https://api.netra.sh/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify(req.body || {}),
    });

    const contentType = upstream.headers.get('content-type') || 'application/json';
    res.status(upstream.status);
    res.setHeader('Content-Type', contentType);

    if (req.body?.stream && upstream.body && contentType.includes('text/event-stream')) {
      res.setHeader('Cache-Control', 'no-cache');
      const reader = upstream.body.getReader();
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        res.write(Buffer.from(value));
      }
      return res.end();
    }

    const text = await upstream.text();
    return res.send(text);
  } catch (err) {
    return res.status(502).json({
      error: { message: err.message || 'Gagal menghubungi Netra API.' },
    });
  }
}
