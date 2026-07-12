// backend/routes/memories.js
const express = require('express');
const router = express.Router();
const { getAllMemories, getGroupedMemories, createMemory } = require('../controllers/memoryController');

const multer = require('multer');
const { storage } = require('../config/cloudinary');
const upload = multer({ 
    storage,
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});

// Wrapper to debug upload errors
const uploadMiddleware = (req, res, next) => {
    console.log("⚡ Starting file upload middleware...");
    const uploadSingle = upload.single('media');

    uploadSingle(req, res, (err) => {
        if (err) {
            console.error("❌ MULTER/CLOUDINARY UPLOAD ERROR:", err);
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(413).json({ message: 'File too large. Max size is 50MB.' });
            }
            return res.status(500).json({
                message: 'Image/Video Upload Failed',
                error: err.message || err,
                details: err // Return full error object for debugging
            });
        }
        console.log("✅ File upload middleware completed. Proceeding to controller.");
        next();
    });
};

// Route to get grouped (season/series) memories
router.get('/grouped', getGroupedMemories);

// Route to get all memories and create a new memory
router.route('/')
    .get(getAllMemories)
    .post(uploadMiddleware, createMemory);

module.exports = router;