const express = require('express');
const router = express.Router();
const { uploadDocument, getDocuments } = require('../controllers/documentController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadLimiter } = require('../middleware/rateLimiter');

router.post('/upload', protect, uploadLimiter, upload.single('file'), uploadDocument);
router.get('/documents', protect, getDocuments);

module.exports = router;
