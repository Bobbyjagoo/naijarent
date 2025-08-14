// routes/activity.js
import express from 'express';
import { getUserActivities } from '../controllers/activityController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', verifyToken, getUserActivities);

export default router;
