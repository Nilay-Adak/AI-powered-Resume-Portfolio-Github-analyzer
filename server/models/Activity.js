/**
 * ==========================================================================
 * CODEFOLIO AI - ACTIVITY MODEL (MONGODB)
 * Stores user activity feed entries
 * ==========================================================================
 */

const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  badge: {
    type: String,
    default: ''
  },
  badgeColor: {
    type: String,
    default: 'blue'
  },
  icon: {
    type: String,
    default: 'activity'
  },
  route: {
    type: String,
    default: ''
  }
}, {
  timestamps: true
});

// Index for fast user activity queries (most recent first)
activitySchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Activity', activitySchema);
