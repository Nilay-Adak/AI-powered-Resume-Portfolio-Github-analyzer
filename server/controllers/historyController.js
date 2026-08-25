/**
 * ==========================================================================
 * CODEFOLIO AI - HISTORY CONTROLLER
 * Fetches and manages historical analyses stored in MongoDB Atlas
 * ==========================================================================
 */

const Analysis = require('../models/Analysis');

// ---------------------------------------------------------------------------
// GET ALL USER ANALYSES / AUDIT HISTORY (PAGINATED & FILTERABLE)
// ---------------------------------------------------------------------------
exports.getHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const { type, limit = 20, page = 1 } = req.query;

    const query = { userId };
    if (type && ['resume', 'github', 'portfolio', 'coding'].includes(type)) {
      query.type = type;
    }

    const skip = (Math.max(1, parseInt(page)) - 1) * parseInt(limit);

    const [items, totalCount] = await Promise.all([
      Analysis.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Analysis.countDocuments(query)
    ]);

    return res.json({
      success: true,
      data: items,
      pagination: {
        total: totalCount,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(totalCount / parseInt(limit))
      }
    });
  } catch (err) {
    console.error('Error fetching history:', err);
    return res.status(500).json({ error: 'Failed to retrieve analysis history.' });
  }
};

// ---------------------------------------------------------------------------
// GET SINGLE ANALYSIS BY ID
// ---------------------------------------------------------------------------
exports.getHistoryById = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;

    const analysis = await Analysis.findOne({ _id: id, userId });
    if (!analysis) {
      return res.status(404).json({ error: 'Analysis record not found.' });
    }

    return res.json({ success: true, data: analysis });
  } catch (err) {
    console.error('Error getting history by id:', err);
    return res.status(500).json({ error: 'Failed to retrieve analysis details.' });
  }
};

// ---------------------------------------------------------------------------
// DELETE ANALYSIS RECORD
// ---------------------------------------------------------------------------
exports.deleteHistoryById = async (req, res) => {
  try {
    const userId = req.user._id;
    const { id } = req.params;

    const deleted = await Analysis.findOneAndDelete({ _id: id, userId });
    if (!deleted) {
      return res.status(404).json({ error: 'Analysis record not found or already deleted.' });
    }

    return res.json({ success: true, message: 'Analysis record removed successfully.' });
  } catch (err) {
    console.error('Error deleting analysis:', err);
    return res.status(500).json({ error: 'Failed to delete analysis record.' });
  }
};
