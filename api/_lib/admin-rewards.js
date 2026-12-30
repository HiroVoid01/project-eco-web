import { getSessionUser } from './auth.js';
import { formatRewardRow, getReadySql } from './db.js';
import { handleApiError, readJsonBody, requireMethod, sendJson } from './http.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function sanitizeCodePrefix(raw) {
  const cleaned = String(raw || '')
    .toUpperCase()
    .replace(/[^A-Z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 12);
  return cleaned || 'ECO-VCR';
}

function parseRewardFields(body, { includeActive = false } = {}) {
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 80) : '';
  const partner = typeof body.partner === 'string' ? body.partner.trim().slice(0, 80) : '';
  const category = typeof body.category === 'string' ? body.category.trim().slice(0, 32) : 'Voucher';
  const description =
    typeof body.description === 'string' ? body.description.trim().slice(0, 200) : '';
  const cost = Math.floor(Number(body.cost));
  const codePrefix = sanitizeCodePrefix(body.codePrefix);
  const requiresPhone = Boolean(body.requiresPhone);
  const isTreeDonation = Boolean(body.isTreeDonation);
  const isActive = includeActive ? body.isActive !== false : true;

  if (title.length < 2) {
    return { error: 'Nama barang / voucher minimal 2 karakter.' };
  }
  if (!Number.isFinite(cost) || cost < 1 || cost > 10000000) {
    return { error: 'Harga poin harus antara 1 sampai 10.000.000 Poin.' };
  }

  return {
    data: {
      title,
      partner: partner || 'Kantin / Panitia Sekolah',
      category: category || 'Voucher',
      description,
      cost,
      codePrefix,
      requiresPhone,
      isTreeDonation,
      isActive,
    },
  };
}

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
        SELECT id, title, partner, category, description, cost, code_prefix, requires_phone, is_tree_donation, is_active, created_at
        FROM rewards
        ORDER BY is_active DESC, cost ASC, created_at ASC
      `;
      return sendJson(res, 200, { rewards: rows.map(formatRewardRow) });
    }

    if (!requireMethod(req, res, 'POST')) return;

    const body = await readJsonBody(req);
    const action = typeof body.action === 'string' ? body.action : '';

    if (action === 'create') {
      const parsed = parseRewardFields(body);
      if (parsed.error) return sendJson(res, 400, { error: parsed.error });
      const d = parsed.data;

      const inserted = await sql`
        INSERT INTO rewards (
          title, partner, category, description, cost, code_prefix, requires_phone, is_tree_donation, is_active
        )
        VALUES (
          ${d.title}, ${d.partner}, ${d.category}, ${d.description},
          ${d.cost}, ${d.codePrefix}, ${d.requiresPhone}, ${d.isTreeDonation}, true
        )
        RETURNING id, title, partner, category, description, cost, code_prefix, requires_phone, is_tree_donation, is_active, created_at
      `;
      return sendJson(res, 201, {
        reward: formatRewardRow(inserted[0]),
        message: `Hadiah "${d.title}" berhasil ditambahkan.`,
      });
    }

    if (action === 'update') {
      const id = typeof body.id === 'string' ? body.id.trim() : '';
      if (!UUID_RE.test(id)) {
        return sendJson(res, 400, { error: 'ID hadiah/voucher tidak valid.' });
      }
      const parsed = parseRewardFields(body, { includeActive: true });
      if (parsed.error) return sendJson(res, 400, { error: parsed.error });
      const d = parsed.data;

      const updated = await sql`
        UPDATE rewards
        SET
          title = ${d.title},
          partner = ${d.partner},
          category = ${d.category},
          description = ${d.description},
          cost = ${d.cost},
          code_prefix = ${d.codePrefix},
          requires_phone = ${d.requiresPhone},
          is_tree_donation = ${d.isTreeDonation},
          is_active = ${d.isActive},
          updated_at = now()
        WHERE id = ${id}
        RETURNING id, title, partner, category, description, cost, code_prefix, requires_phone, is_tree_donation, is_active, created_at
      `;
      if (!updated.length) {
        return sendJson(res, 404, { error: 'Hadiah/voucher tidak ditemukan.' });
      }
      return sendJson(res, 200, {
        reward: formatRewardRow(updated[0]),
        message: `Hadiah "${d.title}" berhasil diperbarui.`,
      });
    }

    if (action === 'delete') {
      const id = typeof body.id === 'string' ? body.id.trim() : '';
      if (!UUID_RE.test(id)) {
        return sendJson(res, 400, { error: 'ID hadiah/voucher tidak valid.' });
      }
      const deleted = await sql`DELETE FROM rewards WHERE id = ${id} RETURNING id`;
      if (!deleted.length) {
        return sendJson(res, 404, { error: 'Hadiah/voucher tidak ditemukan.' });
      }
      return sendJson(res, 200, { ok: true, message: 'Hadiah/voucher berhasil dihapus.' });
    }

    return sendJson(res, 400, { error: 'Aksi hadiah/voucher tidak dikenali.' });
  } catch (err) {
    handleApiError(res, err);
  }
}
