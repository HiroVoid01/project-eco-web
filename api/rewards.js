import { formatRewardRow, getDatabaseUrl, getReadySql } from './_lib/db.js';
import { handleApiError, requireMethod, sendJson } from './_lib/http.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'GET')) return;

  try {
    if (!getDatabaseUrl()) {
      return sendJson(res, 200, { rewards: [] });
    }

    const sql = await getReadySql();
    const rows = await sql`
      SELECT id, title, partner, category, description, cost, code_prefix, requires_phone, is_tree_donation, is_active, created_at
      FROM rewards
      WHERE is_active = true
      ORDER BY cost ASC, created_at ASC
    `;

    return sendJson(res, 200, {
      rewards: rows.map(formatRewardRow),
    });
  } catch (err) {
    handleApiError(res, err);
  }
}
