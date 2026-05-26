const express = require('express');
const router = express.Router();
const {
  summarizeDocument,
  analyzeDocument,
  getHistory,
  deleteHistory
} = require('../controllers/summaryController');
const { protect } = require('../middleware/auth');
const { uploadLimiter } = require('../middleware/rateLimiter');

router.post('/summarize', protect, uploadLimiter, summarizeDocument);
router.post('/analyze', protect, uploadLimiter, analyzeDocument);
router.get('/history', protect, getHistory);
router.delete('/history/:id', protect, deleteHistory);

module.exports = router;
