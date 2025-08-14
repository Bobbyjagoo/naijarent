import { pool } from '../server.js';

export const addProperty = async (req, res) => {
  try {
    if (req.user.user_type !== 'landlord') {
      return res.status(403).json({ message: 'Only landlords can create properties' });
    }

    const { title, location, price, bedrooms, description } = req.body;

    // ✅ Parse amenities safely
    let amenitiesArray = [];
    if (req.body.amenities) {
      try {
        amenitiesArray = JSON.parse(req.body.amenities);
      } catch (error) {
        console.error('Error parsing amenities:', error.message);
        return res.status(400).json({ message: 'Invalid amenities format.' });
      }
    }

    // ✅ Insert new property into database
    const propertyResult = await pool.query(
      `INSERT INTO properties (title, location, price, bedrooms, description, amenities, landlord_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [title, location, price, bedrooms, description, amenitiesArray, req.user.id]
    );

    const property = propertyResult.rows[0];

    // ✅ Insert uploaded images into property_images table
    if (req.files && req.files.length > 0) {
      for (let i = 0; i < req.files.length; i++) {
        const imageUrl = `/uploads/${req.files[i].filename}`;
        await pool.query(
          `INSERT INTO property_images (property_id, image_url, is_primary)
           VALUES ($1, $2, $3)`,
          [property.id, imageUrl, i === 0] // First image is primary
        );
      }
    }

    res.status(201).json({ message: 'Property created successfully', property });
  } catch (err) {
    console.error('Error adding property:', err);
    res.status(500).json({ message: 'Failed to add property' });
  }
};

export const getPropertyById = async (req, res) => {
    try {
        const { id } = req.params;
        
        // Query property with landlord details
        const query = `
            SELECT 
                p.*, 
                u.name AS landlord_name,
                u.phone AS landlord_phone,
                u.email AS landlord_email,
                u.user_type AS landlord_type
            FROM properties p
            JOIN users u ON p.landlord_id = u.id
            WHERE p.id = $1
        `;
        
        const result = await pool.query(query, [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ message: "Property not found" });
        }
        
        // Parse amenities from string to array if stored as string
        const property = result.rows[0];
        if (property.amenities && typeof property.amenities === 'string') {
            property.amenities = property.amenities.split(',');
        }
        
        res.json(property);
        
    } catch (err) {
        console.error("Error fetching property:", err);
        res.status(500).json({ 
            message: "Internal Server Error",
            error: err.message 
        });
    }
};