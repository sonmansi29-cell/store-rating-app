const bcrypt = require('bcryptjs');
const { pool } = require('../db');

// Dashboard stats
const getDashboard = async (req, res) => {
  try {
    const [users, stores, ratings] = await Promise.all([
      pool.query(`SELECT COUNT(*) FROM users`),
      pool.query(`SELECT COUNT(*) FROM stores`),
      pool.query(`SELECT COUNT(*) FROM ratings`),
    ]);
    res.json({
      totalUsers: parseInt(users.rows[0].count),
      totalStores: parseInt(stores.rows[0].count),
      totalRatings: parseInt(ratings.rows[0].count),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Add user (admin can add any role)
const addUser = async (req, res) => {
  const { name, email, password, address, role } = req.body;
  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length) return res.status(409).json({ message: 'Email already registered' });

    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (name, email, password, address, role) VALUES ($1,$2,$3,$4,$5) RETURNING id, name, email, address, role`,
      [name, email, hash, address, role || 'user']
    );
    res.status(201).json({ user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all users with filters and sorting
const getUsers = async (req, res) => {
  const { name, email, address, role, sortBy = 'name', sortOrder = 'ASC' } = req.query;
  const allowedSortFields = ['name', 'email', 'address', 'role', 'created_at'];
  const allowedSortOrders = ['ASC', 'DESC'];

  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
  const order = allowedSortOrders.includes(sortOrder.toUpperCase()) ? sortOrder.toUpperCase() : 'ASC';

  let conditions = [];
  let values = [];
  let idx = 1;

  if (name) { conditions.push(`u.name ILIKE $${idx++}`); values.push(`%${name}%`); }
  if (email) { conditions.push(`u.email ILIKE $${idx++}`); values.push(`%${email}%`); }
  if (address) { conditions.push(`u.address ILIKE $${idx++}`); values.push(`%${address}%`); }
  if (role) { conditions.push(`u.role = $${idx++}`); values.push(role); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role,
        ROUND(AVG(r.rating), 2) as avg_rating
       FROM users u
       LEFT JOIN stores s ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
       ${where}
       GROUP BY u.id
       ORDER BY u.${sortField} ${order}`,
      values
    );
    res.json({ users: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get single user details
const getUserById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role,
        ROUND(AVG(r.rating), 2) as avg_rating
       FROM users u
       LEFT JOIN stores s ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE u.id = $1
       GROUP BY u.id`,
      [id]
    );
    if (!result.rows.length) return res.status(404).json({ message: 'User not found' });
    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Add store
const addStore = async (req, res) => {
  const { name, email, address, owner_id } = req.body;
  try {
    const existing = await pool.query('SELECT id FROM stores WHERE email = $1', [email]);
    if (existing.rows.length) return res.status(409).json({ message: 'Store email already registered' });

    if (owner_id) {
      const owner = await pool.query(`SELECT id FROM users WHERE id = $1 AND role = 'store_owner'`, [owner_id]);
      if (!owner.rows.length) return res.status(400).json({ message: 'Invalid store owner' });
    }

    const result = await pool.query(
      `INSERT INTO stores (name, email, address, owner_id) VALUES ($1,$2,$3,$4) RETURNING *`,
      [name, email, address, owner_id || null]
    );
    res.status(201).json({ store: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get all stores with avg rating
const getStores = async (req, res) => {
  const { name, email, address, sortBy = 'name', sortOrder = 'ASC' } = req.query;
  const allowedSortFields = ['name', 'email', 'address', 'avg_rating'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
  const order = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  let conditions = [];
  let values = [];
  let idx = 1;

  if (name) { conditions.push(`s.name ILIKE $${idx++}`); values.push(`%${name}%`); }
  if (email) { conditions.push(`s.email ILIKE $${idx++}`); values.push(`%${email}%`); }
  if (address) { conditions.push(`s.address ILIKE $${idx++}`); values.push(`%${address}%`); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const result = await pool.query(
      `SELECT s.id, s.name, s.email, s.address, s.owner_id,
        ROUND(AVG(r.rating), 2) as avg_rating,
        COUNT(r.id) as rating_count
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       ${where}
       GROUP BY s.id
       ORDER BY ${sortField === 'avg_rating' ? 'avg_rating' : `s.${sortField}`} ${order} NULLS LAST`,
      values
    );
    res.json({ stores: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getDashboard, addUser, getUsers, getUserById, addStore, getStores };
