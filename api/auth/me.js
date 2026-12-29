import { getSessionUser } from '../_lib/auth.js';
import { getDatabaseUrl, getReadySql, getWalletSnapshot } from '../_lib/db.js';
import { handleApiError, requireMethod, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'GET')) return;

  try {
    if (!getDatabaseUrl()) {
      return sendJson(res, 200, {
        configured: false,
        authenticated: false,
        user: null,
        wallet: null,
      });
    }

    const sql = await getReadySql();
    const user = await getSessionUser(req, sql);

    if (!user) {
      return sendJson(res, 200, {
        configured: true,
        authenticated: false,
        user: null,
        wallet: null,
      });
    }

    const wallet = await getWalletSnapshot(sql, user.id);
    return sendJson(res, 200, {
      configured: true,
      authenticated: true,
      user,
      wallet,
    });
  } catch (err) {
    handleApiError(res, err);
  }
}
