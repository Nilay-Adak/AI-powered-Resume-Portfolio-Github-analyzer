/**
 * ==========================================================================
 * CODEFOLIO AI - CAREER, MOCK INTERVIEW & REPORTS CONTROLLER
 * Uses Groq AI for customized roadmaps and interview coaching + MongoDB
 * ==========================================================================
 */

const Activity = require('../models/Activity');
const Analysis = require('../models/Analysis');
const groqService = require('../services/groqService');

// ---------------------------------------------------------------------------
// GET CAREER ROADMAP (AI GENERATED + SAVED)
// ---------------------------------------------------------------------------
exports.getRoadmap = async (req, res) => {
  try {
    const userId = req.user._id;
    const userProfile = {
      name: req.user.name,
      role: req.user.role,
      level: req.user.level
    };

    // Get latest resume analysis for context
    const latestResume = await Analysis.findOne({ userId, type: 'resume' }).sort({ createdAt: -1 });
    const currentAnalysis = {
      skills: latestResume?.aiResult?.matchedKeywords || [],
      atsScore: latestResume?.scores?.atsScore || 0
    };

    // Generate personalized AI roadmap using Groq
    const roadmap = await groqService.generateCareerRoadmap(userProfile, currentAnalysis);

    return res.json({ success: true, data: roadmap });
  } catch (err) {
    console.error('Error generating career roadmap:', err);
    return res.status(500).json({ error: 'Failed to generate career roadmap.' });
  }
};

// ---------------------------------------------------------------------------
// EVALUATE MOCK INTERVIEW (GROQ AI POWERED)
// ---------------------------------------------------------------------------
exports.evaluateMockInterview = async (req, res) => {
  try {
    const userId = req.user._id;
    const { question, answerText, type = 'System Design', difficulty = 'Senior' } = req.body;

    if (!answerText || !answerText.trim()) {
      return res.status(400).json({ error: 'Please provide an answer to evaluate.' });
    }

    const evaluation = await groqService.evaluateMockInterview(
      question || 'Explain how you design a high-throughput, fault-tolerant distributed caching layer.',
      answerText,
      type,
      difficulty
    );

    // Log user activity in MongoDB
    await Activity.create({
      userId,
      title: `AI mock interview evaluated (${type} - ${difficulty})`,
      badge: `Score: ${evaluation.overallScore}% (${evaluation.rating})`,
      badgeColor: evaluation.overallScore >= 80 ? 'green' : 'orange',
      icon: 'mic',
      route: 'mock-interview'
    });

    return res.json({ success: true, data: evaluation });
  } catch (err) {
    console.error('Error evaluating mock interview:', err);
    return res.status(500).json({ error: 'Failed to evaluate mock interview answer.' });
  }
};

// ---------------------------------------------------------------------------
// GET SAVED REPORTS DOSSIERS (FROM MONGODB ANALYSES)
// ---------------------------------------------------------------------------
exports.getReports = async (req, res) => {
  try {
    const userId = req.user._id;
    const analyses = await Analysis.find({ userId }).sort({ createdAt: -1 }).limit(20);

    const reports = analyses.map((item, index) => {
      const typeNames = {
        resume: 'ATS Resume Intelligence Dossier',
        github: 'GitHub Code Velocity & Signal Audit',
        portfolio: 'Portfolio UX/UI & Performance Review',
        coding: 'DSA & Competitive Programming Blueprint'
      };

      return {
        id: item._id.toString(),
        analysisId: item._id.toString(),
        title: item.title || typeNames[item.type] || 'Technical Career Audit',
        category: item.type ? item.type.toUpperCase() : 'GENERAL',
        generatedAt: item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently',
        scores: item.scores,
        format: 'JSON / AI Dossier'
      };
    });

    return res.json({ success: true, data: reports });
  } catch (err) {
    console.error('Error getting reports:', err);
    return res.status(500).json({ error: 'Failed to retrieve analysis reports.' });
  }
};
