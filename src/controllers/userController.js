const User = require('../models/User');
const Anime = require('../models/Anime');
const Manga = require('../models/Manga');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res) => {
  try {
    const { username, email } = req.body;

    const user = await User.findById(req.userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Update fields if provided
    if (username) user.username = username;
    if (email) user.email = email;

    const updatedUser = await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: updatedUser._id,
        username: updatedUser.username,
        email: updatedUser.email,
        role: updatedUser.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get user favorites
// @route   GET /api/users/favorites
// @access  Private
const getUserFavorites = async (req, res) => {
  try {
    const user = await User.findById(req.userId).populate([
      {
        path: 'favorites.contentId',
        model: 'Anime',
        select: 'title genre episodes description releaseYear rating'
      },
      {
        path: 'favorites.contentId',
        model: 'Manga',
        select: 'title genre chapters description releaseYear rating'
      }
    ]);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Combine all favorite items regardless of type
    const favorites = [];
    user.favorites.forEach(fav => {
      favorites.push({
        ...fav.contentId.toObject(),
        contentType: fav.contentType,
        _id: fav.contentId._id
      });
    });

    res.json(favorites);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Add to favorites
// @route   POST /api/users/favorites
// @access  Private
const addToFavorites = async (req, res) => {
  try {
    const { contentId, contentType } = req.body;

    // Validate content type
    if (!['Anime', 'Manga'].includes(contentType)) {
      return res.status(400).json({ message: 'Invalid content type' });
    }

    // Check if content exists
    let contentModel;
    if (contentType === 'Anime') {
      contentModel = Anime;
    } else {
      contentModel = Manga;
    }

    const content = await contentModel.findById(contentId);
    if (!content) {
      return res.status(404).json({ message: `${contentType} not found` });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if already in favorites
    const existingFavorite = user.favorites.find(
      fav => fav.contentId.toString() === contentId && 
             fav.contentType === contentType
    );

    if (existingFavorite) {
      return res.status(400).json({ message: 'Already in favorites' });
    }

    // Add to favorites
    user.favorites.push({
      contentId,
      contentType
    });

    await user.save();

    res.json({ message: 'Added to favorites successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Remove from favorites
// @route   DELETE /api/users/favorites/:id
// @access  Private
const removeFromFavorites = async (req, res) => {
  try {
    const { id: contentId } = req.params;

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Remove from favorites
    user.favorites = user.favorites.filter(
      fav => fav.contentId.toString() !== contentId
    );

    await user.save();

    res.json({ message: 'Removed from favorites successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  getUserFavorites,
  addToFavorites,
  removeFromFavorites
};