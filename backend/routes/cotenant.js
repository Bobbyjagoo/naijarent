import express from 'express';
import { registerCotenant, matchCotenant } from '../controllers/cotenantController.js';

const router = express.Router();

// Register cotenant
router.post('/register', registerCotenant);

// Match cotenants
router.post('/match', matchCotenant);

export default router;
