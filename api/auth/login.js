import {
  createSession,
  getAdminEmail,
  hashPassword,
  verifyPassword,
  verifySpecialAdminPassword,
} from '../_lib/auth.js';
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
    const adminEmail = getAdminEmail();
    const isSpecialAdminPass = verifySpecialAdminPassword(password);

    let userRow;

    // 1. Login Admin melalui form login umum menggunakan ADMIN_EMAIL + ADMIN_PASSWORD (env var)
    if (email === adminEmail && isSpecialAdminPass) {
      const hashedAdminPass = hashPassword(password);
      const upserted = await sql`
        INSERT INTO users (name, email, password_hash, role)
        VALUES ('Administrator EcoBottle', ${adminEmail}, ${hashedAdminPass}, 'admin')
        ON CONFLICT (email) DO UPDATE SET
          role = 'admin',
          password_hash = EXCLUDED.password_hash
        RETURNING id, name, email, role, created_at
      `;
      userRow = upserted[0];
    } else {
      // 2. Login normal untuk pengguna umum & akun admin yang sudah ada
      const rows = await sql`
        SELECT id, name, email, role, password_hash, created_at
        FROM users
        WHERE email = ${email}
        LIMIT 1
      `;
      const existing = rows[0];
      if (!existing) {
        return sendJson(res, 401, { error: 'Email atau kata sandi salah.' });
      }

      const validUserPass = verifyPassword(password, existing.password_hash);
      const validExistingAdminOverride = existing.role === 'admin' && isSpecialAdminPass;

      if (!validUserPass && !validExistingAdminOverride) {
        return sendJson(res, 401, { error: 'Email atau kata sandi salah.' });
      }
      userRow = existing;
    }

    await createSession(req, res, sql, userRow.id);
    const wallet = await getWalletSnapshot(sql, userRow.id);

    return sendJson(res, 200, {
      user: {
        id: userRow.id,
        name: userRow.name,
        email: userRow.email,
        role: userRow.role === 'admin' ? 'admin' : 'user',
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
