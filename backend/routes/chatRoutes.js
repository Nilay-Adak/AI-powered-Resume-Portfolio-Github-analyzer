const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

// Protected chat routes
router.use(protect);

router.post('/message', chatController.sendMessage);
router.get('/history', chatController.getChatHistory);
router.delete('/history/:sessionId', chatController.clearChatHistory);

module.exports = router;
