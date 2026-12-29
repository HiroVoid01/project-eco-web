import { destroySession } from '../_lib/auth.js';
import { getDatabaseUrl, getReadySql } from '../_lib/db.js';
import { handleApiError, requireMethod, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    if (getDatabaseUrl()) {
      const sql = await getReadySql();
      await destroySession(req, res, sql);
    }
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    handleApiError(res, err);
  }
}
