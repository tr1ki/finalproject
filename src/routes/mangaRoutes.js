const express = require('express');
const { 
  getAllManga, 
  getMangaById, 
  createManga, 
  updateManga, 
  deleteManga 
} = require('../controllers/mangaController');
const { protect, admin } = require('../middleware/auth');
const router = express.Router();

router.route('/')
  .get(getAllManga)
  .post(protect, admin, createManga);

router.route('/:id')
  .get(getMangaById)
  .put(protect, admin, updateManga)
  .delete(protect, admin, deleteManga);

module.exports = router;