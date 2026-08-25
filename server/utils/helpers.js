/**
 * ==========================================================================
 * CODEFOLIO AI - UTILITY HELPERS
 * ==========================================================================
 */

/**
 * Sanitize a string: trim and remove dangerous characters
 */
exports.sanitizeString = (str, maxLength = 500) => {
  if (!str || typeof str !== 'string') return '';
  return str.trim().replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '').substring(0, maxLength);
};

/**
 * Validate email format
 */
exports.validateEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

/**
 * Standard success response
 */
exports.successResponse = (res, data, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

/**
 * Standard error response
 */
exports.errorResponse = (res, message, statusCode = 400) => {
  return res.status(statusCode).json({
    success: false,
    error: message
  });
};

/**
 * Async handler wrapper to avoid try/catch in every controller
 */
exports.asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Generate avatar text from name
 */
exports.getAvatarText = (name) => {
  if (!name) return 'U';
  return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
};
