const express = require('express');
const router = express.Router();
const historyController = require('../controllers/historyController');
const { protect } = require('../middleware/auth');

// Protected history routes
router.use(protect);

router.get('/', historyController.getHistory);
router.get('/:id', historyController.getHistoryById);
router.delete('/:id', historyController.deleteHistoryById);

module.exports = router;
