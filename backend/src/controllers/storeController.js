const { pool } = require('../db');

// Get stores for normal users (with their own rating)
const getStores = async (req, res) => {
  const { name, address, sortBy = 'name', sortOrder = 'ASC' } = req.query;
  const userId = req.user.id;
  const allowedSortFields = ['name', 'address', 'avg_rating'];
  const sortField = allowedSortFields.includes(sortBy) ? sortBy : 'name';
  const order = sortOrder.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

  let conditions = [];
  let values = [userId];
  let idx = 2;

  if (name) { conditions.push(`s.name ILIKE $${idx++}`); values.push(`%${name}%`); }
  if (address) { conditions.push(`s.address ILIKE $${idx++}`); values.push(`%${address}%`); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  try {
    const result = await pool.query(
      `SELECT s.id, s.name, s.address, s.email,
        ROUND(AVG(r.rating), 2) as avg_rating,
        COUNT(r.id) as rating_count,
        ur.rating as user_rating
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $1
       ${where}
       GROUP BY s.id, ur.rating
       ORDER BY ${sortField === 'avg_rating' ? 'avg_rating' : `s.${sortField}`} ${order} NULLS LAST`,
      values
    );
    res.json({ stores: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Submit or update rating
const submitRating = async (req, res) => {
  const { storeId } = req.params;
  const { rating } = req.body;
  const userId = req.user.id;

  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ message: 'Rating must be between 1 and 5' });
  }

  try {
    const store = await pool.query('SELECT id FROM stores WHERE id = $1', [storeId]);
    if (!store.rows.length) return res.status(404).json({ message: 'Store not found' });

    const result = await pool.query(
      `INSERT INTO ratings (user_id, store_id, rating)
       VALUES ($1, $2, $3)
       ON CONFLICT (user_id, store_id)
       DO UPDATE SET rating = $3, updated_at = NOW()
       RETURNING *`,
      [userId, storeId, rating]
    );
    res.json({ rating: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getStores, submitRating };
