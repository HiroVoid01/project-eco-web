import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { neon } from '@neondatabase/serverless';

const databaseUrl =
  process.env.DATABASE_URL ||
  process.env.POSTGRES_URL ||
  process.env.POSTGRES_PRISMA_URL;

if (!databaseUrl) {
  console.error(
    'DATABASE_URL belum diatur. Isi .env terlebih dahulu atau jalankan: DATABASE_URL="..." npm run db:migrate'
  );
  process.exit(1);
}

const schemaPath = resolve(process.cwd(), 'db/schema.sql');
const rawSql = readFileSync(schemaPath, 'utf-8');
const statements = rawSql
  .split(';')
  .map((stmt) => stmt.trim())
  .filter((stmt) => stmt.length > 0 && !stmt.startsWith('--') ? true : stmt.replace(/^--.*$/gm, '').trim().length > 0);

const sql = neon(databaseUrl);

async function run() {
  for (const statement of statements) {
    await sql.query(statement);
  }
  console.log('Migrasi database EcoBottle selesai: tabel users, sessions, wallets, transactions siap.');
}

run().catch((err) => {
  console.error('Migrasi gagal:', err.message);
  process.exit(1);
});
