const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');

// Load environment variables
dotenv.config();

const app = express();

// CORS — allow localhost in dev, deployed frontend in production
const normalizeOrigin = (url) => (url ? url.replace(/\/+$/, '') : url);
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  'https://project-sage-two-41.vercel.app',
  ...(process.env.FRONTEND_URL ? [normalizeOrigin(process.env.FRONTEND_URL)] : []),
];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
  })
);

app.use(express.json());

// Health check (does not crash if DB is temporarily unreachable)
app.get('/', (req, res) => {
  res.send('Ecommerce API is running...');
});

app.get('/api/health', async (req, res) => {
  try {
    await connectDB();
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    res.status(503).json({
      status: 'error',
      database: 'disconnected',
      message: error.message,
    });
  }
});

// Ensure MongoDB is connected before handling any /api route (essential for Vercel serverless cold starts)
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (error) {
    console.error('Database connection middleware error:', error.message);
    res.status(503).json({
      message: 'Database connection failed. Please check if the MongoDB Atlas cluster is active and reachable.',
    });
  }
});

// Serve uploaded files only in local development
// On Vercel (serverless), the filesystem is read-only — use Cloudinary for production uploads
if (process.env.NODE_ENV !== 'production') {
  app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
}

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/products', require('./routes/productRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/complaints', require('./routes/complaintRoutes'));
app.use('/api/payment', require('./routes/paymentRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/upload', require('./routes/uploadRoutes'));
app.use('/api/seed', require('./routes/seedRoutes'));

const PORT = process.env.PORT || 5000;

// Only start HTTP server when run directly in non-serverless environments
if (!process.env.VERCEL && require.main === module) {
  connectDB().catch((err) => {
    console.error('Initial MongoDB connection failed:', err.message);
  });
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// Export app for Vercel serverless
module.exports = app;
