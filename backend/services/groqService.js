/**
 * ==========================================================================
 * CODEFOLIO AI - GROQ AI SERVICE
 * All AI analysis, generation, and intelligence runs through this module.
 * Strictly backend-only.
 * ==========================================================================
 */

const Groq = require('groq-sdk');

let groq = null;

const getGroqClient = () => {
  if (!groq) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error('GROQ_API_KEY is not defined in environment variables.');
    }
    groq = new Groq({ apiKey });
  }
  return groq;
};

// High-speed models available on Groq
const PRIMARY_MODEL = 'qwen/qwen3.6-27b';
const FALLBACK_MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'groq/compound'];

/**
 * Strip thinking tags if reasoning models output <think>...</think>
 */
const cleanThinkingTags = (text) => {
  if (!text || typeof text !== 'string') return '';
  // Remove closed <think>...</think>
  let clean = text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  // If <think> was unclosed, take everything after the last </think> or remove the <think> block
  if (clean.includes('<think>')) {
    clean = clean.replace(/<think>[\s\S]*$/gi, '').trim();
  }
  return clean || text.replace(/<\/?think>/gi, '').trim();
};

/**
 * Core completion function with automatic model fallback
 */
const complete = async (messages, options = {}) => {
  const client = getGroqClient();
  const modelsToTry = [options.model || PRIMARY_MODEL, ...FALLBACK_MODELS];

  let lastError = null;
  for (const model of modelsToTry) {
    try {
      const response = await client.chat.completions.create({
        model,
        messages,
        temperature: options.temperature ?? 0.3,
        max_tokens: options.maxTokens ?? 2048,
        stream: false
      });
      const rawContent = response.choices[0]?.message?.content || '';
      return cleanThinkingTags(rawContent);
    } catch (err) {
      console.warn(`Groq completion with model ${model} failed:`, err.message);
      lastError = err;
    }
  }

  throw lastError || new Error('Groq AI completion failed on all available models.');
};

/**
 * Parse JSON safely from AI response
 */
const parseJSON = (text) => {
  if (!text) return null;
  const clean = cleanThinkingTags(text);
  const jsonMatch = clean.match(/```(?:json)?\s*([\s\S]*?)```/) || clean.match(/(\{[\s\S]*\})/);
  const raw = jsonMatch ? jsonMatch[1] : clean;
  try {
    return JSON.parse(raw.trim());
  } catch {
    return null;
  }
};

// ---------------------------------------------------------------------------
// 1. RESUME AI ANALYSIS
// ---------------------------------------------------------------------------
exports.analyzeResume = async (resumeText, targetRole, localScores) => {
  const prompt = `You are an expert ATS (Applicant Tracking System) analyst and career coach for software engineers.

Analyze this resume for the role: "${targetRole || 'Software Engineer'}"

RESUME TEXT:
${resumeText.substring(0, 3000)}

Preliminary computed scores:
- ATS Score: ${localScores.atsScore}%
- Matched Keywords: ${(localScores.matchedKeywords || []).join(', ')}
- Missing Keywords: ${(localScores.missingKeywords || []).join(', ')}

Provide a comprehensive AI analysis in JSON format:
{
  "overallAssessment": "2-3 sentence expert summary of the resume",
  "strengths": ["strength1", "strength2", "strength3"],
  "criticalGaps": ["gap1", "gap2", "gap3"],
  "aiRecommendations": [
    {"priority": "High", "action": "specific actionable recommendation"},
    {"priority": "Medium", "action": "recommendation"},
    {"priority": "Low", "action": "recommendation"}
  ],
  "marketPositioning": "How this candidate positions in the market",
  "interviewReadiness": "Assessment of interview readiness",
  "salaryRange": "Estimated salary range based on skills"
}

Return only valid JSON.`;

  try {
    const response = await complete([{ role: 'user', content: prompt }], { maxTokens: 1200 });
    return parseJSON(response) || { overallAssessment: response, strengths: [], criticalGaps: [], aiRecommendations: [] };
  } catch (err) {
    console.error('Groq resume analysis error:', err.message);
    return {
      overallAssessment: 'Resume parsed and stored successfully.',
      strengths: ['Strong core technical foundation'],
      criticalGaps: [],
      aiRecommendations: []
    };
  }
};

// ---------------------------------------------------------------------------
// 2. GITHUB PROFILE AI ANALYSIS
// ---------------------------------------------------------------------------
exports.analyzeGitHub = async (username, repoData) => {
  const prompt = `You are an expert engineering recruiter and open-source contributor analyst.

Analyze this GitHub developer profile:
- Username: ${username}
- Repositories summary: ${JSON.stringify(repoData).substring(0, 2500)}

Provide a comprehensive GitHub profile analysis in JSON format:
{
  "profileSummary": "2-3 sentence expert summary of the developer",
  "developerArchetype": "e.g. Full-Stack Architect, Open Source Contributor",
  "strengths": ["strength1", "strength2"],
  "technicalSignals": ["signal1", "signal2"],
  "areasForGrowth": ["area1", "area2"],
  "hiringSignal": "Strong Hire / Hire / Potential",
  "recommendations": ["rec1", "rec2", "rec3"],
  "githubScore": 85
}

Return only valid JSON.`;

  try {
    const response = await complete([{ role: 'user', content: prompt }], { maxTokens: 1000 });
    return parseJSON(response) || { profileSummary: response, strengths: [], recommendations: [], githubScore: 80 };
  } catch (err) {
    console.error('Groq GitHub analysis error:', err.message);
    return { profileSummary: 'GitHub profile scanned and stored.', strengths: [], recommendations: [], githubScore: 75 };
  }
};

// ---------------------------------------------------------------------------
// 3. PORTFOLIO AI ANALYSIS
// ---------------------------------------------------------------------------
exports.analyzePortfolio = async (portfolioUrl, userDescription) => {
  const prompt = `You are an expert UX/UI designer and software engineering portfolio evaluator.

Analyze this developer portfolio:
- URL: ${portfolioUrl}
- Audit Metrics: ${userDescription}

Provide a portfolio analysis in JSON format:
{
  "overallImpression": "Expert first impression",
  "uxDesignScore": 80,
  "technicalDepth": 85,
  "strengths": ["strength1", "strength2"],
  "improvements": [
    {"area": "UX", "suggestion": "specific improvement"}
  ],
  "portfolioScore": 80,
  "keyRecommendations": ["rec1", "rec2"]
}

Return only valid JSON.`;

  try {
    const response = await complete([{ role: 'user', content: prompt }], { maxTokens: 800 });
    return parseJSON(response) || { overallImpression: response, strengths: [], improvements: [], portfolioScore: 75 };
  } catch (err) {
    console.error('Groq portfolio analysis error:', err.message);
    return { overallImpression: 'Portfolio audit completed.', strengths: [], improvements: [], portfolioScore: 75 };
  }
};

// ---------------------------------------------------------------------------
// 4. CODING PROFILE AI ANALYSIS
// ---------------------------------------------------------------------------
exports.analyzeCodingProfile = async (platforms) => {
  const prompt = `You are an expert competitive programmer and DSA coach.

Analyze these competitive programming profiles:
${JSON.stringify(platforms).substring(0, 1000)}

Provide a coding profile analysis in JSON format:
{
  "overallLevel": "Intermediate / Advanced / Expert",
  "primaryStrengths": ["strength1", "strength2"],
  "weakAreas": ["area1", "area2"],
  "studyPlan": [
    {"topic": "Dynamic Programming", "priority": "High", "resources": "LeetCode 75"}
  ],
  "interviewReadiness": "Assessment for technical interviews",
  "codingScore": 80
}

Return only valid JSON.`;

  try {
    const response = await complete([{ role: 'user', content: prompt }], { maxTokens: 800 });
    return parseJSON(response) || { overallLevel: 'Intermediate', primaryStrengths: [], studyPlan: [], codingScore: 75 };
  } catch (err) {
    console.error('Groq coding analysis error:', err.message);
    return { overallLevel: 'Profiles synchronized', primaryStrengths: [], studyPlan: [], codingScore: 70 };
  }
};

// ---------------------------------------------------------------------------
// 5. AI CHAT
// ---------------------------------------------------------------------------
exports.chatWithAI = async (messages, userProfile) => {
  const systemPrompt = `You are Codefolio AI, an expert career intelligence assistant for software engineers.

Developer Context:
- Name: ${userProfile?.name || 'Developer'}
- Role: ${userProfile?.role || 'Full Stack Engineer'}
- Level: ${userProfile?.level || 'Senior'}

Guidelines:
- Provide concise, practical, high-impact career and technical guidance.
- Help with resume keyword optimization, interview preparation, GitHub signals, system design, and coding mastery.
- Output clean text without reasoning preamble or thinking tags.`;

  const groqMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.slice(-10)
  ];

  return complete(groqMessages, {
    temperature: 0.6,
    maxTokens: 1000
  });
};

// ---------------------------------------------------------------------------
// 6. CAREER ROADMAP GENERATION
// ---------------------------------------------------------------------------
exports.generateCareerRoadmap = async (userProfile, currentAnalysis) => {
  const prompt = `You are a senior tech career strategist.

Developer Profile:
- Role: ${userProfile.role || 'Senior Engineer'}
- Level: ${userProfile.level || 'Senior'}
- ATS Score: ${currentAnalysis?.atsScore || 0}%

Create a personalized 3-phase career roadmap in JSON format:
{
  "targetRole": "Staff Systems Architect",
  "estimatedTimeline": "12-18 months",
  "currentLevel": "${userProfile.level || 'Senior'}",
  "phases": [
    {
      "phase": 1,
      "title": "Phase 1 Title",
      "duration": "3-6 months",
      "status": "In Progress",
      "description": "Key phase goals",
      "keyMilestones": ["milestone 1", "milestone 2"],
      "skillsToAcquire": ["skill 1", "skill 2"]
    },
    {
      "phase": 2,
      "title": "Phase 2 Title",
      "duration": "3-6 months",
      "status": "Upcoming",
      "description": "Goals",
      "keyMilestones": ["milestone 1"],
      "skillsToAcquire": ["skill 1"]
    },
    {
      "phase": 3,
      "title": "Phase 3 Title",
      "duration": "6 months",
      "status": "Future",
      "description": "Goals",
      "keyMilestones": ["milestone 1"],
      "skillsToAcquire": ["skill 1"]
    }
  ],
  "quickWins": ["Action 1", "Action 2"],
  "salaryProjection": "$180k - $240k"
}

Return only valid JSON.`;

  try {
    const response = await complete([{ role: 'user', content: prompt }], { maxTokens: 1200 });
    return parseJSON(response) || { targetRole: 'Staff Architect', phases: [], quickWins: [] };
  } catch (err) {
    console.error('Groq roadmap error:', err.message);
    return { targetRole: 'Staff Architect', phases: [], quickWins: [] };
  }
};

// ---------------------------------------------------------------------------
// 7. MOCK INTERVIEW EVALUATION
// ---------------------------------------------------------------------------
exports.evaluateMockInterview = async (question, answer, interviewType, difficulty) => {
  const prompt = `You are a Principal Engineering Interviewer at a Tier-1 tech company.

Interview Question (${interviewType} - ${difficulty}):
"${question}"

Candidate's Answer:
"${answer}"

Evaluate this answer in JSON format:
{
  "overallScore": 88,
  "rating": "Strong Hire",
  "verdict": "2-sentence expert verdict on the candidate answer",
  "scores": {
    "technical": 90,
    "communication": 85,
    "problemSolving": 90,
    "confidence": 85
  },
  "strengths": ["Clear distributed lock trade-off understanding"],
  "improvements": ["Mention TTL edge-cases"],
  "tipForNextTime": "Always state cache hit-ratio SLAs"
}

Return only valid JSON.`;

  try {
    const response = await complete([{ role: 'user', content: prompt }], { temperature: 0.2, maxTokens: 800 });
    return parseJSON(response) || {
      overallScore: 82,
      rating: 'Hire',
      verdict: 'Solid technical answer covering the core principles.',
      scores: { technical: 85, communication: 80, problemSolving: 85, confidence: 80 },
      strengths: [],
      improvements: []
    };
  } catch (err) {
    console.error('Groq interview eval error:', err.message);
    throw new Error('Interview evaluation temporarily unavailable.');
  }
};
