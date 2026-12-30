import crypto from 'node:crypto';
import { getSessionUser } from '../_lib/auth.js';
import { getReadySql, getWalletSnapshot } from '../_lib/db.js';
import { handleApiError, readJsonBody, requireMethod, sendJson } from '../_lib/http.js';

const ALLOWED_PROVIDERS = new Set(['GoPay', 'OVO', 'DANA', 'ShopeePay']);
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function generateCode(prefix) {
  const digits = crypto.randomInt(1000, 10000);
  return `${prefix}-${digits}`;
}

export default async function handler(req, res) {
  if (!requireMethod(req, res, 'POST')) return;

  try {
    const sql = await getReadySql();
    const user = await getSessionUser(req, sql);
    if (!user) {
      return sendJson(res, 401, { error: 'Silakan masuk terlebih dahulu untuk menukar poin.' });
    }

    const body = await readJsonBody(req);
    const optionId = typeof body.optionId === 'string' ? body.optionId.trim() : '';
    if (!UUID_RE.test(optionId)) {
      return sendJson(res, 400, { error: 'Pilihan penukaran tidak valid.' });
    }

    const rewardRows = await sql`
      SELECT id, title, partner, cost, code_prefix, requires_phone, is_tree_donation, is_active
      FROM rewards
      WHERE id = ${optionId} AND is_active = true
      LIMIT 1
    `;
    const option = rewardRows[0];
    if (!option) {
      return sendJson(res, 404, {
        error: 'Hadiah atau voucher sudah tidak tersedia. Silakan muat ulang daftar.',
      });
    }

    const cost = Number(option.cost);
    const code = generateCode(option.code_prefix || 'ECO-VCR');
    let detail;

    if (option.requires_phone) {
      const provider = ALLOWED_PROVIDERS.has(body.ewalletProvider) ? body.ewalletProvider : 'GoPay';
      const phone = typeof body.phoneNumber === 'string' ? body.phoneNumber.trim() : '';
      if (phone.length < 8 || phone.length > 20) {
        return sendJson(res, 400, { error: 'Masukkan nomor HP E-Wallet yang valid.' });
      }
      detail = `${provider} (${phone}) · Ref: ${code}`;
    } else {
      detail = `Kode: ${code} · ${option.partner || 'Kantin / Panitia Sekolah'}`;
    }

    const treeIncrement = option.is_tree_donation ? 1 : 0;

    await sql`
      INSERT INTO wallets (user_id)
      VALUES (${user.id})
      ON CONFLICT (user_id) DO NOTHING
    `;

    // Atomic balance deduction + transaction insert in a single SQL statement
    const result = await sql`
      WITH updated AS (
        UPDATE wallets
        SET
          balance = balance - ${cost},
          trees_donated = trees_donated + ${treeIncrement},
          updated_at = now()
        WHERE user_id = ${user.id} AND balance >= ${cost}
        RETURNING user_id
      )
      INSERT INTO transactions (user_id, type, title, detail, amount, bottles, weight_grams, voucher_code)
      SELECT user_id, 'redeem', ${option.title}, ${detail}, ${-cost}, 0, 0, ${code}
      FROM updated
      RETURNING id
    `;

    if (!result.length) {
      return sendJson(res, 409, {
        error: 'Poin Eco-Wallet Anda tidak mencukupi untuk penukaran ini.',
      });
    }

    const qrPayload = JSON.stringify({
      app: 'EcoBottle',
      kode: code,
      reward: option.title,
      poin: cost,
      info: detail,
    });

    const wallet = await getWalletSnapshot(sql, user.id);
    return sendJson(res, 200, {
      receipt: {
        title: option.title,
        cost,
        code,
        detail,
        qrPayload,
      },
      wallet,
    });
  } catch (err) {
    handleApiError(res, err);
  }
}
