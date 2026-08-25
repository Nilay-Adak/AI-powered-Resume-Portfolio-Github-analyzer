const express = require('express');
const router = express.Router();
const careerController = require('../controllers/careerController');
const { protect } = require('../middleware/auth');

// Protected career intelligence routes
router.use(protect);

router.get('/roadmap', careerController.getRoadmap);
router.post('/interview', careerController.evaluateMockInterview);
router.get('/reports', careerController.getReports);

module.exports = router;
