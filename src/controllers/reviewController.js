const Review = require('../models/Review');
const User = require('../models/User');
const Anime = require('../models/Anime');
const Manga = require('../models/Manga');

// @desc    Add a review
// @route   POST /api/reviews
// @access  Private
const addReview = async (req, res) => {
  try {
    const { contentId, contentType, comment, rating } = req.body;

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

    // Check if user exists
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if user already reviewed this content
    const existingReview = await Review.findOne({
      user: req.userId,
      contentId,
      contentType
    });

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this content' });
    }

    const review = new Review({
      user: req.userId,
      contentId,
      contentType,
      comment,
      rating
    });

    const savedReview = await review.save();

    // Calculate average rating for the content
    const reviews = await Review.find({ contentId, contentType });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    // Update content rating
    await contentModel.findByIdAndUpdate(contentId, {
      rating: parseFloat(avgRating.toFixed(1))
    });

    res.status(201).json({
      message: 'Review added successfully',
      review: savedReview
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get reviews for a content
// @route   GET /api/reviews/:contentId
// @access  Public
const getReviewsForContent = async (req, res) => {
  try {
    const { contentId } = req.params;

    const reviews = await Review.find({ contentId })
      .populate('user', 'username')
      .sort({ createdAt: -1 });

    if (reviews.length === 0) {
      return res.json({ reviews: [], message: 'No reviews for this content' });
    }

    // Calculate average rating
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    res.json({
      reviews,
      averageRating: parseFloat(avgRating.toFixed(1)),
      totalReviews: reviews.length
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update a review
// @route   PUT /api/reviews/:id
// @access  Private
const updateReview = async (req, res) => {
  try {
    const { comment, rating } = req.body;
    const { id: reviewId } = req.params;

    const review = await Review.findOne({ _id: reviewId, user: req.userId });

    if (!review) {
      return res.status(404).json({ message: 'Review not found or unauthorized' });
    }

    if (comment) review.comment = comment;
    if (rating !== undefined) review.rating = rating;

    const updatedReview = await review.save();

    // Recalculate average rating for the content
    const reviews = await Review.find({ 
      contentId: review.contentId, 
      contentType: review.contentType 
    });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;

    // Update content rating
    let contentModel;
    if (review.contentType === 'Anime') {
      contentModel = Anime;
    } else {
      contentModel = Manga;
    }

    await contentModel.findByIdAndUpdate(review.contentId, {
      rating: parseFloat(avgRating.toFixed(1))
    });

    res.json({
      message: 'Review updated successfully',
      review: updatedReview
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = async (req, res) => {
  try {
    const { id: reviewId } = req.params;

    const review = await Review.findOne({ _id: reviewId, user: req.userId });

    if (!review) {
      return res.status(404).json({ message: 'Review not found or unauthorized' });
    }

    await Review.deleteOne({ _id: reviewId });

    // Recalculate average rating for the content
    const remainingReviews = await Review.find({ 
      contentId: review.contentId, 
      contentType: review.contentType 
    });

    let avgRating = 0;
    if (remainingReviews.length > 0) {
      avgRating = remainingReviews.reduce((sum, r) => sum + r.rating, 0) / remainingReviews.length;
    }

    // Update content rating
    let contentModel;
    if (review.contentType === 'Anime') {
      contentModel = Anime;
    } else {
      contentModel = Manga;
    }

    await contentModel.findByIdAndUpdate(review.contentId, {
      rating: parseFloat(avgRating.toFixed(1))
    });

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

module.exports = {
  addReview,
  getReviewsForContent,
  updateReview,
  deleteReview
};