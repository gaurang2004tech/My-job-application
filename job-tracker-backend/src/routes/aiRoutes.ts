import { Router } from 'express';
import { parseJobDescription } from '../controllers/aiController';
import { protect } from '../middleware/authMiddleware'; // Optional: if you want only logged in users to use AI

const router = Router();

// This matches the frontend call: API.post('/ai/parse-jd', ...)
router.post('/parse-jd', protect, parseJobDescription);

export default router;