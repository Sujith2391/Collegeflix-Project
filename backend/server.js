// backend/server.js

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

// --- Environment Validation ---
// Fail fast if mandatory environment variables are missing.
if (!process.env.MONGO_URI) {
  console.error('❌ Missing required environment variable: MONGO_URI');
  process.exit(1);
}

// --- Create Express App ---
const app = express();
const PORT = process.env.PORT || 5000;

// --- CORS Whitelist Configuration ---
// Use ALLOWED_ORIGINS env var (comma‑separated). Fallback to the local dev frontend.
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non‑browser requests (no origin header) and whitelisted origins.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS: origin ${origin} not allowed`));
    },
  })
);
app.use(express.json());

// --- Rate Limiting ---
// Limit each IP to 100 requests per minute to protect against abuse.
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
});
app.use('/api', limiter);

// --- Database Connection ---
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('✅ MongoDB connected successfully!'))
  .catch((err) => console.error('MongoDB connection error:', err));

// --- API Routes ---
const memoryRoutes = require('./routes/memories');
app.use('/api/memories', memoryRoutes);

// --- Health Check Endpoint ---
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// --- Start The Server ---
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});