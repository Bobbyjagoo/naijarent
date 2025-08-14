import express from 'express';
import { addProperty} from '../controllers/propertyController.js';
import { verifyToken } from '../middleware/auth.js';
import { upload } from '../middleware/multerConfig.js'; // Your multer setup
import { getPropertyById } from '../controllers/propertyController.js';

const router = express.Router();

// Route to add new property (protected + handles file upload)
router.post('/', verifyToken, upload.array('images', 5), addProperty);

// Route to get all properties listed by the landlord
router.get('/my-properties', verifyToken);
router.get('/:id', getPropertyById);

export default router;
