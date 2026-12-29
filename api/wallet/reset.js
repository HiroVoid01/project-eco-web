import { getSessionUser } from '../_lib/auth.js';
import { getReadySql, getWalletSnapshot } from '../_lib/db.js';
import { handleApiError, requireMethod, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    const sql = await getReadySql();
    const user = await getSessionUser(req, sql);
    if (!user) {
      return sendJson(res, 401, { error: 'Silakan masuk terlebih dahulu.' });
    }

    await sql`DELETE FROM transactions WHERE user_id = ${user.id}`;
    await sql`
      INSERT INTO wallets (user_id, balance, total_bottles, total_weight_grams, trees_donated, quiz_claimed, quiz_best_score, updated_at)
      VALUES (${user.id}, 0, 0, 0, 0, false, 0, now())
      ON CONFLICT (user_id) DO UPDATE SET
        balance = 0,
        total_bottles = 0,
        total_weight_grams = 0,
        trees_donated = 0,
        quiz_claimed = false,
        quiz_best_score = 0,
        updated_at = now()
    `;

    const wallet = await getWalletSnapshot(sql, user.id);
    return sendJson(res, 200, { wallet });
  } catch (err) {
    handleApiError(res, err);
  }
}
