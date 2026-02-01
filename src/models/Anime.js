const mongoose = require('mongoose');

const animeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  genre: [{
    type: String,
    trim: true
  }],
  episodes: {
    type: Number,
    min: 1
  },
  description: {
    type: String,
    required: true
  },
  releaseYear: {
    type: Number,
    min: 1900,
    max: new Date().getFullYear() + 5
  },
  rating: {
    type: Number,
    min: 0,
    max: 10,
    default: 0
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Anime', animeSchema);