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
      return sendJson(res, 403, { error: 'Akses ditolak. Hanya panitia/admin yang dapat mengirim poin.' });
    }

    const body = await readJsonBody(req);
    const userId = typeof body.userId === 'string' ? body.userId.trim() : '';
    if (!UUID_RE.test(userId)) {
      return sendJson(res, 400, { error: 'QR / ID siswa tidak valid.' });
    }

    const studentRows = await sql`
      SELECT id, name, email FROM users WHERE id = ${userId} LIMIT 1
    `;
    const student = studentRows[0];
    if (!student) {
      return sendJson(res, 404, { error: 'Akun siswa tidak ditemukan di database.' });
    }

    const mode = body.mode === 'manual' ? 'manual' : 'product';
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 120) : '';

    let pointsToAdd = 0;
    let bottlesToAdd = 0;
    let weightToAdd = 0;
    let title = '';
    let detail = '';

    if (mode === 'product') {
      const productId = typeof body.productId === 'string' ? body.productId.trim() : '';
      const quantity = Math.floor(Number(body.quantity));

      if (!UUID_RE.test(productId)) {
        return sendJson(res, 400, { error: 'Pilih produk botol terlebih dahulu.' });
      }
      if (!Number.isFinite(quantity) || quantity < 1 || quantity > 1000) {
        return sendJson(res, 400, { error: 'Jumlah botol/item harus antara 1 sampai 1.000.' });
      }

      const productRows = await sql`
        SELECT id, name, size, points_per_unit, weight_grams
        FROM products
        WHERE id = ${productId}
        LIMIT 1
      `;
      const product = productRows[0];
      if (!product) {
        return sendJson(res, 404, { error: 'Produk botol tidak ditemukan.' });
      }

      pointsToAdd = quantity * Number(product.points_per_unit);
      bottlesToAdd = quantity;
      weightToAdd = quantity * Number(product.weight_grams);
      title = `Setor ${quantity} ${product.name} (${product.size})`;
      detail = note
        ? `Scan QR · Panitia: ${admin.name} · ${note}`
        : `Scan QR · Diterima Panitia: ${admin.name}`;
    } else {
      const manualPoints = Math.floor(Number(body.manualPoints));
      const manualBottles = Math.floor(Number(body.manualBottles ?? 0));
      const manualWeight = Math.floor(Number(body.manualWeightGrams ?? manualBottles * 25));

      if (!Number.isFinite(manualPoints) || manualPoints < 1 || manualPoints > 1000000) {
        return sendJson(res, 400, { error: 'Nilai poin harus antara 1 sampai 1.000.000 Poin.' });
      }
      if (!Number.isFinite(manualBottles) || manualBottles < 0 || manualBottles > 1000) {
        return sendJson(res, 400, { error: 'Jumlah botol tidak valid.' });
      }

      pointsToAdd = manualPoints;
      bottlesToAdd = manualBottles;
      weightToAdd = Math.max(0, Number.isFinite(manualWeight) ? manualWeight : 0);
      title =
        manualBottles > 0
          ? `Setor ${manualBottles} Botol (Input Panitia)`
          : 'Poin Masuk (Input Panitia)';
      detail = note
        ? `Scan QR · Panitia: ${admin.name} · ${note}`
        : `Scan QR · Diterima Panitia: ${admin.name}`;
    }

    await sql`
      INSERT INTO wallets (user_id)
      VALUES (${userId})
      ON CONFLICT (user_id) DO NOTHING
    `;

    const updatedRows = await sql`
      WITH updated AS (
        UPDATE wallets
        SET
          balance = balance + ${pointsToAdd},
          total_bottles = total_bottles + ${bottlesToAdd},
          total_weight_grams = total_weight_grams + ${weightToAdd},
          updated_at = now()
        WHERE user_id = ${userId}
        RETURNING user_id, balance, total_bottles, total_weight_grams
      ),
      logged AS (
        INSERT INTO transactions (user_id, type, title, detail, amount, bottles, weight_grams)
        SELECT user_id, 'deposit', ${title}, ${detail}, ${pointsToAdd}, ${bottlesToAdd}, ${weightToAdd}
        FROM updated
        RETURNING id
      )
      SELECT balance, total_bottles, total_weight_grams FROM updated
    `;

    const w = updatedRows[0];
    return sendJson(res, 200, {
      ok: true,
      awardedPoints: pointsToAdd,
      awardedBottles: bottlesToAdd,
      awardedWeightGrams: weightToAdd,
      student: {
        id: student.id,
        name: student.name,
        email: student.email,
        balance: Number(w.balance),
        totalBottles: Number(w.total_bottles),
        totalWeightGrams: Number(w.total_weight_grams),
      },
      message: `+${pointsToAdd.toLocaleString('id-ID')} Poin berhasil dikirim ke ${student.name}!`,
    });
  } catch (err) {
    handleApiError(res, err);
  }
}
