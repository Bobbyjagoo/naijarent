// routes/rental.js
import express from 'express';
import { getCurrentRental } from '../controllers/rentalController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/current', verifyToken, getCurrentRental);

export default router;
