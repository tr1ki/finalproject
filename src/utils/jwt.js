const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config');

const generateToken = (payload) => {
  return jwt.sign(payload, jwtSecret, { expiresIn: '7d' });
};

const verifyToken = (token) => {
  return jwt.verify(token, jwtSecret);
};

module.exports = {
  generateToken,
  verifyToken
};