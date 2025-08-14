// authController.js
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../db.js';

const SECRET = process.env.JWT_SECRET || 'naijarent_secret';

// SIGNUP FUNCTION
export const signup = async (req, res) => {
  try {
    const { full_name, email, phone, password, userType, nin } = req.body;

    const existingUser = await pool.query(
      'SELECT * FROM users WHERE email = $1 OR phone = $1',
      [email]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await pool.query(
      `INSERT INTO users (full_name, email, phone, password, user_type, nin)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, full_name, email, phone, user_type, created_at`,
      [full_name, email, phone, hashedPassword, userType, nin]
    );

    const user = newUser.rows[0];
    const token = jwt.sign({ id: user.id, userType: user.user_type }, SECRET, {
      expiresIn: '2d'
    });

    res.status(201).json({ token, user });
  } catch (err) {
    console.error('Signup Error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// LOGIN FUNCTION
export const login = async (req, res) => {
  try {
    const { emailOrPhone, password } = req.body;

    const userResult = await pool.query(
      `SELECT * FROM users WHERE email = $1 OR phone = $1`,
      [emailOrPhone]
    );

    const user = userResult.rows[0];
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, userType: user.user_type }, SECRET, {
      expiresIn: '2d'
    });

    const { password: _, ...safeUser } = user;
    res.status(200).json({ token, user: safeUser });
  } catch (err) {
    console.error('Login Error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// GET LOGGED IN USER
export const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const result = await pool.query(
      'SELECT id, full_name, email, phone, user_type, created_at FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error('Fetch user error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};
