import { createSession, getAdminEmail, hashPassword } from '../_lib/auth.js';
import { getReadySql, getWalletSnapshot } from '../_lib/db.js';
import { handleApiError, readJsonBody, requireMethod, sendJson } from '../_lib/http.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    const body = await readJsonBody(req);
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (name.length < 2 || name.length > 80) {
      return sendJson(res, 400, { error: 'Nama lengkap harus terdiri dari 2–80 karakter.' });
    }
    if (!EMAIL_RE.test(email)) {
      return sendJson(res, 400, { error: 'Format email tidak valid.' });
    }
    if (password.length < 6 || password.length > 128) {
      return sendJson(res, 400, { error: 'Kata sandi minimal 6 karakter.' });
    }
    if (email === getAdminEmail()) {
      return sendJson(res, 403, {
        error: 'Email ini dicadangkan untuk administrator. Gunakan email lain untuk mendaftar.',
      });
    }

    const sql = await getReadySql();
    const passwordHash = hashPassword(password);

    let insertedUser;
    try {
      const rows = await sql`
        INSERT INTO users (name, email, password_hash, role)
        VALUES (${name}, ${email}, ${passwordHash}, 'user')
        RETURNING id, name, email, role, created_at
      `;
      insertedUser = rows[0];
    } catch (err) {
      if (err?.code === '23505') {
        return sendJson(res, 409, {
          error: 'Email ini sudah terdaftar. Silakan masuk dengan akun Anda.',
        });
      }
      throw err;
    }

    await sql`
      INSERT INTO wallets (user_id)
      VALUES (${insertedUser.id})
      ON CONFLICT (user_id) DO NOTHING
    `;

    await createSession(req, res, sql, insertedUser.id);
    const wallet = await getWalletSnapshot(sql, insertedUser.id);

    return sendJson(res, 201, {
      user: {
        id: insertedUser.id,
        name: insertedUser.name,
        email: insertedUser.email,
        role: insertedUser.role === 'admin' ? 'admin' : 'user',
        createdAt:
          insertedUser.created_at instanceof Date
            ? insertedUser.created_at.toISOString()
            : insertedUser.created_at,
      },
      wallet,
    });
  } catch (err) {
    handleApiError(res, err);
  }
}
