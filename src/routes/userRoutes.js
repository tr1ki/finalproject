const express = require('express');
const { 
  getUserProfile, 
  updateUserProfile, 
  getUserFavorites,
  addToFavorites,
  removeFromFavorites
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

router.route('/favorites')
  .get(protect, getUserFavorites)
  .post(protect, addToFavorites);

router.delete('/favorites/:id', protect, removeFromFavorites);

module.exports = router;