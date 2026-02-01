require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5000,
  mongoURI: process.env.MONGODB_URI || 'mongodb://localhost:27017/animeverse',
  jwtSecret: process.env.JWT_SECRET || 'default_secret_key',
};