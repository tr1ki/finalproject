const express = require('express');
const { 
  addReview, 
  getReviewsForContent, 
  updateReview, 
  deleteReview 
} = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');
const router = express.Router();

router.route('/')
  .post(protect, addReview);

router.route('/:contentId')
  .get(getReviewsForContent);

router.route('/review/:id')
  .put(protect, updateReview)
  .delete(protect, deleteReview);

module.exports = router;