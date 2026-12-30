import { neon } from '@neondatabase/serverless';

let _sql = null;
let _schemaReadyPromise = null;

export function getDatabaseUrl() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    ''
  );
}

export function getSql() {
  const url = getDatabaseUrl();
  if (!url) {
    const err = new Error('DATABASE_URL environment variable is not set');
    err.code = 'DB_NOT_CONFIGURED';
    throw err;
  }
  if (!_sql) {
    _sql = neon(url);
  }
  return _sql;
}

export async function ensureSchema(sql) {
  if (!_schemaReadyPromise) {
    _schemaReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS users (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          name TEXT NOT NULL,
          email TEXT NOT NULL UNIQUE,
          password_hash TEXT NOT NULL,
          role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`
        ALTER TABLE users
          ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'user'
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS sessions (
          token_hash TEXT PRIMARY KEY,
          user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          expires_at TIMESTAMPTZ NOT NULL,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_sessions_user_expires
          ON sessions (user_id, expires_at)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS wallets (
          user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
          balance INTEGER NOT NULL DEFAULT 0 CHECK (balance >= 0),
          total_bottles INTEGER NOT NULL DEFAULT 0 CHECK (total_bottles >= 0),
          total_weight_grams INTEGER NOT NULL DEFAULT 0 CHECK (total_weight_grams >= 0),
          trees_donated INTEGER NOT NULL DEFAULT 0 CHECK (trees_donated >= 0),
          quiz_claimed BOOLEAN NOT NULL DEFAULT false,
          quiz_best_score INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS transactions (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          type TEXT NOT NULL CHECK (type IN ('deposit', 'redeem', 'quiz')),
          title TEXT NOT NULL,
          detail TEXT NOT NULL,
          amount INTEGER NOT NULL,
          bottles INTEGER NOT NULL DEFAULT 0,
          weight_grams INTEGER NOT NULL DEFAULT 0,
          voucher_code TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_transactions_user_created
          ON transactions (user_id, created_at DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS products (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          name TEXT NOT NULL,
          size TEXT NOT NULL,
          example TEXT NOT NULL DEFAULT '',
          points_per_unit INTEGER NOT NULL CHECK (points_per_unit > 0),
          weight_grams INTEGER NOT NULL DEFAULT 20 CHECK (weight_grams >= 0),
          is_active BOOLEAN NOT NULL DEFAULT true,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS app_meta (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        )
      `;
      const seedClaim = await sql`
        INSERT INTO app_meta (key, value)
        VALUES ('products_seed_v1', '1')
        ON CONFLICT (key) DO NOTHING
        RETURNING key
      `;
      if (seedClaim.length > 0) {
        const countRows = await sql`SELECT COUNT(*)::int AS cnt FROM products`;
        if (Number(countRows[0]?.cnt || 0) === 0) {
          await sql`
            INSERT INTO products (name, size, example, points_per_unit, weight_grams, is_active)
            VALUES
              ('Botol Kecil', '330 ml', 'Air mineral mini / botol teh', 200, 15, true),
              ('Botol Sedang', '600 ml', 'Air mineral standar / isotonik', 350, 25, true),
              ('Botol Besar', '1,5 L', 'Botol minuman keluarga', 500, 42, true)
          `;
        }
      }
      const dedupClaim = await sql`
        INSERT INTO app_meta (key, value)
        VALUES ('products_dedup_v1', '1')
        ON CONFLICT (key) DO NOTHING
        RETURNING key
      `;
      if (dedupClaim.length > 0) {
        await sql`
          WITH ranked AS (
            SELECT
              id,
              ROW_NUMBER() OVER (
                PARTITION BY name, size, example, points_per_unit, weight_grams
                ORDER BY created_at ASC, id ASC
              ) AS rn
            FROM products
          )
          DELETE FROM products
          WHERE id IN (SELECT id FROM ranked WHERE rn > 1)
        `;
      }
      await sql`
        CREATE TABLE IF NOT EXISTS rewards (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          title TEXT NOT NULL,
          partner TEXT NOT NULL DEFAULT '',
          category TEXT NOT NULL DEFAULT 'Voucher',
          description TEXT NOT NULL DEFAULT '',
          cost INTEGER NOT NULL CHECK (cost > 0),
          code_prefix TEXT NOT NULL DEFAULT 'ECO-VCR',
          requires_phone BOOLEAN NOT NULL DEFAULT false,
          is_tree_donation BOOLEAN NOT NULL DEFAULT false,
          is_active BOOLEAN NOT NULL DEFAULT true,
          created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
        )
      `;
      const rewardSeedClaim = await sql`
        INSERT INTO app_meta (key, value)
        VALUES ('rewards_seed_v1', '1')
        ON CONFLICT (key) DO NOTHING
        RETURNING key
      `;
      if (rewardSeedClaim.length > 0) {
        const rewardCountRows = await sql`SELECT COUNT(*)::int AS cnt FROM rewards`;
        if (Number(rewardCountRows[0]?.cnt || 0) === 0) {
          await sql`
            INSERT INTO rewards (
              title, partner, category, description, cost, code_prefix, requires_phone, is_tree_donation, is_active
            )
            VALUES
              ('Voucher Kantin & Belanja Hijau', 'Kantin & Koperasi Sekolah', 'Voucher', 'Potongan belanja makanan sehat dan perlengkapan ramah lingkungan di kantin sekolah.', 5000, 'ECO-KNT', false, false, true),
              ('Donasi 1 Bibit Pohon Bakau', 'Program Sekolah Hijau', 'Donasi Alam', 'Kontribusi langsung penanaman 1 bibit mangrove untuk menahan abrasi pantai.', 7500, 'ECO-MGR', false, true, true),
              ('Tukar ke E-Wallet (GoPay / OVO / DANA)', 'Transfer Instan', 'E-Wallet', 'Konversi poin Eco-Wallet langsung ke akun dompet digital pilihanmu.', 10000, 'ECO-EWL', true, false, true),
              ('Voucher Isi Ulang Kopi & Tumbler', 'Kantin EcoBottle Mitra', 'Gaya Hidup', 'Gratis 1 minuman segar dengan membawa tumbler pribadi ke kantin/kedai mitra.', 15000, 'ECO-TMB', false, false, true)
          `;
        }
      }
    })().catch((err) => {
      _schemaReadyPromise = null;
      throw err;
    });
  }
  return _schemaReadyPromise;
}

export async function getReadySql() {
  const sql = getSql();
  await ensureSchema(sql);
  return sql;
}

export function formatProductRow(row) {
  return {
    id: row.id,
    name: row.name,
    size: row.size,
    example: row.example || '',
    pointsPerUnit: Number(row.points_per_unit),
    weightGrams: Number(row.weight_grams),
    isActive: Boolean(row.is_active),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

export function formatRewardRow(row) {
  return {
    id: row.id,
    title: row.title,
    partner: row.partner || '',
    category: row.category || 'Voucher',
    description: row.description || '',
    cost: Number(row.cost),
    codePrefix: row.code_prefix || 'ECO-VCR',
    requiresPhone: Boolean(row.requires_phone),
    isTreeDonation: Boolean(row.is_tree_donation),
    isActive: Boolean(row.is_active),
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

export function formatTransactionRow(row) {
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    detail: row.detail,
    amount: Number(row.amount),
    bottles: Number(row.bottles),
    weightGrams: Number(row.weight_grams),
    voucherCode: row.voucher_code || null,
    date: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
  };
}

export async function getWalletSnapshot(sql, userId) {
  await sql`
    INSERT INTO wallets (user_id)
    VALUES (${userId})
    ON CONFLICT (user_id) DO NOTHING
  `;

  const [walletRows, txRows] = await Promise.all([
    sql`
      SELECT balance, total_bottles, total_weight_grams, trees_donated, quiz_claimed, quiz_best_score
      FROM wallets
      WHERE user_id = ${userId}
      LIMIT 1
    `,
    sql`
      SELECT id, type, title, detail, amount, bottles, weight_grams, voucher_code, created_at
      FROM transactions
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
      LIMIT 100
    `,
  ]);

  const w = walletRows[0] || {
    balance: 0,
    total_bottles: 0,
    total_weight_grams: 0,
    trees_donated: 0,
    quiz_claimed: false,
    quiz_best_score: 0,
  };

  return {
    balance: Number(w.balance),
    totalBottles: Number(w.total_bottles),
    totalWeightGrams: Number(w.total_weight_grams),
    treesDonated: Number(w.trees_donated),
    quizClaimed: Boolean(w.quiz_claimed),
    quizBestScore: Number(w.quiz_best_score),
    transactions: txRows.map(formatTransactionRow),
  };
}
