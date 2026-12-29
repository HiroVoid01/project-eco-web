import { createSession, verifyPassword } from '../_lib/auth.js';
import { getReadySql, getWalletSnapshot } from '../_lib/db.js';
import { handleApiError, readJsonBody, requireMethod, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    const body = await readJsonBody(req);
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return sendJson(res, 400, { error: 'Email dan kata sandi wajib diisi.' });
    }

    const sql = await getReadySql();
    const rows = await sql`
      SELECT id, name, email, password_hash, created_at
      FROM users
      WHERE email = ${email}
      LIMIT 1
    `;

    const userRow = rows[0];
    if (!userRow || !verifyPassword(password, userRow.password_hash)) {
      return sendJson(res, 401, { error: 'Email atau kata sandi salah.' });
    }

    await createSession(req, res, sql, userRow.id);
    const wallet = await getWalletSnapshot(sql, userRow.id);

    return sendJson(res, 200, {
      user: {
        id: userRow.id,
        name: userRow.name,
        email: userRow.email,
        createdAt:
          userRow.created_at instanceof Date
            ? userRow.created_at.toISOString()
            : userRow.created_at,
      },
      wallet,
    });
  } catch (err) {
    handleApiError(res, err);
  }
}
