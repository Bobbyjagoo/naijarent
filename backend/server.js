// server.js
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import multer from 'multer';
import jwt from 'jsonwebtoken';
import { fileURLToPath } from 'url';
import { Pool } from 'pg';
import { upload } from './middleware/multerConfig.js';

import authRoutes from './routes/auth.js';
import propertyRoutes from './routes/property.js';
import userRoutes from './routes/user.js';
import rentalRoutes from './routes/rental.js';
import activityRoutes from './routes/activity.js';
import cotenantRoutes from './routes/cotenant.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_here';

// PostgreSQL connection
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});
export { pool };




// ES module support
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, '../frontend')));


// Auth middleware
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ message: 'No token provided' });

    const decoded = jwt.verify(token, JWT_SECRET);
    const userQuery = await pool.query('SELECT * FROM users WHERE id = $1', [decoded.id]);
    if (userQuery.rows.length === 0) return res.status(401).json({ message: 'User not found' });

    req.user = userQuery.rows[0];
    req.token = token;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Authentication failed' });
  }
};



// Property upload endpoint
app.post('/api/properties', auth, upload.array('images', 5), async (req, res) => {
  try {
    if (req.user.user_type !== 'landlord') {
      return res.status(403).json({ message: 'Only landlords can create properties' });
    }

    const { title, location, price, bedrooms, description, amenities } = req.body;
    const amenitiesArray = amenities ? JSON.parse(amenities) : [];

    const propertyResult = await pool.query(
      `INSERT INTO properties (title, location, price, bedrooms, description, amenities, landlord_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [title, location, price, bedrooms, description, amenitiesArray, req.user.id]
    );

    const property = propertyResult.rows[0];

    if (req.files && req.files.length > 0) {
      for (let i = 0; i < req.files.length; i++) {
        await pool.query(
          `INSERT INTO property_images (property_id, image_url, is_primary)
           VALUES ($1, $2, $3)`,
          [property.id, req.files[i].path, i === 0]
        );
      }
    }

    res.status(201).json(property);
  } catch (err) {
    console.error('Error creating property:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Property browsing endpoint
app.get('/api/properties', async (req, res) => {
  try {
    const { location, minPrice, maxPrice, bedrooms } = req.query;
    let query = `
      SELECT p.*, u.full_name as landlord_name, pi.image_url 
      FROM properties p
      JOIN users u ON p.landlord_id = u.id
      LEFT JOIN property_images pi ON p.id = pi.property_id AND pi.is_primary = true
      WHERE 1=1`;
    const params = [];

    if (location) {
      query += ` AND LOWER(p.location) LIKE LOWER($${params.length + 1})`;
      params.push(`%${location}%`);
    }
    if (minPrice) {
      query += ` AND p.price >= $${params.length + 1}`;
      params.push(minPrice);
    }
    if (maxPrice) {
      query += ` AND p.price <= $${params.length + 1}`;
      params.push(maxPrice);
    }
    if (bedrooms) {
      query += ` AND p.bedrooms = $${params.length + 1}`;
      params.push(bedrooms);
    }

    query += ' ORDER BY p.created_at DESC';
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching properties:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Other route definitions
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/rentals', rentalRoutes);
app.use('/api/activities', activityRoutes);
app.use('/uploads', express.static('uploads'));
app.use('/api/cotenancy', cotenantRoutes);


app.get('/api/test-db', async (req, res) => {
  try {
    const result = await pool.query('SELECT 1+1 AS result');
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error testing DB:', err);
    res.status(500).json({ message: 'DB test failed' });
  }
});


// Serve dashboards
app.get('/dashboard-landlord.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dashboard-landlord.html'));
});

app.get('/dashboard-renter.html', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dashboard-renter.html'));
});

// Homepage fallback
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
