// backend/models/Memory.js
const mongoose = require('mongoose');

const memorySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: false,
  },
  tags: {
    type: [String], // Freeform tags (e.g. "#birthday")
    required: false,
  },
  // --- Series / Episode metadata (Netflix-style structure) ---
  category: {
    type: String, // The "series" / theme, e.g. "Friends", "College Trips"
    required: false,
    trim: true,
  },
  people: {
    type: [String], // Friends / people in the memory
    required: false,
  },
  academicYear: {
    type: Number, // The "season" (1-4)
    min: 1,
    max: 4,
    required: false,
  },
  episode: {
    type: Number, // Order within its series row
    required: false,
    min: 1,
  },
  duration: {
    type: Number, // Seconds (mainly for videos)
    required: false,
  },
  mediaUrl: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Indexes for performance
memorySchema.index({ createdAt: -1 });
memorySchema.index({ tags: 1 });
memorySchema.index({ academicYear: 1, category: 1, episode: 1 });

const Memory = mongoose.model('Memory', memorySchema);

module.exports = Memory;
