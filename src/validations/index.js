const Joi = require('joi');

// User validation schemas
const userValidation = {
  register: Joi.object({
    username: Joi.string().min(3).max(30).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
  }),
  
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
  }),
  
  updateProfile: Joi.object({
    username: Joi.string().min(3).max(30),
    email: Joi.string().email()
  })
};

// Content validation schemas (for anime/manga)
const contentValidation = {
  create: Joi.object({
    title: Joi.string().trim().required(),
    genre: Joi.array().items(Joi.string().trim()),
    description: Joi.string().required(),
    releaseYear: Joi.number().min(1900).max(new Date().getFullYear() + 5)
  }),
  
  update: Joi.object({
    title: Joi.string().trim(),
    genre: Joi.array().items(Joi.string().trim()),
    description: Joi.string().required(),
    releaseYear: Joi.number().min(1900).max(new Date().getFullYear() + 5)
  }),
  
  addReview: Joi.object({
    contentId: Joi.string().required(), // ObjectId
    contentType: Joi.string().valid('Anime', 'Manga').required(),
    comment: Joi.string().max(1000).required(),
    rating: Joi.number().min(1).max(5).required()
  })
};

module.exports = {
  userValidation,
  contentValidation
};