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
    type: [String], // An array of strings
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

const Memory = mongoose.model('Memory', memorySchema);

module.exports = Memory;