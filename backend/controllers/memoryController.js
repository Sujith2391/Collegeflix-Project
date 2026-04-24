// backend/controllers/memoryController.js
const Memory = require('../models/Memory');
const { cloudinary } = require('../config/cloudinary');

// @desc    Get all memories
// @route   GET /api/memories
exports.getAllMemories = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const memories = await Memory.find()
      .sort({ createdAt: -1 }) // Get newest first
      .skip(skip)
      .limit(limit);
      
    const totalCount = await Memory.countDocuments();
    
    res.status(200).json({
      data: memories,
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit)
    });
  } catch (error) {
    res.status(500).json({ message: 'Server Error', error });
  }
};

// @desc    Create a new memory
// @route   POST /api/memories
exports.createMemory = async (req, res) => {
  console.log("📝 Received memory creation request");
  try {
    const { title, description, tags } = req.body;
    let mediaUrl = req.body.mediaUrl;

    console.log("Req Body:", req.body);
    console.log("Req File:", req.file);

    // If a file was uploaded to Cloudinary, use its URL
    if (req.file) {
      console.log("✅ File found in request. Path:", req.file.path);
      mediaUrl = req.file.path;
    } else {
      console.log("⚠️ No file found in request.");
    }

    const newMemory = new Memory({
      title,
      description,
      tags,
      mediaUrl,
    });

    const savedMemory = await newMemory.save();
    console.log("💾 Memory saved successfully:", savedMemory._id);
    res.status(201).json(savedMemory);
  } catch (error) {
    console.error("❌ Error in createMemory:", error);
    
    // Rollback Cloudinary upload if DB fails
    if (req.file && req.file.filename) {
      console.log(`⚠️ Rolling back Cloudinary upload for public_id: ${req.file.filename}`);
      try {
        await cloudinary.uploader.destroy(req.file.filename);
        console.log("✅ Cloudinary rollback successful.");
      } catch (cloudinaryError) {
        console.error("❌ Cloudinary rollback failed:", cloudinaryError);
      }
    }

    res.status(500).json({ message: 'Server Error', error: error.message || error });
  }
};