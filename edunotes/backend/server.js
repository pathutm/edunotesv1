import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import authRoutes from './routes/auth.js';
import contentRoutes from './routes/content.js';
import transactionRoutes from './routes/transaction.js';
import uploadRoutes from './routes/upload.js';
import { initDatabase } from './database/db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    // Allow localhost origins for development
    if (origin.startsWith('http://localhost:')) return callback(null, true);

    // Allow the configured FRONTEND_URL
    const allowedOrigin = process.env.FRONTEND_URL || 'http://localhost:5173';
    if (origin === allowedOrigin) return callback(null, true);

    return callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files
app.use('/uploads', express.static(join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/entities/Content', contentRoutes);
app.use('/api/entities/Transaction', transactionRoutes);
app.use('/api/integrations/Core', uploadRoutes);

// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'EduNotes API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      content: '/api/entities/Content',
      transactions: '/api/entities/Transaction',
      upload: '/api/integrations/Core/UploadFile'
    }
  });
});

// Root route - API info
app.get('/', (req, res) => {
  res.json({ 
    message: 'EduNotes API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      content: '/api/entities/Content',
      transactions: '/api/entities/Transaction',
      upload: '/api/integrations/Core/UploadFile'
    },
    docs: 'See README.md for API documentation'
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'EduNotes API is running' });
});

// Initialize database and start server
initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📚 API Health: http://localhost:${PORT}/api/health`);
  });
}).catch((error) => {
  console.error('❌ Failed to initialize database:', error);
  process.exit(1);
});

export default app;

