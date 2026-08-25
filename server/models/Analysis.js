/**
 * ==========================================================================
 * CODEFOLIO AI - ANALYSIS MODEL (MONGODB)
 * Stores all AI analysis results (resume, github, portfolio, coding)
 * ==========================================================================
 */

const mongoose = require('mongoose');

const analysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  type: {
    type: String,
    required: true,
    enum: ['resume', 'github', 'portfolio', 'coding'],
    index: true
  },
  // Input data stored for reference
  inputData: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  // AI-generated result from Groq
  aiResult: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  // Numeric scores for quick dashboard queries
  scores: {
    atsScore: { type: Number, default: 0 },
    githubScore: { type: Number, default: 0 },
    codingScore: { type: Number, default: 0 },
    portfolioScore: { type: Number, default: 0 },
    careerReadiness: { type: Number, default: 0 }
  },
  // Skills radar data
  skillsRadar: {
    frontend: { type: Number, default: 0 },
    backend: { type: Number, default: 0 },
    database: { type: Number, default: 0 },
    cloud: { type: Number, default: 0 },
    devops: { type: Number, default: 0 },
    systemDesign: { type: Number, default: 0 },
    testing: { type: Number, default: 0 },
    dsa: { type: Number, default: 0 }
  },
  title: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Index for fast user history queries
analysisSchema.index({ userId: 1, createdAt: -1 });
analysisSchema.index({ userId: 1, type: 1 });

module.exports = mongoose.model('Analysis', analysisSchema);
