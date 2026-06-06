const { pool } = require('../db');

// Get store owner's dashboard
const getOwnerDashboard = async (req, res) => {
  const ownerId = req.user.id;

  try {
    const storeResult = await pool.query(
      `SELECT s.id, s.name, s.address, s.email,
        ROUND(AVG(r.rating), 2) as avg_rating,
        COUNT(r.id) as rating_count
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       WHERE s.owner_id = $1
       GROUP BY s.id`,
      [ownerId]
    );

    if (!storeResult.rows.length) {
      return res.json({ store: null, raters: [] });
    }

    const store = storeResult.rows[0];

    const ratersResult = await pool.query(
      `SELECT u.id, u.name, u.email, r.rating, r.updated_at
       FROM ratings r
       JOIN users u ON u.id = r.user_id
       WHERE r.store_id = $1
       ORDER BY r.updated_at DESC`,
      [store.id]
    );

    res.json({ store, raters: ratersResult.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getOwnerDashboard };
