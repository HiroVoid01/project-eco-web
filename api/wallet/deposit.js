import { getSessionUser } from '../_lib/auth.js';
import { BOTTLE_CATALOG, DROPBOX_STATIONS_MAP } from '../_lib/catalog.js';
import { getReadySql, getWalletSnapshot } from '../_lib/db.js';
import { handleApiError, readJsonBody, requireMethod, sendJson } from '../_lib/http.js';

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    const sql = await getReadySql();
    const user = await getSessionUser(req, sql);
    if (!user) {
      return sendJson(res, 401, { error: 'Silakan masuk terlebih dahulu untuk menyetor botol.' });
    }

    const body = await readJsonBody(req);
    const bottle = BOTTLE_CATALOG[body.bottleId];
    if (!bottle) {
      return sendJson(res, 400, { error: 'Jenis ukuran botol tidak valid.' });
    }

    const quantity = Math.floor(Number(body.quantity));
    if (!Number.isFinite(quantity) || quantity < 1 || quantity > 500) {
      return sendJson(res, 400, { error: 'Jumlah botol harus di antara 1 sampai 500 pcs.' });
    }

    const mode = body.mode === 'scan' ? 'scan' : 'manual';
    const rawStationCode = typeof body.stationCode === 'string' ? body.stationCode.trim().toUpperCase().slice(0, 32) : '';
    const stationName = DROPBOX_STATIONS_MAP[rawStationCode] || 'Drop-Box Taman Menteng';
    const detail =
      mode === 'scan'
        ? `${stationName} (${rawStationCode || 'ECO-JKT-042'})`
        : `Input Manual · ${stationName}`;

    const rewardAmount = quantity * bottle.reward;
    const weightGrams = quantity * bottle.weightGrams;
    const title = `Setor ${quantity} ${bottle.name} (${bottle.size})`;

    await sql`
      INSERT INTO wallets (user_id)
      VALUES (${user.id})
      ON CONFLICT (user_id) DO NOTHING
    `;

    await sql`
      WITH updated AS (
        UPDATE wallets
        SET
          balance = balance + ${rewardAmount},
          total_bottles = total_bottles + ${quantity},
          total_weight_grams = total_weight_grams + ${weightGrams},
          updated_at = now()
        WHERE user_id = ${user.id}
        RETURNING user_id
      )
      INSERT INTO transactions (user_id, type, title, detail, amount, bottles, weight_grams)
      SELECT user_id, 'deposit', ${title}, ${detail}, ${rewardAmount}, ${quantity}, ${weightGrams}
      FROM updated
    `;

    const wallet = await getWalletSnapshot(sql, user.id);
    return sendJson(res, 200, {
      rewardAmount,
      quantity,
      weightGrams,
      bottleName: bottle.name,
      wallet,
    });
  } catch (err) {
    handleApiError(res, err);
  }
}
