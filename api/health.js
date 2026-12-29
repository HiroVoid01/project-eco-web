import { getDatabaseUrl, getReadySql } from './_lib/db.js';
import { sendJson } from './_lib/http.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return sendJson(res, 405, { error: `Metode ${req.method} tidak didukung.` });
  }

  if (!getDatabaseUrl()) {
    return sendJson(res, 200, {
      ok: false,
      configured: false,
      message: 'DATABASE_URL belum diatur di environment server.',
    });
  }

  try {
    const sql = await getReadySql();
    await sql`SELECT 1 AS ok`;
    return sendJson(res, 200, {
      ok: true,
      configured: true,
      database: 'neon-postgres',
    });
  } catch (err) {
    console.error('[Health Check Error]', err);
    return sendJson(res, 503, {
      ok: false,
      configured: true,
      message: 'Gagal terhubung ke database PostgreSQL.',
    });
  }
}
