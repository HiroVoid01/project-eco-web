import { formatProductRow, getDatabaseUrl, getReadySql } from './_lib/db.js';
import { handleApiError, requireMethod, sendJson } from './_lib/http.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'GET')) return;

  try {
    if (!getDatabaseUrl()) {
      return sendJson(res, 200, { products: [] });
    }

    const sql = await getReadySql();
    const rows = await sql`
      SELECT id, name, size, example, points_per_unit, weight_grams, is_active, created_at
      FROM products
      WHERE is_active = true
      ORDER BY points_per_unit ASC, created_at ASC
    `;

    return sendJson(res, 200, {
      products: rows.map(formatProductRow),
    });
  } catch (err) {
    handleApiError(res, err);
  }
}
