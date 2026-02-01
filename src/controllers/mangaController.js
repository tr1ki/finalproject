const Manga = require('../models/Manga');

// @desc    Get all manga
// @route   GET /api/manga
// @access  Public
const getAllManga = async (req, res) => {
  try {
    const { page = 1, limit = 10, genre, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    // Build filter object
    const filter = {};
    if (genre) {
      filter.genre = { $in: [new RegExp(genre, 'i')] };
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const mangaList = await Manga.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Manga.countDocuments(filter);

    res.json({
      manga: mangaList,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        hasNext: skip + mangaList.length < total,
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get manga by ID
// @route   GET /api/manga/:id
// @access  Public
const getMangaById = async (req, res) => {
  try {
    const manga = await Manga.findById(req.params.id);

    if (!manga) {
      return res.status(404).json({ message: 'Manga not found' });
    }

    res.json(manga);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create manga
// @route   POST /api/manga
// @access  Private/Admin
const createManga = async (req, res) => {
  try {
    const { title, genre, chapters, description, releaseYear } = req.body;

    // Check if manga already exists
    const existingManga = await Manga.findOne({ title });
    if (existingManga) {
      return res.status(400).json({ message: 'Manga with this title already exists' });
    }

    const manga = new Manga({
      title,
      genre,
      chapters,
      description,
      releaseYear
    });

    const savedManga = await manga.save();

    res.status(201).json({
      message: 'Manga created successfully',
      manga: savedManga
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update manga
// @route   PUT /api/manga/:id
// @access  Private/Admin
const updateManga = async (req, res) => {
  try {
    const { title, genre, chapters, description, releaseYear } = req.body;

    const manga = await Manga.findById(req.params.id);

    if (!manga) {
      return res.status(404).json({ message: 'Manga not found' });
    }

    // Update fields
    if (title) manga.title = title;
    if (genre) manga.genre = genre;
    if (chapters !== undefined) manga.chapters = chapters;
    if (description) manga.description = description;
    if (releaseYear) manga.releaseYear = releaseYear;

    const updatedManga = await manga.save();

    res.json({
      message: 'Manga updated successfully',
      manga: updatedManga
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete manga
// @route   DELETE /api/manga/:id
// @access  Private/Admin
const deleteManga = async (req, res) => {
  try {
    const manga = await Manga.findById(req.params.id);

    if (!manga) {
      return res.status(404).json({ message: 'Manga not found' });
    }

    await Manga.deleteOne({ _id: req.params.id });

    res.json({ message: 'Manga deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllManga,
  getMangaById,
  createManga,
  updateManga,
  deleteManga
};