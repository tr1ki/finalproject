const express = require('express');
const { 
  getAllAnime, 
  getAnimeById, 
  createAnime, 
  updateAnime, 
  deleteAnime 
} = require('../controllers/animeController');
const { protect, admin } = require('../middleware/auth');
const router = express.Router();

router.route('/')
  .get(getAllAnime)
  .post(protect, admin, createAnime);

router.route('/:id')
  .get(getAnimeById)
  .put(protect, admin, updateAnime)
  .delete(protect, admin, deleteAnime);

module.exports = router;