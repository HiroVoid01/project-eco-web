import { getSessionUser } from '../_lib/auth.js';
import { getReadySql } from '../_lib/db.js';
import { handleApiError, requireMethod, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'GET')) return;

  try {
    const sql = await getReadySql();
    const admin = await getSessionUser(req, sql);
    if (!admin) {
      return sendJson(res, 401, { error: 'Silakan masuk terlebih dahulu.' });
    }
    if (admin.role !== 'admin') {
      return sendJson(res, 403, { error: 'Akses ditolak. Hanya administrator yang diizinkan.' });
    }

    const [statsRows, userRows, txRows] = await Promise.all([
      sql`
        SELECT
          (SELECT COUNT(*) FROM users)::int AS total_users,
          (SELECT COUNT(*) FROM transactions)::int AS total_transactions,
          COALESCE(SUM(balance), 0)::bigint AS total_balance,
          COALESCE(SUM(total_bottles), 0)::bigint AS total_bottles,
          COALESCE(SUM(total_weight_grams), 0)::bigint AS total_weight_grams,
          COALESCE(SUM(trees_donated), 0)::bigint AS total_trees
        FROM wallets
      `,
      sql`
        SELECT
          u.id,
          u.name,
          u.email,
          u.role,
          u.created_at,
          COALESCE(w.balance, 0)::int AS balance,
          COALESCE(w.total_bottles, 0)::int AS total_bottles,
          COALESCE(w.total_weight_grams, 0)::int AS total_weight_grams,
          COALESCE(w.trees_donated, 0)::int AS trees_donated,
          COALESCE(w.quiz_claimed, false) AS quiz_claimed,
          COALESCE(w.quiz_best_score, 0)::int AS quiz_best_score
        FROM users u
        LEFT JOIN wallets w ON w.user_id = u.id
        ORDER BY u.created_at DESC
        LIMIT 200
      `,
      sql`
        SELECT
          t.id,
          t.user_id,
          u.name AS user_name,
          u.email AS user_email,
          t.type,
          t.title,
          t.detail,
          t.amount,
          t.bottles,
          t.weight_grams,
          t.voucher_code,
          t.created_at
        FROM transactions t
        INNER JOIN users u ON u.id = t.user_id
        ORDER BY t.created_at DESC
        LIMIT 100
      `,
    ]);

    const s = statsRows[0] || {};
    return sendJson(res, 200, {
      stats: {
        totalUsers: Number(s.total_users || 0),
        totalTransactions: Number(s.total_transactions || 0),
        totalBalance: Number(s.total_balance || 0),
        totalBottles: Number(s.total_bottles || 0),
        totalWeightGrams: Number(s.total_weight_grams || 0),
        totalTrees: Number(s.total_trees || 0),
      },
      users: userRows.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        role: row.role === 'admin' ? 'admin' : 'user',
        createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
        balance: Number(row.balance),
        totalBottles: Number(row.total_bottles),
        totalWeightGrams: Number(row.total_weight_grams),
        treesDonated: Number(row.trees_donated),
        quizClaimed: Boolean(row.quiz_claimed),
        quizBestScore: Number(row.quiz_best_score),
      })),
      transactions: txRows.map((row) => ({
        id: row.id,
        userId: row.user_id,
        userName: row.user_name,
        userEmail: row.user_email,
        type: row.type,
        title: row.title,
        detail: row.detail,
        amount: Number(row.amount),
        bottles: Number(row.bottles),
        weightGrams: Number(row.weight_grams),
        voucherCode: row.voucher_code || null,
        date: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
      })),
    });
  } catch (err) {
    handleApiError(res, err);
  }
}
