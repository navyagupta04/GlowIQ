const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const connectionString =
  process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/skincare_store';

const pool = new Pool({
  connectionString,
});

async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      is_admin INTEGER DEFAULT 0
    )
  `);

  await pool.query(`
    ALTER TABLE users
    ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user'
  `);

  await pool.query(`
    ALTER TABLE users
    ADD COLUMN IF NOT EXISTS company_brand TEXT
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      brand TEXT NOT NULL,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price INTEGER NOT NULL,
      "originalPrice" INTEGER,
      rating REAL NOT NULL,
      reviews INTEGER NOT NULL,
      "skinType" JSONB DEFAULT '[]'::jsonb,
      concern JSONB DEFAULT '[]'::jsonb,
      icon TEXT,
      badge TEXT,
      "desc" TEXT
    )
  `);

  await pool.query(`
    ALTER TABLE products
    ADD COLUMN IF NOT EXISTS company_brand TEXT
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      total_price INTEGER NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS cart_items (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, product_id)
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS order_items (
      id SERIAL PRIMARY KEY,
      order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
      quantity INTEGER NOT NULL,
      price INTEGER NOT NULL
    )
  `);

  await pool.query(`
    UPDATE users
    SET role = CASE WHEN is_admin = 1 THEN 'superadmin' ELSE 'user' END
    WHERE role IS NULL OR role = ''
  `);

  await pool.query(`
    UPDATE products
    SET company_brand = brand
    WHERE company_brand IS NULL OR company_brand = ''
  `);

  await pool.query(`
    UPDATE users
    SET is_admin = CASE WHEN role IN ('company_admin', 'superadmin') THEN 1 ELSE 0 END
  `);

  const superadminCheck = await pool.query(
    `SELECT id FROM users WHERE role = 'superadmin' LIMIT 1`
  );

  if (superadminCheck.rowCount === 0) {
    const username = process.env.SUPERADMIN_USERNAME || 'superadmin';
    const password = process.env.SUPERADMIN_PASSWORD || 'superadmin123';
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    await pool.query(
      `INSERT INTO users (username, password_hash, is_admin, role, company_brand)
       VALUES ($1, $2, 1, 'superadmin', NULL)
       ON CONFLICT (username) DO NOTHING`,
      [username, passwordHash]
    );
  }
}

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
  initDb,
};
