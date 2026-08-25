/**
 * ==========================================================================
 * CODEFOLIO AI - AUTHENTICATION CONTROLLER
 * Uses MongoDB for persistent user storage + bcrypt + JWT
 * ==========================================================================
 */

const User = require('../models/User');
const Activity = require('../models/Activity');
const { generateToken } = require('../middleware/auth');
const { validateEmail, sanitizeString } = require('../utils/helpers');

// ---------------------------------------------------------------------------
// REGISTER
// ---------------------------------------------------------------------------
exports.register = async (req, res) => {
  try {
    const { name, email, password, confirmPassword, role, level } = req.body;

    // Validation
    if (!name || !name.trim()) return res.status(400).json({ error: 'Full name is required.' });
    if (!email || !email.trim()) return res.status(400).json({ error: 'Email address is required.' });
    if (!validateEmail(email.trim())) return res.status(400).json({ error: 'Please enter a valid email address.' });
    if (!password || password.length < 6) return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    if (password !== confirmPassword) return res.status(400).json({ error: 'Passwords do not match.' });

    // Check duplicate email
    const existing = await User.findOne({ email: email.trim().toLowerCase() });
    if (existing) return res.status(400).json({ error: 'An account with this email already exists.' });

    // Create user — passwordHash field will be hashed by pre-save hook
    const user = await User.create({
      name: sanitizeString(name, 100),
      email: email.trim().toLowerCase(),
      passwordHash: password,  // gets bcrypt-hashed in model pre-save hook
      role: sanitizeString(role || 'Senior Full Stack Engineer', 100),
      level: sanitizeString(level || 'Senior', 50),
      plan: 'Pro Plan'
    });

    // Log activity
    await Activity.create({
      userId: user._id,
      title: 'Account created — welcome to Codefolio AI!',
      badge: 'New Member',
      badgeColor: 'blue',
      icon: 'user',
      route: 'profile'
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      success: true,
      user: user.toSafeObject(),
      token
    });
  } catch (err) {
    console.error('Register error:', err.message);
    if (err.code === 11000) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }
    return res.status(500).json({ error: 'Server registration error. Please try again.' });
  }
};

// ---------------------------------------------------------------------------
// LOGIN
// ---------------------------------------------------------------------------
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !email.trim()) return res.status(400).json({ error: 'Please enter your email address.' });
    if (!password) return res.status(400).json({ error: 'Password is required.' });

    // Find user and include passwordHash for comparison
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isValid = await user.comparePassword(password);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id);

    return res.json({
      success: true,
      user: user.toSafeObject(),
      token
    });
  } catch (err) {
    console.error('Login error:', err.message);
    return res.status(500).json({ error: 'Server authentication error.' });
  }
};

// ---------------------------------------------------------------------------
// GET CURRENT USER (protected)
// ---------------------------------------------------------------------------
exports.getCurrentUser = async (req, res) => {
  try {
    // req.user is set by auth middleware
    return res.json({ success: true, user: req.user.toSafeObject() });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to get user.' });
  }
};

// ---------------------------------------------------------------------------
// UPDATE PROFILE (protected)
// ---------------------------------------------------------------------------
exports.updateProfile = async (req, res) => {
  try {
    const { name, role, level, photoUrl } = req.body;
    const user = req.user;

    if (name) {
      user.name = sanitizeString(name, 100);
      user.avatarText = name.trim().split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    }
    if (role) user.role = sanitizeString(role, 100);
    if (level) user.level = sanitizeString(level, 50);
    if (photoUrl !== undefined) user.photoUrl = photoUrl;

    await user.save({ validateBeforeSave: false });

    // Log activity
    await Activity.create({
      userId: user._id,
      title: 'Profile updated',
      badge: 'Updated',
      badgeColor: 'purple',
      icon: 'user',
      route: 'profile'
    });

    return res.json({ success: true, user: user.toSafeObject() });
  } catch (err) {
    console.error('Update profile error:', err.message);
    return res.status(500).json({ error: 'Failed to update profile.' });
  }
};

// ---------------------------------------------------------------------------
// RESET PASSWORD (sends mock email)
// ---------------------------------------------------------------------------
exports.resetPassword = async (req, res) => {
  const { email } = req.body;
  if (!email || !email.trim()) return res.status(400).json({ error: 'Email address is required.' });
  if (!validateEmail(email.trim())) return res.status(400).json({ error: 'Please enter a valid email address.' });

  // In production: send real email. Here we confirm without revealing if email exists.
  return res.json({
    success: true,
    message: `If an account exists for ${email}, password reset instructions have been sent.`
  });
};

// ---------------------------------------------------------------------------
// GOOGLE LOGIN (OAuth simulation)
// ---------------------------------------------------------------------------
exports.googleLogin = async (req, res) => {
  try {
    const { email, name } = req.body || {};
    if (!email || !name) return res.status(400).json({ error: 'Google login requires name and email.' });

    let user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user) {
      // Create new Google user (no password)
      user = await User.create({
        name: sanitizeString(name, 100),
        email: email.trim().toLowerCase(),
        passwordHash: 'google_oauth_' + Date.now(), // placeholder, won't be used for login
        role: 'Full Stack Engineer',
        level: 'Senior',
        plan: 'Pro Plan'
      });
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const token = generateToken(user._id);
    return res.json({ success: true, user: user.toSafeObject(), token });
  } catch (err) {
    console.error('Google login error:', err.message);
    return res.status(500).json({ error: 'Google login failed.' });
  }
};
