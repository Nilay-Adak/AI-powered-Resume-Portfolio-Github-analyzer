const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/google', authController.googleLogin);
router.post('/reset-password', authController.resetPassword);

// Protected routes (require JWT)
router.get('/me', protect, authController.getCurrentUser);
router.put('/profile', protect, authController.updateProfile);

module.exports = router;
