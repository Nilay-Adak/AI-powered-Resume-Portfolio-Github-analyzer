/**
 * ==========================================================================
 * CODEFOLIO AI - CHAT CONTROLLER
 * Handles AI Chat messages via Groq AI & stores conversation in MongoDB
 * ==========================================================================
 */

const ChatMessage = require('../models/ChatMessage');
const Activity = require('../models/Activity');
const groqService = require('../services/groqService');
const { sanitizeString } = require('../utils/helpers');

// ---------------------------------------------------------------------------
// SEND MESSAGE TO GROQ AI & SAVE CONVERSATION
// ---------------------------------------------------------------------------
exports.sendMessage = async (req, res) => {
  try {
    const userId = req.user._id;
    const { message, sessionId = 'default_session' } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message content is required.' });
    }

    const cleanMessage = sanitizeString(message, 3000);

    // 1. Save user message to MongoDB
    await ChatMessage.create({
      userId,
      sessionId,
      role: 'user',
      content: cleanMessage
    });

    // 2. Fetch past conversation history from MongoDB for session context
    const historyDocs = await ChatMessage.find({ userId, sessionId })
      .sort({ createdAt: 1 })
      .limit(15);

    const messageHistory = historyDocs.map(doc => ({
      role: doc.role,
      content: doc.content
    }));

    // 3. User profile metadata for tailored AI context
    const userProfile = {
      name: req.user.name,
      role: req.user.role,
      level: req.user.level
    };

    // 4. Call Groq AI through backend service
    const aiResponseText = await groqService.chatWithAI(messageHistory, userProfile);

    // 5. Save assistant response to MongoDB
    const assistantMsg = await ChatMessage.create({
      userId,
      sessionId,
      role: 'assistant',
      content: aiResponseText,
      meta: { model: 'llama-3.3-70b-versatile' }
    });

    // 6. Log activity if this is a new conversation trigger
    if (historyDocs.length <= 2) {
      await Activity.create({
        userId,
        title: 'Consulted Codefolio AI Assistant',
        badge: 'AI Chat',
        badgeColor: 'blue',
        icon: 'message-square',
        route: 'ai-chat'
      });
    }

    return res.json({
      success: true,
      data: {
        id: assistantMsg._id,
        role: 'assistant',
        content: aiResponseText,
        sessionId,
        createdAt: assistantMsg.createdAt
      }
    });
  } catch (err) {
    console.error('Chat error:', err);
    return res.status(500).json({ error: err.message || 'AI Assistant could not process message.' });
  }
};

// ---------------------------------------------------------------------------
// GET CHAT HISTORY FOR A USER / SESSION
// ---------------------------------------------------------------------------
exports.getChatHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const { sessionId = 'default_session' } = req.query;

    const messages = await ChatMessage.find({ userId, sessionId })
      .sort({ createdAt: 1 })
      .limit(50);

    return res.json({
      success: true,
      data: messages.map(m => ({
        id: m._id,
        role: m.role,
        content: m.content,
        createdAt: m.createdAt
      }))
    });
  } catch (err) {
    console.error('Error fetching chat history:', err);
    return res.status(500).json({ error: 'Failed to retrieve chat history.' });
  }
};

// ---------------------------------------------------------------------------
// CLEAR CHAT HISTORY
// ---------------------------------------------------------------------------
exports.clearChatHistory = async (req, res) => {
  try {
    const userId = req.user._id;
    const { sessionId } = req.params;

    const query = { userId };
    if (sessionId && sessionId !== 'all') {
      query.sessionId = sessionId;
    }

    await ChatMessage.deleteMany(query);

    return res.json({ success: true, message: 'Chat history cleared successfully.' });
  } catch (err) {
    console.error('Error clearing chat history:', err);
    return res.status(500).json({ error: 'Failed to clear chat history.' });
  }
};
