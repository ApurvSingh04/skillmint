const express = require('express');
const { register, login, getProfile } = require('../controllers/authController');
const { authenticate } = require('../middlewares/auth');

const router = express.Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/me', authenticate, getProfile);

module.exports = router;
