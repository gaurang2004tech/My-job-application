import 'dotenv/config'; // Must be the very first line
import express, { Request, Response } from 'express'; // <-- FIX 1: Imported Request & Response types
import cors from 'cors';
import connectDB from './config/db';

// Import Routes
import authRoutes from './routes/authRoutes';
import applicationRoutes from './routes/applicationRoutes';
import aiRoutes from './routes/aiRoutes';

const app = express();

// Connect to Database
connectDB();

// Middleware
app.use(cors());
app.use(cors({
    origin: 'https://my-job-application-alpha.vercel.app', // The exact URL from your error message!
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE']
}));
app.use(express.json());

// Routes ( <-- FIX 2: Using the correct 'applicationRoutes' name here)
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/ai', aiRoutes);

// Health Check Route
app.get('/', (req: Request, res: Response) => {
  res.send('API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});