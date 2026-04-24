// backend/server.js

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// --- Create Express App ---
// This line initializes your server application. It must be near the top.
const app = express();
const PORT = process.env.PORT || 5000;

// --- Middlewares ---
// These lines set up essential features for your app.
// It is CRITICAL that cors() runs before the rate limiter or any routes.
app.use(cors());
app.use(express.json());

// rate limit removed temporarily

// --- Database Connection ---
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
  .then(() => console.log('✅ MongoDB connected successfully!'))
  .catch((err) => console.error('MongoDB connection error:', err));

// --- API Routes ---
// Import and use the routes for memories.
const memoryRoutes = require('./routes/memories');
app.use('/api/memories', memoryRoutes); // This line now works because 'app' is defined.

// --- Start The Server ---
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});