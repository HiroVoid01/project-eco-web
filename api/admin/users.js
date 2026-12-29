import { getSessionUser } from '../_lib/auth.js';
import { getReadySql } from '../_lib/db.js';
import { handleApiError, readJsonBody, requireMethod, sendJson } from '../_lib/http.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    const sql = await getReadySql();
    const admin = await getSessionUser(req, sql);
    if (!admin) {
      return sendJson(res, 401, { error: 'Silakan masuk terlebih dahulu.' });
    }
    if (admin.role !== 'admin') {
      return sendJson(res, 403, { error: 'Akses ditolak. Hanya administrator yang diizinkan.' });
    }

    const body = await readJsonBody(req);
    const action = typeof body.action === 'string' ? body.action : '';
    const userId = typeof body.userId === 'string' ? body.userId.trim() : '';

    if (!UUID_RE.test(userId)) {
      return sendJson(res, 400, { error: 'ID pengguna tidak valid.' });
    }

    if (action === 'adjust_balance') {
      const amount = Math.floor(Number(body.amount));
      const note = typeof body.note === 'string' ? body.note.trim().slice(0, 120) : '';
      if (!Number.isFinite(amount) || amount === 0 || Math.abs(amount) > 10000000) {
        return sendJson(res, 400, {
          error: 'Nominal penyesuaian harus angka bukan nol (maksimal 10.000.000 Poin).',
        });
      }

      await sql`
        INSERT INTO wallets (user_id)
        VALUES (${userId})
        ON CONFLICT (user_id) DO NOTHING
      `;

      const txType = amount > 0 ? 'deposit' : 'redeem';
      const title = amount > 0 ? 'Penyesuaian Tambah Poin (Admin)' : 'Penyesuaian Kurang Poin (Admin)';
      const detail = note ? `Oleh ${admin.name} · ${note}` : `Oleh ${admin.name}`;

      const updated = await sql`
        WITH changed AS (
          UPDATE wallets
          SET
            balance = balance + ${amount},
            updated_at = now()
          WHERE user_id = ${userId} AND (balance + ${amount}) >= 0
          RETURNING user_id, balance
        )
        INSERT INTO transactions (user_id, type, title, detail, amount, bottles, weight_grams)
        SELECT user_id, ${txType}, ${title}, ${detail}, ${amount}, 0, 0
        FROM changed
        RETURNING id
      `;

      if (!updated.length) {
        return sendJson(res, 409, {
          error: 'Penyesuaian gagal karena poin pengguna tidak boleh kurang dari 0 Poin.',
        });
      }

      return sendJson(res, 200, { ok: true, message: 'Poin pengguna berhasil diperbarui.' });
    }

    if (action === 'toggle_role') {
      if (userId === admin.id) {
        return sendJson(res, 400, {
          error: 'Anda tidak dapat mengubah peran akun Anda sendiri.',
        });
      }

      const nextRole = body.role === 'admin' ? 'admin' : 'user';
      const updated = await sql`
        UPDATE users
        SET role = ${nextRole}
        WHERE id = ${userId}
        RETURNING id, role
      `;

      if (!updated.length) {
        return sendJson(res, 404, { error: 'Pengguna tidak ditemukan.' });
      }
      return sendJson(res, 200, {
        ok: true,
        role: updated[0].role,
        message: nextRole === 'admin' ? 'Akun dipromosikan menjadi Admin.' : 'Akun diubah menjadi User.',
      });
    }

    if (action === 'reset_wallet') {
      await sql`DELETE FROM transactions WHERE user_id = ${userId}`;
      await sql`
        INSERT INTO wallets (user_id, balance, total_bottles, total_weight_grams, trees_donated, quiz_claimed, quiz_best_score, updated_at)
        VALUES (${userId}, 0, 0, 0, 0, false, 0, now())
        ON CONFLICT (user_id) DO UPDATE SET
          balance = 0,
          total_bottles = 0,
          total_weight_grams = 0,
          trees_donated = 0,
          quiz_claimed = false,
          quiz_best_score = 0,
          updated_at = now()
      `;
      return sendJson(res, 200, { ok: true, message: 'Poin dan riwayat pengguna direset ke 0 Poin.' });
    }

    if (action === 'delete_user') {
      if (userId === admin.id) {
        return sendJson(res, 400, {
          error: 'Anda tidak dapat menghapus akun admin yang sedang digunakan.',
        });
      }
      const deleted = await sql`
        DELETE FROM users WHERE id = ${userId} RETURNING id
      `;
      if (!deleted.length) {
        return sendJson(res, 404, { error: 'Pengguna tidak ditemukan.' });
      }
      return sendJson(res, 200, { ok: true, message: 'Akun pengguna berhasil dihapus.' });
    }

    return sendJson(res, 400, { error: 'Aksi admin tidak dikenali.' });
  } catch (err) {
    handleApiError(res, err);
  }
}
