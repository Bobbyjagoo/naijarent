import pool from '../db.js';

// Create a new user
export const createUser = async (user) => {
  const { full_name, email, phone, password, userType, nin } = user;

  const query = `
    INSERT INTO users (full_name, email, phone, password, user_type, nin)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id, full_name, email, phone, user_type;
  `;

  const values = [full_name, email, phone, password, userType, nin];
  const result = await pool.query(query, values);
  return result.rows[0];
};

// Find user by email or phone
export const findUserByEmailOrPhone = async (identifier) => {
  const query = `
    SELECT * FROM users WHERE email = $1 OR phone = $1
  `;
  const result = await pool.query(query, [identifier]);
  return result.rows[0];
};
