const express = require('express');
const router = express.Router();
const analysisController = require('../controllers/analysisController');
const { protect } = require('../middleware/auth');

// All analysis routes require authenticated user session
router.use(protect);

router.get('/state', analysisController.getUserAnalysisState);
router.post('/resume', analysisController.analyzeResume);
router.post('/github', analysisController.analyzeGitHub);
router.post('/portfolio', analysisController.analyzePortfolio);
router.post('/coding', analysisController.syncCodingProfiles);

module.exports = router;
