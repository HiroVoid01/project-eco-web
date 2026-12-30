import { getSessionUser } from '../_lib/auth.js';
import { formatProductRow, getReadySql } from '../_lib/db.js';
import { handleApiError, readJsonBody, requireMethod, sendJson } from '../_lib/http.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function handler(req, res) {
  try {
    const sql = await getReadySql();
    const admin = await getSessionUser(req, sql);
    if (!admin) {
      return sendJson(res, 401, { error: 'Silakan masuk terlebih dahulu.' });
    }
    if (admin.role !== 'admin') {
      return sendJson(res, 403, { error: 'Akses ditolak. Hanya administrator yang diizinkan.' });
    }

    if (req.method === 'GET') {
      const rows = await sql`
        SELECT id, name, size, example, points_per_unit, weight_grams, is_active, created_at
        FROM products
        ORDER BY is_active DESC, points_per_unit ASC, created_at ASC
      `;
      return sendJson(res, 200, { products: rows.map(formatProductRow) });
    }

    if (!requireMethod(req, res, 'POST')) return;

    const body = await readJsonBody(req);
    const action = typeof body.action === 'string' ? body.action : '';

    if (action === 'create') {
      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
      const size = typeof body.size === 'string' ? body.size.trim().slice(0, 40) : '';
      const example = typeof body.example === 'string' ? body.example.trim().slice(0, 120) : '';
      const pointsPerUnit = Math.floor(Number(body.pointsPerUnit));
      const weightGrams = Math.floor(Number(body.weightGrams ?? 20));

      if (name.length < 2) {
        return sendJson(res, 400, { error: 'Nama produk minimal 2 karakter.' });
      }
      if (!size) {
        return sendJson(res, 400, { error: 'Ukuran atau keterangan satuan wajib diisi.' });
      }
      if (!Number.isFinite(pointsPerUnit) || pointsPerUnit < 1 || pointsPerUnit > 1000000) {
        return sendJson(res, 400, { error: 'Poin per botol/item harus minimal 1.' });
      }
      if (!Number.isFinite(weightGrams) || weightGrams < 0 || weightGrams > 10000) {
        return sendJson(res, 400, { error: 'Berat plastik (gram) harus 0–10.000 g.' });
      }

      const inserted = await sql`
        INSERT INTO products (name, size, example, points_per_unit, weight_grams, is_active)
        VALUES (${name}, ${size}, ${example}, ${pointsPerUnit}, ${weightGrams}, true)
        RETURNING id, name, size, example, points_per_unit, weight_grams, is_active, created_at
      `;
      return sendJson(res, 201, {
        product: formatProductRow(inserted[0]),
        message: `Produk "${name}" berhasil ditambahkan.`,
      });
    }

    if (action === 'update') {
      const id = typeof body.id === 'string' ? body.id.trim() : '';
      if (!UUID_RE.test(id)) {
        return sendJson(res, 400, { error: 'ID produk tidak valid.' });
      }
      const name = typeof body.name === 'string' ? body.name.trim().slice(0, 80) : '';
      const size = typeof body.size === 'string' ? body.size.trim().slice(0, 40) : '';
      const example = typeof body.example === 'string' ? body.example.trim().slice(0, 120) : '';
      const pointsPerUnit = Math.floor(Number(body.pointsPerUnit));
      const weightGrams = Math.floor(Number(body.weightGrams ?? 0));
      const isActive = body.isActive !== false;

      if (name.length < 2) {
        return sendJson(res, 400, { error: 'Nama produk minimal 2 karakter.' });
      }
      if (!size) {
        return sendJson(res, 400, { error: 'Ukuran atau keterangan satuan wajib diisi.' });
      }
      if (!Number.isFinite(pointsPerUnit) || pointsPerUnit < 1 || pointsPerUnit > 1000000) {
        return sendJson(res, 400, { error: 'Poin per botol/item harus minimal 1.' });
      }
      if (!Number.isFinite(weightGrams) || weightGrams < 0 || weightGrams > 10000) {
        return sendJson(res, 400, { error: 'Berat plastik (gram) harus 0–10.000 g.' });
      }

      const updated = await sql`
        UPDATE products
        SET
          name = ${name},
          size = ${size},
          example = ${example},
          points_per_unit = ${pointsPerUnit},
          weight_grams = ${weightGrams},
          is_active = ${isActive},
          updated_at = now()
        WHERE id = ${id}
        RETURNING id, name, size, example, points_per_unit, weight_grams, is_active, created_at
      `;
      if (!updated.length) {
        return sendJson(res, 404, { error: 'Produk tidak ditemukan.' });
      }
      return sendJson(res, 200, {
        product: formatProductRow(updated[0]),
        message: `Produk "${name}" berhasil diperbarui.`,
      });
    }

    if (action === 'delete') {
      const id = typeof body.id === 'string' ? body.id.trim() : '';
      if (!UUID_RE.test(id)) {
        return sendJson(res, 400, { error: 'ID produk tidak valid.' });
      }
      const deleted = await sql`DELETE FROM products WHERE id = ${id} RETURNING id`;
      if (!deleted.length) {
        return sendJson(res, 404, { error: 'Produk tidak ditemukan.' });
      }
      return sendJson(res, 200, { ok: true, message: 'Produk berhasil dihapus.' });
    }

    return sendJson(res, 400, { error: 'Aksi produk tidak dikenali.' });
  } catch (err) {
    handleApiError(res, err);
  }
}
