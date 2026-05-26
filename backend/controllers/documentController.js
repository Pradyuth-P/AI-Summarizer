const Document = require('../models/Document');
const History = require('../models/History');
const parseTXT = require('../parsers/txtParser');
const parsePDF = require('../parsers/pdfParser');
const parseDOCX = require('../parsers/docxParser');
const path = require('path');
const fs = require('fs');

/**
 * Helper to calculate word count and estimated reading time.
 */
const calculateMetrics = (text) => {
  if (!text) return { wordCount: 0, readingTime: 0 };
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  // Average reading speed: 200 words per minute
  const readingTime = Math.ceil(wordCount / 200);
  return { wordCount, readingTime };
};

/**
 * @desc    Upload document and extract raw text
 * @route   POST /upload
 * @access  Private
 */
const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400);
      throw new Error('Please upload a file');
    }

    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();
    let extractedText = '';

    // Choose parser based on extension
    if (ext === '.txt') {
      extractedText = await parseTXT(filePath);
    } else if (ext === '.pdf') {
      extractedText = await parsePDF(filePath);
    } else if (ext === '.docx') {
      extractedText = await parseDOCX(filePath);
    } else {
      // Clean up uploaded file if extension isn't supported
      fs.unlinkSync(filePath);
      res.status(400);
      throw new Error(`Unsupported file extension: ${ext}`);
    }

    const cleanText = extractedText.trim();
    if (!cleanText) {
      fs.unlinkSync(filePath);
      res.status(400);
      throw new Error('The uploaded document appears to be empty or contains no extractable text.');
    }

    const { wordCount, readingTime } = calculateMetrics(cleanText);

    // Save to Database
    const doc = await Document.create({
      originalName: req.file.originalname,
      filename: req.file.filename,
      path: filePath,
      mimeType: req.file.mimetype,
      size: req.file.size,
      wordCount,
      readingTime,
      extractedText: cleanText,
      uploadedBy: req.user._id
    });

    // Create history entry
    await History.create({
      userId: req.user._id,
      documentId: doc._id,
      actionType: 'upload',
      details: `Uploaded ${doc.originalName} (${doc.mimeType})`
    });

    res.status(201).json({
      success: true,
      data: doc
    });
  } catch (error) {
    // If multer uploaded the file but parsing failed, clean it up
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (err) {
        console.error('Error cleaning up file:', err);
      }
    }
    next(error);
  }
};

/**
 * @desc    Get all uploaded documents for current user
 * @route   GET /documents
 * @access  Private
 */
const getDocuments = async (req, res, next) => {
  try {
    const docs = await Document.find({ uploadedBy: req.user._id }).sort({ uploadDate: -1 });
    res.json({
      success: true,
      count: docs.length,
      data: docs
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadDocument,
  getDocuments
};
