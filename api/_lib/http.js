export function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

export async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return req.body.trim() ? JSON.parse(req.body) : {};
  }

  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf-8').trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

export function requireMethod(req, res, expectedMethod) {
  if (req.method !== expectedMethod) {
    res.setHeader('Allow', expectedMethod);
    sendJson(res, 405, { error: `Metode ${req.method} tidak didukung.` });
    return false;
  }
  return true;
}

export function handleApiError(res, err) {
  if (err?.code === 'DB_NOT_CONFIGURED') {
    sendJson(res, 503, {
      error:
        'Database belum terhubung. Hubungkan integrasi Neon Postgres di Vercel (variabel DATABASE_URL) untuk mengaktifkan sistem akun.',
      code: 'DB_NOT_CONFIGURED',
    });
    return;
  }

  if (err instanceof SyntaxError) {
    sendJson(res, 400, { error: 'Format permintaan JSON tidak valid.' });
    return;
  }

  console.error('[EcoBottle API Error]', err);
  sendJson(res, 500, {
    error: 'Terjadi kesalahan pada server database. Silakan coba beberapa saat lagi.',
  });
}
