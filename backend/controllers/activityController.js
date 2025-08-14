// controllers/activityController.js
import pool from '../db.js';

// GET /api/activities
export const getUserActivities = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT * FROM activities WHERE user_id = $1 ORDER BY created_at DESC LIMIT 10`,
      [userId]
    );

    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch activities' });
  }
};
