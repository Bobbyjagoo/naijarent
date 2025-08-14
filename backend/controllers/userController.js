// controllers/userController.js
import pool from '../db.js';

export const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await pool.query(`
        SELECT id, full_name, email, user_type, phone, created_at 
        FROM users 
        WHERE id = $1`, 
      [req.user.id]);
      

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};
