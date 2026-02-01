const Anime = require('../models/Anime');

// @desc    Get all anime
// @route   GET /api/anime
// @access  Public
const getAllAnime = async (req, res) => {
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

    const animeList = await Anime.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Anime.countDocuments(filter);

    res.json({
      anime: animeList,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        hasNext: skip + animeList.length < total,
        hasPrev: parseInt(page) > 1
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get anime by ID
// @route   GET /api/anime/:id
// @access  Public
const getAnimeById = async (req, res) => {
  try {
    const anime = await Anime.findById(req.params.id);

    if (!anime) {
      return res.status(404).json({ message: 'Anime not found' });
    }

    res.json(anime);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create anime
// @route   POST /api/anime
// @access  Private/Admin
const createAnime = async (req, res) => {
  try {
    const { title, genre, episodes, description, releaseYear } = req.body;

    // Check if anime already exists
    const existingAnime = await Anime.findOne({ title });
    if (existingAnime) {
      return res.status(400).json({ message: 'Anime with this title already exists' });
    }

    const anime = new Anime({
      title,
      genre,
      episodes,
      description,
      releaseYear
    });

    const savedAnime = await anime.save();

    res.status(201).json({
      message: 'Anime created successfully',
      anime: savedAnime
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update anime
// @route   PUT /api/anime/:id
// @access  Private/Admin
const updateAnime = async (req, res) => {
  try {
    const { title, genre, episodes, description, releaseYear } = req.body;

    const anime = await Anime.findById(req.params.id);

    if (!anime) {
      return res.status(404).json({ message: 'Anime not found' });
    }

    // Update fields
    if (title) anime.title = title;
    if (genre) anime.genre = genre;
    if (episodes !== undefined) anime.episodes = episodes;
    if (description) anime.description = description;
    if (releaseYear) anime.releaseYear = releaseYear;

    const updatedAnime = await anime.save();

    res.json({
      message: 'Anime updated successfully',
      anime: updatedAnime
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete anime
// @route   DELETE /api/anime/:id
// @access  Private/Admin
const deleteAnime = async (req, res) => {
  try {
    const anime = await Anime.findById(req.params.id);

    if (!anime) {
      return res.status(404).json({ message: 'Anime not found' });
    }

    await Anime.deleteOne({ _id: req.params.id });

    res.json({ message: 'Anime deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getAllAnime,
  getAnimeById,
  createAnime,
  updateAnime,
  deleteAnime
};