// controllers/rentalController.js
import pool from '../db.js';

// GET /api/rentals/current
export const getCurrentRental = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(
      `SELECT * FROM rentals WHERE renter_id = $1 AND status = 'active' LIMIT 1`,
      [userId]
    );

    if (result.rows.length === 0) {
      return res.json(null); // No active rental
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Failed to get current rental' });
  }
};
