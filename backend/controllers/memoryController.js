// backend/controllers/memoryController.js
const Memory = require('../models/Memory');
const { cloudinary } = require('../config/cloudinary');

// Derive the academic year (season) from createdAt if not supplied.
// ACADEMIC_START_YEAR marks the first year of college (defaults to 2022).
const getAcademicYearFromDate = (date) => {
  const startYear = parseInt(process.env.ACADEMIC_START_YEAR) || 2022;
  const createdYear = new Date(date).getFullYear();
  // Each academic year ≈ one calendar year of the degree.
  const derived = createdYear - startYear + 1;
  return Math.min(4, Math.max(1, derived));
};

// @desc    Get all memories (flat, paginated) — used for "Recent Uploads"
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
      totalPages: Math.ceil(totalCount / limit),
    });
  } catch (error) {
    console.error('❌ Error in getAllMemories:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Get memories grouped into Seasons (academic years) -> Series (categories) -> Episodes
// @route   GET /api/memories/grouped?academicYear=2&category=Friends
exports.getGroupedMemories = async (req, res) => {
  try {
    const { academicYear, category } = req.query;

    const filter = {};
    if (academicYear) filter.academicYear = parseInt(academicYear);
    if (category) filter.category = category;

    const memories = await Memory.find(filter).sort({ episode: 1, createdAt: 1 });

    // Bucket by academicYear -> category
    const seasonMap = new Map();
    for (const m of memories) {
      const year = m.academicYear || getAcademicYearFromDate(m.createdAt);
      if (!seasonMap.has(year)) seasonMap.set(year, new Map());
      const seriesMap = seasonMap.get(year);
      const cat = m.category || 'Uncategorized';
      if (!seriesMap.has(cat)) seriesMap.set(cat, []);
      seriesMap.get(cat).push(m);
    }

    const seasons = [];
    // Always present all 4 seasons, even if empty, so the tabs are stable.
    for (let y = 1; y <= 4; y++) {
      const seriesMap = seasonMap.get(y) || new Map();
      const series = [];
      for (const [cat, mems] of seriesMap.entries()) {
        series.push({ category: cat, memories: mems });
      }
      // Sort series alphabetically for a consistent layout
      series.sort((a, b) => a.category.localeCompare(b.category));
      seasons.push({
        academicYear: y,
        label: `Year ${y}`,
        series,
      });
    }

    res.status(200).json({ seasons });
  } catch (error) {
    console.error('❌ Error in getGroupedMemories:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// @desc    Create a new memory
// @route   POST /api/memories
exports.createMemory = async (req, res) => {
  console.log('📝 Received memory creation request');
  try {
    const { title, description, tags, category, people, academicYear, episode, duration } = req.body;
    let mediaUrl = req.body.mediaUrl;

    console.log('Req Body:', req.body);
    console.log('Req File:', req.file);

    // If a file was uploaded to Cloudinary, use its URL
    if (req.file) {
      console.log('✅ File found in request. Path:', req.file.path);
      mediaUrl = req.file.path;
    } else {
      console.log('⚠️ No file found in request.');
    }

    // Derive academicYear if not provided
    let year = academicYear ? parseInt(academicYear) : null;
    if (!year) year = getAcademicYearFromDate(req.file ? Date.now() : new Date());

    // Auto-assign episode number if missing: next in this category/season
    let ep = episode ? parseInt(episode) : null;
    if (!ep) {
      const last = await Memory.findOne({ academicYear: year, category: category || 'Uncategorized' })
        .sort({ episode: -1 });
      ep = last && last.episode ? last.episode + 1 : 1;
    }

    // Parse people (comma-separated) into an array
    let peopleArray = [];
    if (Array.isArray(people)) {
      peopleArray = people.map((p) => String(p).trim()).filter(Boolean);
    } else if (typeof people === 'string' && people.trim()) {
      peopleArray = people.split(',').map((p) => p.trim()).filter(Boolean);
    }

    // Parse tags (comma-separated) into an array
    let tagsArray = [];
    if (Array.isArray(tags)) {
      tagsArray = tags.map((t) => String(t).trim()).filter(Boolean);
    } else if (typeof tags === 'string' && tags.trim()) {
      tagsArray = tags.split(',').map((t) => t.trim()).filter(Boolean);
    }

    const newMemory = new Memory({
      title,
      description,
      tags: tagsArray,
      category: category || 'Uncategorized',
      people: peopleArray,
      academicYear: year,
      episode: ep,
      duration: duration ? parseInt(duration) : undefined,
      mediaUrl,
    });

    const savedMemory = await newMemory.save();
    console.log('💾 Memory saved successfully:', savedMemory._id);
    res.status(201).json(savedMemory);
  } catch (error) {
    console.error('❌ Error in createMemory:', error);

    // If the DB write fails after a successful Cloudinary upload, remove the uploaded file to avoid orphaned media
    if (req.file && req.file.filename) {
      console.log(`⚠️ Rolling back Cloudinary upload for public_id: ${req.file.filename}`);
      try {
        await cloudinary.uploader.destroy(req.file.filename);
        console.log('✅ Cloudinary rollback successful.');
      } catch (cloudinaryError) {
        console.error('❌ Cloudinary rollback failed:', cloudinaryError);
      }
    }

    // Do not expose internal error details to the client
    res.status(500).json({ message: 'Server Error' });
  }
};
