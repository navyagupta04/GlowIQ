const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
const db = require('./database');

const app = express();
app.use(cors());
app.use(express.json());

const imageMap = JSON.parse(
  fs.readFileSync(path.resolve(__dirname, '..', 'images.json'), 'utf8')
);

const brandNames = {
  cetaphil: 'Cetaphil',
  'dot-key': 'Dot & Key',
  'the-ordinary': 'The Ordinary',
  minimalist: 'Minimalist',
  plum: 'Plum',
  innisfree: 'Innisfree',
  laneige: 'Laneige',
  mamaearth: 'Mamaearth',
};

const PORTAL_ROLE_MAP = {
  customer: 'user',
  company_admin: 'company_admin',
  superadmin: 'superadmin',
};

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretjwtkey123';

const getProductImage = (product) => {
  const brandName = brandNames[product.brand];
  if (!brandName) return null;
  return imageMap[`${brandName} ${product.name}`] || null;
};

const normalizeProduct = (product) => ({
  ...product,
  skinType: Array.isArray(product.skinType)
    ? product.skinType
    : product.skinType
      ? JSON.parse(product.skinType)
      : [],
  concern: Array.isArray(product.concern)
    ? product.concern
    : product.concern
      ? JSON.parse(product.concern)
      : [],
  image: getProductImage(product),
});

const isAdminUser = (user) => user?.role === 'company_admin' || user?.role === 'superadmin';
const isSuperAdminUser = (user) => user?.role === 'superadmin';
const canManageBrand = (user, brand) =>
  isSuperAdminUser(user) || (user?.role === 'company_admin' && user.company_brand === brand);

const toSessionUser = (user) => ({
  id: user.id,
  username: user.username,
  role: user.role,
  company_brand: user.company_brand,
  is_admin: isAdminUser(user) ? 1 : 0,
});

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const requireAdmin = (req, res, next) => {
  if (isAdminUser(req.user)) {
    next();
    return;
  }
  res.status(403).json({ error: 'Admin access required' });
};

const requireSuperAdmin = (req, res, next) => {
  if (isSuperAdminUser(req.user)) {
    next();
    return;
  }
  res.status(403).json({ error: 'Superadmin access required' });
};

app.post('/api/auth/register', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  try {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);
    const insertResult = await db.query(
      `INSERT INTO users (username, password_hash, is_admin, role, company_brand)
       VALUES ($1, $2, 0, 'user', NULL)
       RETURNING id, username, role, company_brand`,
      [username, hash]
    );

    res.json(toSessionUser(insertResult.rows[0]));
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Username may already exist' });
    }
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password, portal = 'customer' } = req.body;
  const expectedRole = PORTAL_ROLE_MAP[portal];

  if (!expectedRole) {
    return res.status(400).json({ error: 'Invalid login portal' });
  }

  try {
    const result = await db.query('SELECT * FROM users WHERE username = $1', [username]);
    const user = result.rows[0];

    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      return res.status(400).json({ error: 'Invalid username or password' });
    }

    if (user.role !== expectedRole) {
      const suggestedPortal =
        user.role === 'superadmin'
          ? 'Superadmin'
          : user.role === 'company_admin'
            ? 'Company Admin'
            : 'Customer';
      return res.status(403).json({ error: `Use the ${suggestedPortal} login for this account` });
    }

    const sessionUser = toSessionUser(user);
    const token = jwt.sign(sessionUser, JWT_SECRET, { expiresIn: '24h' });

    res.json({ token, user: sessionUser });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/products', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM products ORDER BY id');
    res.json(result.rows.map(normalizeProduct));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/products', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = isSuperAdminUser(req.user)
      ? await db.query('SELECT * FROM products ORDER BY id DESC')
      : await db.query('SELECT * FROM products WHERE company_brand = $1 ORDER BY id DESC', [
          req.user.company_brand,
        ]);

    res.json(result.rows.map(normalizeProduct));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/products', authenticateToken, requireAdmin, async (req, res) => {
  const {
    brand,
    name,
    category,
    price,
    originalPrice,
    rating,
    reviews,
    skinType,
    concern,
    icon,
    badge,
    desc,
  } = req.body;

  const managedBrand = isSuperAdminUser(req.user) ? brand : req.user.company_brand;
  if (!managedBrand || !canManageBrand(req.user, managedBrand)) {
    return res.status(403).json({ error: 'You can only manage your company products' });
  }

  try {
    const result = await db.query(
      `INSERT INTO products
       (brand, company_brand, name, category, price, "originalPrice", rating, reviews, "skinType", concern, icon, badge, "desc")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10::jsonb, $11, $12, $13)
       RETURNING *`,
      [
        managedBrand,
        managedBrand,
        name,
        category,
        price,
        originalPrice,
        rating,
        reviews,
        JSON.stringify(skinType || []),
        JSON.stringify(concern || []),
        icon,
        badge,
        desc,
      ]
    );

    res.json(normalizeProduct(result.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/products/:id', authenticateToken, requireAdmin, async (req, res) => {
  const {
    brand,
    name,
    category,
    price,
    originalPrice,
    rating,
    reviews,
    skinType,
    concern,
    icon,
    badge,
    desc,
  } = req.body;

  try {
    const existingResult = await db.query(
      'SELECT id, brand, company_brand FROM products WHERE id = $1',
      [req.params.id]
    );
    const existingProduct = existingResult.rows[0];

    if (!existingProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (!canManageBrand(req.user, existingProduct.company_brand || existingProduct.brand)) {
      return res.status(403).json({ error: 'You can only manage your company products' });
    }

    const managedBrand = isSuperAdminUser(req.user)
      ? brand || existingProduct.brand
      : existingProduct.brand;

    const result = await db.query(
      `UPDATE products
       SET brand = $1, company_brand = $2, name = $3, category = $4, price = $5, "originalPrice" = $6,
           rating = $7, reviews = $8, "skinType" = $9::jsonb, concern = $10::jsonb,
           icon = $11, badge = $12, "desc" = $13
       WHERE id = $14
       RETURNING *`,
      [
        managedBrand,
        managedBrand,
        name,
        category,
        price,
        originalPrice,
        rating,
        reviews,
        JSON.stringify(skinType || []),
        JSON.stringify(concern || []),
        icon,
        badge,
        desc,
        req.params.id,
      ]
    );

    res.json(normalizeProduct(result.rows[0]));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/products/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const existingResult = await db.query(
      'SELECT id, brand, company_brand FROM products WHERE id = $1',
      [req.params.id]
    );
    const existingProduct = existingResult.rows[0];

    if (!existingProduct) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (!canManageBrand(req.user, existingProduct.company_brand || existingProduct.brand)) {
      return res.status(403).json({ error: 'You can only manage your company products' });
    }

    const result = await db.query('DELETE FROM products WHERE id = $1', [req.params.id]);
    res.json({ deleted: result.rowCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/users', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, username, role, company_brand
       FROM users
       ORDER BY
         CASE role
           WHEN 'superadmin' THEN 1
           WHEN 'company_admin' THEN 2
           ELSE 3
         END,
         username ASC`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/admin/users', authenticateToken, requireSuperAdmin, async (req, res) => {
  const { username, password, role, companyBrand } = req.body;

  if (!username || !password || !role) {
    return res.status(400).json({ error: 'Username, password, and role are required' });
  }

  if (!['company_admin', 'superadmin'].includes(role)) {
    return res.status(400).json({ error: 'Only company admins or superadmins can be created here' });
  }

  if (role === 'company_admin' && !companyBrand) {
    return res.status(400).json({ error: 'Company brand is required for company admins' });
  }

  try {
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(password, salt);
    const insertResult = await db.query(
      `INSERT INTO users (username, password_hash, is_admin, role, company_brand)
       VALUES ($1, $2, 1, $3, $4)
       RETURNING id, username, role, company_brand`,
      [username, hash, role, role === 'company_admin' ? companyBrand : null]
    );

    res.json(insertResult.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Username may already exist' });
    }
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/admin/orders', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const result = isSuperAdminUser(req.user)
      ? await db.query(
          `SELECT o.*, u.username
           FROM orders o
           JOIN users u ON o.user_id = u.id
           ORDER BY o.created_at DESC`
        )
      : await db.query(
          `SELECT DISTINCT o.*, u.username
           FROM orders o
           JOIN users u ON o.user_id = u.id
           JOIN order_items oi ON oi.order_id = o.id
           JOIN products p ON p.id = oi.product_id
           WHERE p.company_brand = $1
           ORDER BY o.created_at DESC`,
          [req.user.company_brand]
        );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/cart', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT product_id, quantity FROM cart_items WHERE user_id = $1',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/cart/sync', authenticateToken, async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items)) return res.status(400).json({ error: 'items must be an array' });

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);

    for (const item of items) {
      if (item.quantity > 0) {
        await client.query(
          `INSERT INTO cart_items (user_id, product_id, quantity, updated_at)
           VALUES ($1, $2, $3, NOW())
           ON CONFLICT (user_id, product_id)
           DO UPDATE SET quantity = EXCLUDED.quantity, updated_at = NOW()`,
          [req.user.id, item.product_id, item.quantity]
        );
      }
    }

    await client.query('COMMIT');
    res.json({ ok: true });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.delete('/api/cart/:productId', authenticateToken, async (req, res) => {
  try {
    await db.query('DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2', [
      req.user.id,
      req.params.productId,
    ]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/orders', authenticateToken, async (req, res) => {
  const { items } = req.body;
  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'No items in order' });
  }

  const total_price = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const client = await db.pool.connect();

  try {
    await client.query('BEGIN');

    const orderResult = await client.query(
      'INSERT INTO orders (user_id, total_price) VALUES ($1, $2) RETURNING id',
      [req.user.id, total_price]
    );
    const order_id = orderResult.rows[0].id;

    for (const item of items) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
        [order_id, item.product_id, item.quantity, item.price]
      );
    }

    await client.query('COMMIT');
    res.json({ message: 'Order created', order_id });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.get('/api/orders', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = Number(process.env.PORT) || 3001;

async function startServer() {
  try {
    await db.initDb();
    console.log('Connected to PostgreSQL database.');
    app.listen(PORT, () => {
      console.log(`Backend server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start backend:', err.message);
    process.exit(1);
  }
}

startServer();
