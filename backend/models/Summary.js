const mongoose = require('mongoose');

const SummarySchema = new mongoose.Schema({
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Document',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  summaryText: {
    type: String,
    required: true
  },
  keywords: {
    type: [String],
    default: []
  },
  sentiment: {
    type: String,
    default: ''
  },
  topics: {
    type: [String],
    default: []
  },
  actionItems: {
    type: [String],
    default: []
  },
  executiveSummary: {
    type: String,
    default: ''
  },
  documentContext: {
    type: String,
    default: ''
  },
  provider: {
    type: String,
    required: true,
    enum: ['groq'],
    default: 'groq'
  },
  mode: {
    type: String,
    required: true,
    enum: ['short', 'medium', 'detailed', 'bullet', 'executive', 'key-insights']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Summary', SummarySchema);
