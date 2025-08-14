// routes/user.js
import express from 'express';
import { getCurrentUser } from '../controllers/userController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/me', verifyToken, getCurrentUser); // ✅ important

export default router;
