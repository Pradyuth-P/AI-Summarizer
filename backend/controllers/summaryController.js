const Document = require('../models/Document');
const Summary = require('../models/Summary');
const History = require('../models/History');
const { splitText } = require('../utils/textSplitter');
const { summarizeText, summarizeLargeDocument } = require('../services/aiService');
const fs = require('fs');

/**
 * @desc    Summarize a document
 * @route   POST /summarize
 * @access  Private
 */
const summarizeDocument = async (req, res, next) => {
  try {
    const { documentId, mode } = req.body;

    if (!documentId) {
      res.status(400);
      throw new Error('Please provide a documentId');
    }

    // Find document and check owner
    const document = await Document.findOne({ _id: documentId, uploadedBy: req.user._id });
    if (!document) {
      res.status(404);
      throw new Error('Document not found');
    }

    // Determine summary mode (input -> user settings -> default detailed)
    const selectedMode = mode || req.user.settings?.preferredSummaryMode || 'detailed';

    const text = document.extractedText;
    let aiResponse;

    // Extract custom keys override if provided by client
    const customKeys = {
      groq: req.headers['x-groq-key'] || null
    };

    // Check if text needs chunking (limit to 25k chars, ~4000 words)
    const maxChars = 25000;
    if (text.length > maxChars) {
      const chunks = splitText(text, maxChars, 2500);
      aiResponse = await summarizeLargeDocument(chunks, selectedMode, 'groq', customKeys);
    } else {
      aiResponse = await summarizeText(text, selectedMode, 'groq', customKeys);
    }

    // Save summary record
    const summary = await Summary.create({
      documentId: document._id,
      userId: req.user._id,
      summaryText: aiResponse.summary,
      keywords: aiResponse.keywords,
      sentiment: aiResponse.sentiment,
      topics: aiResponse.topics,
      actionItems: aiResponse.actionItems,
      executiveSummary: aiResponse.executiveSummary,
      documentContext: aiResponse.documentContext,
      provider: 'groq',
      mode: selectedMode
    });

    // Create history entry
    await History.create({
      userId: req.user._id,
      documentId: document._id,
      summaryId: summary._id,
      actionType: 'summarize',
      details: `Generated ${selectedMode} summary using Groq`
    });

    res.status(200).json({
      success: true,
      data: summary
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Analyze a document (deep analysis / contextual overview)
 * @route   POST /analyze
 * @access  Private
 */
const analyzeDocument = async (req, res, next) => {
  try {
    const { documentId } = req.body;

    if (!documentId) {
      res.status(400);
      throw new Error('Please provide a documentId');
    }

    const document = await Document.findOne({ _id: documentId, uploadedBy: req.user._id });
    if (!document) {
      res.status(404);
      throw new Error('Document not found');
    }

    const text = document.extractedText;
    let aiResponse;

    // Extract custom keys override if provided by client
    const customKeys = {
      groq: req.headers['x-groq-key'] || null
    };

    // Analyze uses detailed mode for thorough breakdown
    const maxChars = 25000;
    if (text.length > maxChars) {
      const chunks = splitText(text, maxChars, 2500);
      aiResponse = await summarizeLargeDocument(chunks, 'detailed', 'groq', customKeys);
    } else {
      aiResponse = await summarizeText(text, 'detailed', 'groq', customKeys);
    }

    const summary = await Summary.create({
      documentId: document._id,
      userId: req.user._id,
      summaryText: aiResponse.summary,
      keywords: aiResponse.keywords,
      sentiment: aiResponse.sentiment,
      topics: aiResponse.topics,
      actionItems: aiResponse.actionItems,
      executiveSummary: aiResponse.executiveSummary,
      documentContext: aiResponse.documentContext,
      provider: 'groq',
      mode: 'detailed'
    });

    await History.create({
      userId: req.user._id,
      documentId: document._id,
      summaryId: summary._id,
      actionType: 'analyze',
      details: 'Analyzed document using Groq'
    });

    res.status(200).json({
      success: true,
      data: summary
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user's history (summaries with populated document metadata)
 * @route   GET /history
 * @access  Private
 */
const getHistory = async (req, res, next) => {
  try {
    const summaries = await Summary.find({ userId: req.user._id })
      .populate('documentId', 'originalName mimeType size wordCount readingTime uploadDate')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: summaries.length,
      data: summaries
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a summary record and associated file
 * @route   DELETE /history/:id
 * @access  Private
 */
const deleteHistory = async (req, res, next) => {
  try {
    const summary = await Summary.findOne({ _id: req.params.id, userId: req.user._id });
    if (!summary) {
      res.status(404);
      throw new Error('Summary record not found');
    }

    const documentId = summary.documentId;

    // Delete summary record
    await Summary.deleteOne({ _id: req.params.id });

    // Delete history log items associated with this summary
    await History.deleteMany({ summaryId: req.params.id });

    // Check if the document is referenced by other summaries
    const otherSummaries = await Summary.find({ documentId });
    if (otherSummaries.length === 0) {
      // No other summaries reference this document, clean up the document and file
      const doc = await Document.findById(documentId);
      if (doc) {
        // Delete file from disk
        if (fs.existsSync(doc.path)) {
          try {
            fs.unlinkSync(doc.path);
          } catch (err) {
            console.error('Failed to delete physical file:', err.message);
          }
        }
        await Document.deleteOne({ _id: documentId });
        await History.deleteMany({ documentId });
      }
    }

    res.json({
      success: true,
      message: 'Summary deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  summarizeDocument,
  analyzeDocument,
  getHistory,
  deleteHistory
};
