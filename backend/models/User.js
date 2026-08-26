/**
 * ==========================================================================
 * CODEFOLIO AI - USER MODEL (MONGODB)
 * ==========================================================================
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email']
  },
  passwordHash: {
    type: String,
    required: true,
    select: false  // Never returned in queries by default
  },
  role: {
    type: String,
    default: 'Full Stack Engineer',
    trim: true
  },
  level: {
    type: String,
    default: 'Senior',
    trim: true
  },
  avatarText: {
    type: String,
    maxlength: 3
  },
  photoUrl: {
    type: String,
    default: null
  },
  plan: {
    type: String,
    default: 'Pro Plan'
  },
  lastLogin: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
});

// Auto-generate avatar text and hash password before saving
userSchema.pre('save', async function () {

  // Generate avatar text
  if (this.isModified('name') || !this.avatarText) {
    this.avatarText = this.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  }

  // Hash password only if it was changed
  if (this.isModified('passwordHash')) {
    this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  }

});
// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// Return safe user object (no password)
userSchema.methods.toSafeObject = function () {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
    level: this.level,
    avatarText: this.avatarText,
    photoUrl: this.photoUrl,
    plan: this.plan,
    joined: this.createdAt
      ? this.createdAt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
      : 'Unknown',
    lastLogin: this.lastLogin
  };
};

module.exports = mongoose.model('User', userSchema);
