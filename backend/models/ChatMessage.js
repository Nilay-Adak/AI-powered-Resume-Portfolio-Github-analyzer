/**
 * ==========================================================================
 * CODEFOLIO AI - CHAT MESSAGE MODEL (MONGODB)
 * Stores AI chat conversation history per user
 * ==========================================================================
 */

const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  sessionId: {
    type: String,
    required: true,
    index: true
  },
  role: {
    type: String,
    required: true,
    enum: ['user', 'assistant', 'system']
  },
  content: {
    type: String,
    required: true,
    maxlength: [10000, 'Message content too long']
  },
  // Optional metadata (model used, tokens, etc.)
  meta: {
    model: { type: String, default: '' },
    tokens: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

// Index for conversation history queries
chatMessageSchema.index({ userId: 1, sessionId: 1, createdAt: 1 });

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
