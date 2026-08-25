/**
 * ==========================================================================
 * CODEFOLIO AI - DYNAMIC ANALYSIS ENGINE
 * Local parsing (fast) + Groq AI (deep insights) + MongoDB (persistent storage)
 * ==========================================================================
 */

const Analysis = require('../models/Analysis');
const Activity = require('../models/Activity');
const groqService = require('../services/groqService');

// ---------------------------------------------------------------------------
// SKILL DICTIONARIES & DOMAIN TAXONOMIES
// ---------------------------------------------------------------------------
const SKILL_TAXONOMY = {
  frontend: [
    'react', 'react.js', 'vue', 'vue.js', 'angular', 'svelte', 'next.js', 'nuxt',
    'typescript', 'javascript', 'es6', 'html5', 'html', 'css3', 'css', 'tailwind',
    'tailwindcss', 'sass', 'scss', 'redux', 'zustand', 'mobx', 'webpack', 'vite',
    'responsive design', 'web vitals', 'accessibility', 'a11y', 'jest', 'cypress',
    'storybook', 'pwa', 'graphql client', 'bootstrap', 'material ui', 'chakra ui'
  ],
  backend: [
    'node.js', 'nodejs', 'express', 'express.js', 'nestjs', 'python', 'django',
    'fastapi', 'flask', 'java', 'spring', 'spring boot', 'go', 'golang', 'rust',
    'c#', '.net', 'c++', 'postgresql', 'postgres', 'mysql', 'mongodb', 'redis',
    'graphql', 'rest api', 'restful', 'microservices', 'grpc', 'kafka', 'rabbitmq',
    'prisma', 'typeorm', 'sqlalchemy', 'hibernate', 'elasticsearch', 'sqlite'
  ],
  cloud_devops: [
    'docker', 'kubernetes', 'k8s', 'terraform', 'ansible', 'helm', 'aws', 'amazon web services',
    'gcp', 'google cloud', 'azure', 'ci/cd', 'github actions', 'gitlab ci', 'jenkins',
    'prometheus', 'grafana', 'linux', 'bash', 'shell', 'nginx', 'cloudformation',
    'serverless', 'lambda', 's3', 'ec2', 'ecs', 'eks', 'datadog', 'opentelemetry'
  ],
  data_ai: [
    'python', 'pytorch', 'tensorflow', 'scikit-learn', 'pandas', 'numpy', 'keras',
    'opencv', 'nlp', 'llm', 'langchain', 'hugging face', 'transformers', 'sql',
    'deep learning', 'machine learning', 'data pipelines', 'mlops', 'vector database',
    'spark', 'hadoop', 'airflow', 'tableau', 'power bi', 'pinecone', 'chromadb'
  ],
  mobile: [
    'react native', 'flutter', 'swift', 'swiftui', 'ios', 'kotlin', 'android',
    'dart', 'xcode', 'android studio', 'mobile ui', 'jetpack compose', 'realm'
  ],
  system_architecture: [
    'system design', 'distributed systems', 'load balancing', 'caching', 'sharding',
    'message queues', 'microservices', 'event-driven architecture', 'high availability',
    'fault tolerance', 'scalability', 'api gateway', 'cap theorem', 'acid', 'cqrs',
    'domain-driven design', 'pub/sub', 'distributed tracing'
  ],
  general_practices: [
    'git', 'github', 'gitlab', 'agile', 'scrum', 'unit testing', 'integration testing',
    'e2e testing', 'code review', 'jira', 'performance optimization', 'clean code',
    'design patterns', 'solid principles', 'tdd', 'security', 'oauth', 'jwt'
  ]
};

const ROLE_BENCHMARKS = {
  'frontend': ['React', 'TypeScript', 'JavaScript', 'HTML5', 'CSS3', 'Next.js', 'Tailwind', 'Redux', 'Vite', 'Responsive Design', 'Web Vitals', 'Jest', 'REST APIs', 'Git'],
  'backend': ['Node.js', 'Python', 'Java', 'Go', 'Express', 'PostgreSQL', 'MongoDB', 'Redis', 'REST APIs', 'GraphQL', 'Microservices', 'Docker', 'AWS', 'System Design', 'Git'],
  'full stack': ['React', 'TypeScript', 'Node.js', 'Express', 'PostgreSQL', 'MongoDB', 'Redis', 'REST APIs', 'GraphQL', 'Docker', 'AWS', 'CI/CD', 'Git', 'System Design', 'Tailwind'],
  'devops': ['Docker', 'Kubernetes', 'Terraform', 'AWS', 'CI/CD', 'GitHub Actions', 'Linux', 'Bash', 'Prometheus', 'Grafana', 'Ansible', 'Nginx', 'Microservices', 'Git'],
  'ai': ['Python', 'PyTorch', 'TensorFlow', 'Scikit-learn', 'Pandas', 'NumPy', 'SQL', 'NLP', 'LLMs', 'LangChain', 'Transformers', 'Deep Learning', 'Data Pipelines', 'Git'],
  'data': ['Python', 'SQL', 'PostgreSQL', 'Spark', 'Airflow', 'Pandas', 'NumPy', 'Data Pipelines', 'AWS', 'Data Modeling', 'ETL', 'Docker', 'Git'],
  'mobile': ['React Native', 'Flutter', 'Swift', 'Kotlin', 'iOS', 'Android', 'Mobile UI', 'REST APIs', 'TypeScript', 'State Management', 'Git'],
  'default': ['TypeScript', 'JavaScript', 'Python', 'React', 'Node.js', 'SQL', 'Docker', 'REST APIs', 'Git', 'Data Structures', 'Algorithms', 'System Design', 'CI/CD']
};

const ACTION_VERBS = [
  'architected', 'engineered', 'spearheaded', 'developed', 'built', 'designed',
  'optimized', 'reduced', 'increased', 'improved', 'implemented', 'orchestrated',
  'automated', 'migrated', 'refactored', 'scaled', 'led', 'mentored', 'delivered',
  'launched', 'established', 'integrated', 'streamlined', 'resolved', 'boosted'
];

const LANGUAGE_COLORS = {
  'TypeScript': '#3178c6', 'JavaScript': '#f1e05a', 'Python': '#3572a5',
  'Go': '#00add8', 'Rust': '#dea584', 'Java': '#b07219', 'C++': '#f34b7d',
  'C': '#555555', 'C#': '#178600', 'HTML': '#e34c26', 'CSS': '#563d7c',
  'Ruby': '#701516', 'PHP': '#4f5d95', 'Swift': '#f05138', 'Kotlin': '#a97bff',
  'Dart': '#00b4ab', 'Shell': '#89e051', 'Vue': '#41b883', 'Other': '#64748b'
};

// ---------------------------------------------------------------------------
// Helper: Save analysis to MongoDB
// ---------------------------------------------------------------------------
const saveAnalysis = async (userId, type, inputData, localResult, aiResult, scores, skillsRadar, title) => {
  try {
    const doc = await Analysis.create({
      userId,
      type,
      inputData,
      aiResult: { ...localResult, ai: aiResult },
      scores,
      skillsRadar,
      title
    });
    return doc;
  } catch (err) {
    console.error('Failed to save analysis to MongoDB:', err.message);
    return null;
  }
};

// ---------------------------------------------------------------------------
// Helper: Log user activity
// ---------------------------------------------------------------------------
const logActivity = async (userId, activityData) => {
  try {
    await Activity.create({ userId, ...activityData });
  } catch (err) {
    console.error('Failed to log activity:', err.message);
  }
};

// ---------------------------------------------------------------------------
// Helper: Get aggregate career readiness from MongoDB
// ---------------------------------------------------------------------------
const getCareerReadiness = async (userId) => {
  try {
    const [resumeDoc, githubDoc, codingDoc] = await Promise.all([
      Analysis.findOne({ userId, type: 'resume' }).sort({ createdAt: -1 }),
      Analysis.findOne({ userId, type: 'github' }).sort({ createdAt: -1 }),
      Analysis.findOne({ userId, type: 'coding' }).sort({ createdAt: -1 })
    ]);

    const scores = [
      resumeDoc?.scores?.atsScore,
      githubDoc?.scores?.githubScore,
      codingDoc?.scores?.codingScore
    ].filter(s => s && s > 0);

    return scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  } catch {
    return 0;
  }
};

// ---------------------------------------------------------------------------
// 1. GET CURRENT USER ANALYSIS STATE (from MongoDB)
// ---------------------------------------------------------------------------
exports.getUserAnalysisState = async (req, res) => {
  try {
    const userId = req.user._id;

    // Get latest analyses from MongoDB
    const [resumeDoc, githubDoc, portfolioDoc, codingDoc, recentActivities] = await Promise.all([
      Analysis.findOne({ userId, type: 'resume' }).sort({ createdAt: -1 }),
      Analysis.findOne({ userId, type: 'github' }).sort({ createdAt: -1 }),
      Analysis.findOne({ userId, type: 'portfolio' }).sort({ createdAt: -1 }),
      Analysis.findOne({ userId, type: 'coding' }).sort({ createdAt: -1 }),
      Activity.find({ userId }).sort({ createdAt: -1 }).limit(15)
    ]);

    const hasAnalyzed = !!(resumeDoc || githubDoc || portfolioDoc || codingDoc);

    // Build merged skills radar from all analyses
    const skillsRadar = {
      frontend: 0, backend: 0, database: 0, cloud: 0,
      devops: 0, systemDesign: 0, testing: 0, dsa: 0
    };

    [resumeDoc, githubDoc, portfolioDoc, codingDoc].forEach(doc => {
      if (doc?.skillsRadar) {
        Object.keys(skillsRadar).forEach(key => {
          skillsRadar[key] = Math.max(skillsRadar[key], doc.skillsRadar[key] || 0);
        });
      }
    });

    const careerReadiness = await getCareerReadiness(userId);

    const state = {
      hasAnalyzed,
      resume: resumeDoc?.aiResult || null,
      github: githubDoc?.aiResult || null,
      portfolio: portfolioDoc?.aiResult || null,
      coding: codingDoc?.aiResult || null,
      metrics: {
        atsScore: resumeDoc?.scores?.atsScore || 0,
        githubScore: githubDoc?.scores?.githubScore || 0,
        codingScore: codingDoc?.scores?.codingScore || 0,
        portfolioScore: portfolioDoc?.scores?.portfolioScore || 0,
        careerReadiness
      },
      skillsRadar,
      recentActivities: recentActivities.map(a => ({
        id: a._id.toString(),
        title: a.title,
        badge: a.badge,
        badgeColor: a.badgeColor,
        icon: a.icon,
        route: a.route,
        timestamp: a.createdAt
      }))
    };

    return res.json({ success: true, data: state });
  } catch (err) {
    console.error('Error getting analysis state:', err);
    return res.status(500).json({ error: 'Failed to retrieve analysis state.' });
  }
};

// ---------------------------------------------------------------------------
// 2. ANALYZE RESUME
// ---------------------------------------------------------------------------
exports.analyzeResume = async (req, res) => {
  try {
    const userId = req.user._id;
    const { fileName, targetRole, textContent } = req.body || {};

    const rawText = (textContent || fileName || '').trim();
    const cleanLowerText = rawText.toLowerCase();
    const roleKey = (targetRole || '').toLowerCase();

    // Determine benchmark role
    let benchmarkRole = 'default';
    if (roleKey.includes('front')) benchmarkRole = 'frontend';
    else if (roleKey.includes('back')) benchmarkRole = 'backend';
    else if (roleKey.includes('full') || roleKey.includes('stack')) benchmarkRole = 'full stack';
    else if (roleKey.includes('devops') || roleKey.includes('cloud') || roleKey.includes('sre')) benchmarkRole = 'devops';
    else if (roleKey.includes('ai') || roleKey.includes('ml')) benchmarkRole = 'ai';
    else if (roleKey.includes('data')) benchmarkRole = 'data';
    else if (roleKey.includes('mobile') || roleKey.includes('ios') || roleKey.includes('android')) benchmarkRole = 'mobile';

    const targetKeywords = ROLE_BENCHMARKS[benchmarkRole] || ROLE_BENCHMARKS['default'];

    // Skill detection
    const detectedSkillsSet = new Set();
    Object.values(SKILL_TAXONOMY).forEach(skillList => {
      skillList.forEach(skill => {
        const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
        if (regex.test(cleanLowerText)) {
          const formatted = skill.length <= 4 && !skill.includes('.') ? skill.toUpperCase() : skill.charAt(0).toUpperCase() + skill.slice(1);
          detectedSkillsSet.add(formatted);
        }
      });
    });

    let detectedSkills = Array.from(detectedSkillsSet);
    if (detectedSkills.length === 0) {
      targetKeywords.slice(0, 4).forEach(k => detectedSkillsSet.add(k));
      detectedSkills = Array.from(detectedSkillsSet);
    }

    // Keyword matching
    const matchedKeywords = [];
    const missingKeywords = [];
    targetKeywords.forEach(reqSkill => {
      const isPresent = detectedSkills.some(ds => ds.toLowerCase() === reqSkill.toLowerCase());
      if (isPresent) matchedKeywords.push(reqSkill);
      else missingKeywords.push(reqSkill);
    });

    // Action verbs & metrics
    let actionVerbsFound = 0;
    ACTION_VERBS.forEach(verb => {
      if (new RegExp(`\\b${verb}\\b`, 'i').test(cleanLowerText)) actionVerbsFound++;
    });
    const metricMatches = rawText.match(/(\d+(\.\d+)?%|\$\d+[kKmM]?|\b\d+[xX]\b|\b\d+\s*(ms|seconds|minutes|hours|users|req\/s|rps|million|k)\b)/gi) || [];
    const metricsCount = metricMatches.length;

    // Structure detection
    const hasContact = /(@|\bphone\b|\bemail\b|\blinkedin\b|\bgithub\b|\.com\b)/i.test(cleanLowerText);
    const hasExperience = /(experience|work history|employment|career|projects)/i.test(cleanLowerText);
    const hasEducation = /(education|university|college|bachelor|master|b\.s\.|b\.tech|degree)/i.test(cleanLowerText);
    const hasSkillsSection = /(skills|technical skills|technologies|proficiencies|stack)/i.test(cleanLowerText);

    // Score calculations
    const keywordMatch = Math.min(100, Math.max(25, Math.round((matchedKeywords.length / Math.max(1, targetKeywords.length)) * 100)));
    let formattingScore = 40;
    if (hasContact) formattingScore += 15;
    if (hasExperience) formattingScore += 15;
    if (hasEducation) formattingScore += 15;
    if (hasSkillsSection) formattingScore += 15;
    formattingScore = Math.min(98, formattingScore);
    let experienceRelevance = Math.min(96, Math.max(30, 40 + (actionVerbsFound * 4) + (metricsCount * 5) + Math.min(15, detectedSkills.length * 2)));
    const atsScore = Math.min(99, Math.max(20, Math.round((keywordMatch * 0.45) + (formattingScore * 0.30) + (experienceRelevance * 0.25))));

    // Local recommendations
    const recommendations = [];
    if (metricsCount < 3) recommendations.push('Quantify your engineering wins with specific metrics (e.g. "reduced latency by 42%", "scaled system to 1.2M daily active users").');
    if (missingKeywords.length > 0) recommendations.push(`Include high-demand ${targetRole || 'target role'} keywords: ${missingKeywords.slice(0, 4).join(', ')}.`);
    if (!hasSkillsSection) recommendations.push('Add a dedicated "Technical Skills" section with grouped categories for clean ATS parsing.');
    if (actionVerbsFound < 4) recommendations.push('Start every bullet point with high-impact action verbs (e.g., "Architected", "Spearheaded", "Optimized").');
    if (recommendations.length < 3) recommendations.push('Include live project URLs and GitHub links to demonstrate verifiable code samples.');

    // Skills radar
    const hasSkill = (arr) => arr.some(s => cleanLowerText.includes(s));
    const skillsRadar = {
      frontend: hasSkill(SKILL_TAXONOMY.frontend) ? Math.min(95, 60 + keywordMatch * 0.35) : 0,
      backend: hasSkill(SKILL_TAXONOMY.backend) ? Math.min(95, 60 + keywordMatch * 0.35) : 0,
      database: hasSkill(['mongodb', 'postgresql', 'mysql', 'redis', 'sql']) ? 72 : 0,
      cloud: hasSkill(SKILL_TAXONOMY.cloud_devops) ? 75 : 0,
      devops: hasSkill(['docker', 'kubernetes', 'ci/cd', 'github actions']) ? 70 : 0,
      systemDesign: hasSkill(SKILL_TAXONOMY.system_architecture) ? 80 : 0,
      testing: hasSkill(SKILL_TAXONOMY.general_practices) ? 74 : 0,
      dsa: 0
    };

    const localResult = {
      fileName: fileName || 'Resume_Document.pdf',
      targetRole: targetRole || 'Software Engineer',
      atsScore, keywordMatch, formattingScore, experienceRelevance,
      matchedKeywords: matchedKeywords.length > 0 ? matchedKeywords : detectedSkills.slice(0, 8),
      missingKeywords: missingKeywords.length > 0 ? missingKeywords : targetKeywords.slice(4, 8),
      recommendations, detectedSkillsCount: detectedSkills.length,
      analyzedAt: new Date().toISOString()
    };

    // Call Groq AI for deep insights (non-blocking enrichment)
    let aiInsights = null;
    try {
      aiInsights = await groqService.analyzeResume(rawText, targetRole, { atsScore, matchedKeywords, missingKeywords });
    } catch (aiErr) {
      console.warn('Groq resume enrichment skipped:', aiErr.message);
    }

    const scores = { atsScore, githubScore: 0, codingScore: 0, portfolioScore: 0, careerReadiness: atsScore };

    // Save to MongoDB
    await saveAnalysis(
      userId, 'resume',
      { fileName, targetRole, textContent: rawText.substring(0, 200) },
      localResult, aiInsights, scores, skillsRadar,
      `Resume: ${targetRole || 'Software Engineer'} — ATS ${atsScore}%`
    );

    // Log activity
    await logActivity(userId, {
      title: `Resume analyzed for ${targetRole || 'Software Engineer'}`,
      badge: `ATS: ${atsScore}%`,
      badgeColor: atsScore >= 80 ? 'blue' : 'orange',
      icon: 'file-check',
      route: 'resume-analysis'
    });

    const careerReadiness = await getCareerReadiness(userId);

    return res.json({
      success: true,
      data: { ...localResult, ai: aiInsights },
      overall: { metrics: { ...scores, careerReadiness }, skillsRadar }
    });
  } catch (err) {
    console.error('Error analyzing resume:', err);
    return res.status(500).json({ error: 'Failed to analyze resume document.' });
  }
};

// ---------------------------------------------------------------------------
// 3. ANALYZE GITHUB PROFILE
// ---------------------------------------------------------------------------
exports.analyzeGitHub = async (req, res) => {
  try {
    const userId = req.user._id;
    const { username } = req.body || {};

    const handle = (username || 'developer').trim().replace(/^@/, '').replace(/https?:\/\/(www\.)?github\.com\//i, '').replace(/\/$/, '');

    if (!handle) return res.status(400).json({ error: 'Please provide a valid GitHub username.' });

    let userBio = null, publicRepos = 0, followers = 0, totalStars = 0, totalForks = 0, openIssues = 0;
    const languagesCount = {};
    let isLiveApi = false;
    let rawRepos = [];

    try {
      const userRes = await fetch(`https://api.github.com/users/${encodeURIComponent(handle)}`, {
        headers: { 'User-Agent': 'CodefolioAI-Engine/1.0' }
      });
      if (userRes.ok) {
        const userData = await userRes.json();
        isLiveApi = true;
        userBio = userData.bio || `${userData.name || handle}'s GitHub Profile`;
        publicRepos = userData.public_repos || 0;
        followers = userData.followers || 0;

        const reposRes = await fetch(`https://api.github.com/users/${encodeURIComponent(handle)}/repos?sort=updated&per_page=50`, {
          headers: { 'User-Agent': 'CodefolioAI-Engine/1.0' }
        });
        if (reposRes.ok) {
          const repos = await reposRes.json();
          if (Array.isArray(repos)) {
            rawRepos = repos;
            repos.forEach(repo => {
              totalStars += repo.stargazers_count || 0;
              totalForks += repo.forks_count || 0;
              openIssues += repo.open_issues_count || 0;
              if (repo.language) languagesCount[repo.language] = (languagesCount[repo.language] || 0) + 1;
            });
          }
        }
      } else if (userRes.status === 404) {
        return res.status(404).json({ error: `GitHub user @${handle} was not found.` });
      }
    } catch (fetchErr) {
      console.warn('GitHub API fetch failed:', fetchErr.message);
    }

    const repositories = rawRepos.map(repo => ({
      name: repo.name, description: repo.description || 'No description provided.',
      language: repo.language || 'Plain Text', languageColor: LANGUAGE_COLORS[repo.language] || '#64748b',
      stars: repo.stargazers_count || 0, forks: repo.forks_count || 0,
      openIssues: repo.open_issues_count || 0, url: repo.html_url,
      updatedAt: repo.updated_at ? new Date(repo.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently',
      isFork: repo.fork || false, topics: repo.topics || []
    }));

    const totalLangRepos = Object.values(languagesCount).reduce((a, b) => a + b, 0);
    let languages = [];
    if (totalLangRepos > 0) {
      languages = Object.entries(languagesCount)
        .map(([name, count]) => ({ name, count, percent: Math.round((count / totalLangRepos) * 100), color: LANGUAGE_COLORS[name] || '#64748b' }))
        .sort((a, b) => b.percent - a.percent).slice(0, 6);
      const sum = languages.reduce((acc, l) => acc + l.percent, 0);
      if (languages[0] && sum !== 100) languages[0].percent += (100 - sum);
    } else {
      languages = [{ name: 'TypeScript', count: 1, percent: 50, color: '#3178c6' }, { name: 'JavaScript', count: 1, percent: 50, color: '#f1e05a' }];
    }

    let codeQuality = 60;
    if (publicRepos > 0) codeQuality += Math.min(20, publicRepos * 2);
    if (totalStars > 0) codeQuality += Math.min(15, totalStars * 3);
    if (languages.length >= 2) codeQuality += 5;
    codeQuality = Math.min(98, Math.max(50, codeQuality));

    let engineeringSignal = 'Active Contributor';
    if (totalStars >= 100 || followers >= 50) engineeringSignal = 'Top 1% Engineering Signal';
    else if (totalStars >= 20 || publicRepos >= 15 || followers >= 15) engineeringSignal = 'Top 5% Engineering Signal';
    else if (publicRepos >= 6) engineeringSignal = 'Top 15% Engineering Signal';
    else if (publicRepos >= 1) engineeringSignal = 'Active Developer';

    const githubScore = Math.min(98, Math.max(40, Math.round(
      (codeQuality * 0.5) + (Math.min(100, (publicRepos * 5) + (totalStars * 4) + (followers * 2)) * 0.5)
    )));

    // Skills radar from GitHub languages
    const skillsRadar = { frontend: 0, backend: 0, database: 0, cloud: 0, devops: 0, systemDesign: 0, testing: 0, dsa: 0 };
    languages.forEach(l => {
      const name = l.name.toLowerCase();
      if (['typescript', 'javascript', 'html', 'css', 'vue', 'react'].includes(name)) skillsRadar.frontend = Math.max(skillsRadar.frontend, 80);
      if (['python', 'go', 'rust', 'java', 'c#', 'c++', 'php'].includes(name)) skillsRadar.backend = Math.max(skillsRadar.backend, 82);
      if (['dockerfile', 'shell', 'hcl'].includes(name)) skillsRadar.devops = Math.max(skillsRadar.devops, 84);
    });
    skillsRadar.devops = Math.max(skillsRadar.devops, 70);
    skillsRadar.cloud = Math.max(skillsRadar.cloud, 72);

    const localResult = {
      username: handle, bio: userBio, publicRepos, followers, totalStars, totalForks,
      codeQuality, engineeringSignal,
      totalCommits: publicRepos > 0 ? (publicRepos * 45) + (totalStars * 12) + 60 : 0,
      prMerged: publicRepos > 0 ? Math.round(publicRepos * 2.5) : 0,
      languages, repositories, score: githubScore, isLiveApi,
      analyzedAt: new Date().toISOString()
    };

    // Groq AI enrichment
    let aiInsights = null;
    try {
      const repoSummary = repositories.slice(0, 10).map(r => ({ name: r.name, language: r.language, stars: r.stars, description: r.description }));
      aiInsights = await groqService.analyzeGitHub(handle, { publicRepos, followers, totalStars, languages: languages.map(l => l.name), topRepos: repoSummary });
    } catch (aiErr) {
      console.warn('Groq GitHub enrichment skipped:', aiErr.message);
    }

    const scores = { githubScore, atsScore: 0, codingScore: 0, portfolioScore: 0, careerReadiness: githubScore };

    await saveAnalysis(
      userId, 'github',
      { username: handle },
      localResult, aiInsights, scores, skillsRadar,
      `GitHub: @${handle} — ${engineeringSignal}`
    );

    await logActivity(userId, {
      title: `GitHub profile @${handle} analyzed (${publicRepos} repos, ${totalStars}★)`,
      badge: engineeringSignal, badgeColor: 'purple', icon: 'git-commit', route: 'github-insights'
    });

    const careerReadiness = await getCareerReadiness(userId);

    return res.json({
      success: true,
      data: { ...localResult, ai: aiInsights },
      overall: { metrics: { ...scores, careerReadiness }, skillsRadar }
    });
  } catch (err) {
    console.error('Error analyzing GitHub profile:', err);
    return res.status(500).json({ error: 'Failed to scan GitHub profile.' });
  }
};

// ---------------------------------------------------------------------------
// 4. ANALYZE PORTFOLIO URL
// ---------------------------------------------------------------------------
exports.analyzePortfolio = async (req, res) => {
  try {
    const userId = req.user._id;
    let { url } = req.body || {};

    if (!url || typeof url !== 'string' || !url.trim()) return res.status(400).json({ error: 'Please provide a valid portfolio URL.' });
    url = url.trim();
    if (!/^https?:\/\//i.test(url)) url = 'https://' + url;

    let parsedUrl;
    try { parsedUrl = new URL(url); } catch (e) {
      return res.status(400).json({ error: 'Invalid URL format.' });
    }

    let responseTimeMs = 0, statusCode = 200, statusText = 'OK', htmlContent = '';
    const responseHeaders = {};
    const isHttps = parsedUrl.protocol === 'https:';

    const startTime = Date.now();
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 8000);
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) CodefolioAI-Audit/2.0',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8'
        },
        redirect: 'follow', signal: controller.signal
      });
      clearTimeout(timeoutId);
      responseTimeMs = Date.now() - startTime;
      statusCode = response.status;
      statusText = response.statusText || (statusCode === 200 ? 'OK' : String(statusCode));
      response.headers.forEach((val, key) => { responseHeaders[key.toLowerCase()] = val; });
      htmlContent = await response.text();
    } catch (fetchErr) {
      responseTimeMs = Date.now() - startTime;
      const isTimeout = fetchErr.name === 'AbortError';
      const errMsg = isTimeout ? `Request timed out after 8 seconds.` : `Could not connect to "${url}". (${fetchErr.message})`;
      return res.status(400).json({ error: errMsg });
    }

    const payloadBytes = Buffer.byteLength(htmlContent, 'utf8');
    const payloadKb = Math.round((payloadBytes / 1024) * 10) / 10;

    // Performance scoring
    let performanceScore = 100;
    const scriptCount = (htmlContent.match(/<script\b/gi) || []).length;
    const isCompressed = (responseHeaders['content-encoding'] || '').includes('gzip') || (responseHeaders['content-encoding'] || '').includes('br');
    if (responseTimeMs > 3000) performanceScore -= 35;
    else if (responseTimeMs > 2000) performanceScore -= 25;
    else if (responseTimeMs > 1200) performanceScore -= 18;
    else if (responseTimeMs > 700) performanceScore -= 10;
    else if (responseTimeMs > 400) performanceScore -= 4;
    if (payloadKb > 500) performanceScore -= 20;
    else if (payloadKb > 250) performanceScore -= 12;
    else if (payloadKb > 100) performanceScore -= 6;
    if (scriptCount > 25) performanceScore -= 10;
    else if (scriptCount > 15) performanceScore -= 5;
    if (!isCompressed && payloadKb > 40) performanceScore -= 8;
    performanceScore = Math.max(25, Math.min(99, performanceScore));

    // SEO scoring
    const titleMatch = htmlContent.match(/<title[^>]*>([^<]+)<\/title>/i);
    const titleText = titleMatch ? titleMatch[1].trim() : '';
    const hasTitle = Boolean(titleText), titleLength = titleText.length;
    const isTitleOptimal = titleLength >= 25 && titleLength <= 65;
    const descMatch = htmlContent.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) || htmlContent.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
    const descText = descMatch ? descMatch[1].trim() : '';
    const hasMetaDesc = Boolean(descText), descLength = descText.length;
    const isDescOptimal = descLength >= 70 && descLength <= 165;
    const hasOgTitle = /<meta[^>]+property=["']og:title["']/i.test(htmlContent);
    const hasOgImage = /<meta[^>]+property=["']og:image["']/i.test(htmlContent);
    const hasOgComplete = hasOgTitle && hasOgImage;
    const hasFavicon = /<link[^>]+rel=["'](icon|shortcut icon|apple-touch-icon)["']/i.test(htmlContent);
    const h1Count = (htmlContent.match(/<h1\b[^>]*>/gi) || []).length;
    let seoScore = 40;
    if (hasTitle) { seoScore += 15; if (isTitleOptimal) seoScore += 5; }
    if (hasMetaDesc) { seoScore += 15; if (isDescOptimal) seoScore += 5; }
    if (hasOgComplete) seoScore += 10; if (hasFavicon) seoScore += 5;
    if (h1Count === 1) seoScore += 5;
    seoScore = Math.max(30, Math.min(100, seoScore));

    // Accessibility scoring
    const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(htmlContent);
    const hasLang = /<html[^>]+lang=["'][a-z]{2}/i.test(htmlContent);
    const imgTags = htmlContent.match(/<img\b[^>]*>/gi) || [];
    const totalImgs = imgTags.length;
    let imgsWithAlt = 0;
    imgTags.forEach(tag => { if (/alt=["'][^"']*["']/i.test(tag)) imgsWithAlt++; });
    const missingAltCount = totalImgs - imgsWithAlt;
    const altRatio = totalImgs === 0 ? 1 : imgsWithAlt / totalImgs;
    const semanticTags = ['header', 'nav', 'main', 'section', 'article', 'aside', 'footer'];
    const detectedSemantics = semanticTags.filter(tag => new RegExp(`<${tag}\\b`, 'i').test(htmlContent));
    let a11yScore = 45;
    if (hasViewport) a11yScore += 15; if (hasLang) a11yScore += 10;
    if (altRatio >= 0.9) a11yScore += 15; else if (altRatio >= 0.5) a11yScore += 8;
    if (detectedSemantics.length >= 3) a11yScore += 15; else if (detectedSemantics.length >= 1) a11yScore += 8;
    a11yScore = Math.max(35, Math.min(100, a11yScore));

    // UX signals
    const hasGithub = /github\.com\/[a-zA-Z0-9_-]+/i.test(htmlContent);
    const hasLinkedin = /linkedin\.com\/in\/[a-zA-Z0-9_-]+/i.test(htmlContent);
    const hasResumeLink = /(href=["'][^"']*(resume|cv)[^"']*\.pdf["']|href=["'][^"']*\/(resume|cv)["'])/i.test(htmlContent);
    const hasContact = /(mailto:|href=["'][^"']*contact["']|<form\b)/i.test(htmlContent);
    const hasProjects = /(id=["'][^"']*project|class=["'][^"']*project|portfolio|featured-work|case-study)/i.test(htmlContent);
    let uiUxScore = 50;
    if (hasViewport) uiUxScore += 10; if (hasProjects) uiUxScore += 12;
    if (hasGithub) uiUxScore += 10; if (hasLinkedin) uiUxScore += 6;
    if (hasResumeLink) uiUxScore += 8; if (hasContact) uiUxScore += 6;
    if (detectedSemantics.length >= 2) uiUxScore += 8;
    uiUxScore = Math.max(35, Math.min(100, uiUxScore));

    // Tech stack detection
    const techStack = [];
    if (htmlContent.includes('__NEXT_DATA__') || htmlContent.includes('_next/static')) techStack.push('Next.js');
    else if (htmlContent.includes('react') || htmlContent.includes('data-reactroot')) techStack.push('React');
    if (htmlContent.includes('tailwindcss') || /class=["'][^"']*\b(flex|grid|p-\d|m-\d)\b/i.test(htmlContent)) techStack.push('Tailwind CSS');
    if (htmlContent.includes('bootstrap')) techStack.push('Bootstrap');
    const serverHeader = (responseHeaders['server'] || '').toLowerCase();
    if (serverHeader.includes('vercel') || responseHeaders['x-vercel-id']) techStack.push('Vercel');
    if (serverHeader.includes('netlify')) techStack.push('Netlify');
    if (techStack.length === 0) techStack.push('HTML5 / Modern Vanilla Web');

    const overallScore = Math.round((performanceScore * 0.3) + (uiUxScore * 0.3) + (seoScore * 0.2) + (a11yScore * 0.2));

    const recommendations = [];
    if (!hasMetaDesc) recommendations.push('Add a concise <meta name="description"> tag (120-150 characters) for Google search ranking.');
    else if (!isDescOptimal) recommendations.push(`Refine your meta description length (currently ${descLength} characters). Target between 110 and 160 characters.`);
    if (!hasOgComplete) recommendations.push('Configure OpenGraph metadata for rich previews on LinkedIn and Twitter.');
    if (missingAltCount > 0) recommendations.push(`Add alt attributes for ${missingAltCount} image(s) to comply with WCAG AA accessibility standards.`);
    if (h1Count !== 1) recommendations.push(h1Count === 0 ? 'Add a clear <h1> tag with your primary developer title.' : `Consolidate ${h1Count} <h1> tags into 1.`);
    if (!hasResumeLink) recommendations.push('Add an easily discoverable "Download Resume" (PDF) button for visiting hiring managers.');
    if (!hasGithub) recommendations.push('Prominently link your GitHub profile to showcase commit signals.');
    if (responseTimeMs > 800) recommendations.push(`Optimize server response latency (${responseTimeMs}ms). Consider deploying to an edge CDN.`);
    if (recommendations.length < 3) {
      recommendations.push('Add interactive case-study deep dives for top projects with architectural decisions and metrics.');
      recommendations.push('Include live demo links alongside GitHub repository links for every featured project.');
    }

    const localResult = {
      url, statusCode, statusText, responseTimeMs, payloadKb, isHttps, titleText, descText,
      techStack, uiUxScore, performanceScore, a11yScore, seoScore, overallScore, recommendations,
      hasGithub, hasLinkedin, hasResumeLink, hasContact, hasProjects,
      isLiveAudit: true, analyzedAt: new Date().toISOString()
    };

    const skillsRadar = { frontend: uiUxScore, backend: 0, database: 0, cloud: 0, devops: 0, systemDesign: 0, testing: 0, dsa: 0 };

    // Groq AI enrichment
    let aiInsights = null;
    try {
      aiInsights = await groqService.analyzePortfolio(url, `Performance: ${performanceScore}%, SEO: ${seoScore}%, UX: ${uiUxScore}%, Accessibility: ${a11yScore}%`);
    } catch (aiErr) {
      console.warn('Groq portfolio enrichment skipped:', aiErr.message);
    }

    const scores = { portfolioScore: overallScore, atsScore: 0, githubScore: 0, codingScore: 0, careerReadiness: overallScore };

    await saveAnalysis(
      userId, 'portfolio',
      { url },
      localResult, aiInsights, scores, skillsRadar,
      `Portfolio: ${url.replace(/^https?:\/\//i, '')} — Score ${overallScore}/100`
    );

    await logActivity(userId, {
      title: `Portfolio audit completed (${url.replace(/^https?:\/\//i, '')})`,
      badge: `Score: ${overallScore}/100`, badgeColor: 'cyan', icon: 'layout', route: 'portfolio-review'
    });

    const careerReadiness = await getCareerReadiness(userId);

    return res.json({
      success: true,
      data: { ...localResult, ai: aiInsights },
      overall: { metrics: { ...scores, careerReadiness }, skillsRadar }
    });
  } catch (err) {
    console.error('Error auditing portfolio:', err);
    return res.status(500).json({ error: 'Failed to audit portfolio URL.' });
  }
};

// ---------------------------------------------------------------------------
// 5. SYNC CODING PROFILES
// ---------------------------------------------------------------------------
exports.syncCodingProfiles = async (req, res) => {
  try {
    const userId = req.user._id;
    const { leetCode, codeforces, hackerRank, gfg } = req.body || {};

    const cleanHandle = (val) => {
      if (!val) return '';
      return val.replace(/https?:\/\/(www\.)?(leetcode\.com\/(u\/)?|codeforces\.com\/profile\/|hackerrank\.com\/|geeksforgeeks\.org\/user\/)/i, '').replace(/\/$/, '').trim();
    };

    const lcHandle = cleanHandle(leetCode), cfHandle = cleanHandle(codeforces);
    const hrHandle = cleanHandle(hackerRank), gfgHandle = cleanHandle(gfg);

    if (!lcHandle && !cfHandle && !hrHandle && !gfgHandle) {
      return res.status(400).json({ error: 'Please enter at least one competitive programming handle.' });
    }

    // Codeforces
    let cfData = null;
    if (cfHandle) {
      try {
        const cfRes = await fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(cfHandle)}`, { signal: AbortSignal.timeout(7000) });
        if (cfRes.ok) {
          const json = await cfRes.json();
          if (json.status === 'OK' && json.result?.[0]) {
            const u = json.result[0];
            let cfSolved = 0;
            try {
              const subRes = await fetch(`https://codeforces.com/api/user.status?handle=${encodeURIComponent(cfHandle)}&from=1&count=10000`, { signal: AbortSignal.timeout(7000) });
              if (subRes.ok) {
                const subJson = await subRes.json();
                if (subJson.status === 'OK') {
                  const accepted = new Set();
                  (subJson.result || []).forEach(sub => { if (sub.verdict === 'OK' && sub.problem) accepted.add(`${sub.problem.contestId}-${sub.problem.index}`); });
                  cfSolved = accepted.size;
                }
              }
            } catch (_) {}
            cfData = { handle: cfHandle, rating: u.rating || 0, maxRating: u.maxRating || 0, tier: u.rank ? u.rank.charAt(0).toUpperCase() + u.rank.slice(1) : 'Unrated', solved: cfSolved, contribution: u.contribution || 0, found: true };
          } else cfData = { handle: cfHandle, found: false, error: 'User not found on Codeforces.' };
        }
      } catch (cfErr) { cfData = { handle: cfHandle, found: false, error: 'Could not reach Codeforces API.' }; }
    }

    // LeetCode
    let lcData = null;
    if (lcHandle) {
      try {
        const lcRes = await fetch('https://leetcode.com/graphql', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Referer': 'https://leetcode.com', 'User-Agent': 'Mozilla/5.0' },
          body: JSON.stringify({ query: `query userProfile($username: String!) { matchedUser(username: $username) { submitStats: submitStatsGlobal { acSubmissionNum { difficulty count } } profile { ranking reputation } } userContestRanking(username: $username) { rating globalRanking topPercentage attendedContestsCount } }`, variables: { username: lcHandle } }),
          signal: AbortSignal.timeout(8000)
        });
        if (lcRes.ok) {
          const lcJson = await lcRes.json();
          const user = lcJson?.data?.matchedUser, contest = lcJson?.data?.userContestRanking;
          if (user) {
            const stats = user.submitStats?.acSubmissionNum || [];
            const easy = stats.find(s => s.difficulty === 'Easy')?.count || 0;
            const medium = stats.find(s => s.difficulty === 'Medium')?.count || 0;
            const hard = stats.find(s => s.difficulty === 'Hard')?.count || 0;
            const rating = contest?.rating ? Math.round(contest.rating) : 0;
            let tier = 'Unrated';
            if (rating >= 2500) tier = 'Guardian'; else if (rating >= 2000) tier = 'Knight'; else if (rating >= 1600) tier = 'Intermediate'; else if (rating > 0) tier = 'Beginner';
            lcData = { handle: lcHandle, totalSolved: easy + medium + hard, easy, medium, hard, rating, tier, ranking: user.profile?.ranking || 0, globalRanking: contest?.globalRanking || 0, topPercentage: contest?.topPercentage || null, contestsAttended: contest?.attendedContestsCount || 0, found: true };
          } else lcData = { handle: lcHandle, found: false, error: 'User not found on LeetCode.' };
        }
      } catch (lcErr) { lcData = { handle: lcHandle, found: false, error: 'Could not reach LeetCode API.' }; }
    }

    // HackerRank
    let hrData = null;
    if (hrHandle) {
      try {
        const hrRes = await fetch(`https://www.hackerrank.com/rest/hackers/${encodeURIComponent(hrHandle)}/profile`, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(7000) });
        if (hrRes.ok) {
          const hrJson = await hrRes.json(), model = hrJson?.model;
          if (model) {
            hrData = { handle: hrHandle, name: model.name || hrHandle, level: model.level || 0, points: model.score || 0, solved: model.solved || 0, found: true };
          } else hrData = { handle: hrHandle, found: false, error: 'User not found on HackerRank.' };
        } else hrData = { handle: hrHandle, found: false, error: 'User not found on HackerRank.' };
      } catch (hrErr) { hrData = { handle: hrHandle, found: false, error: 'Could not reach HackerRank API.' }; }
    }

    // GeeksForGeeks
    let gfgData = null;
    if (gfgHandle) {
      try {
        const gfgRes = await fetch(`https://geeks-for-geeks-stats-api.vercel.app/?raw=y&userName=${encodeURIComponent(gfgHandle)}`, { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(7000) });
        if (gfgRes.ok) {
          const gfgJson = await gfgRes.json();
          if (gfgJson && !gfgJson.error) {
            const info = gfgJson.info || {}, solved = gfgJson.solvedStats || {};
            const totalSolved = (solved.school?.count || 0) + (solved.basic?.count || 0) + (solved.easy?.count || 0) + (solved.medium?.count || 0) + (solved.hard?.count || 0);
            gfgData = { handle: gfgHandle, name: info.name || gfgHandle, score: info.codingScore || 0, totalProblemsSolved: totalSolved || info.totalProblemsSolved || 0, streak: info.currentStreak || 0, easy: solved.easy?.count || 0, medium: solved.medium?.count || 0, hard: solved.hard?.count || 0, found: true };
          } else gfgData = { handle: gfgHandle, found: false, error: 'User not found on GeeksforGeeks.' };
        } else gfgData = { handle: gfgHandle, found: false, error: 'User not found on GeeksforGeeks.' };
      } catch (gfgErr) { gfgData = { handle: gfgHandle, found: false, error: 'Could not reach GeeksforGeeks API.' }; }
    }

    // Aggregate scores
    const lcSolved = lcData?.found ? (lcData.totalSolved || 0) : 0;
    const cfSolved = cfData?.found ? (cfData.solved || 0) : 0;
    const hrSolved = hrData?.found ? (hrData.solved || 0) : 0;
    const gfgSolved = gfgData?.found ? (gfgData.totalProblemsSolved || 0) : 0;
    const totalSolved = lcSolved + cfSolved + hrSolved + gfgSolved;
    const lcRating = lcData?.found ? (lcData.rating || 0) : 0;
    const cfRating = cfData?.found ? (cfData.rating || 0) : 0;

    let codingScore = 0;
    if (totalSolved > 0 || lcRating > 0 || cfRating > 0) {
      const ratingBoost = lcRating > 0 ? (lcRating - 1400) / 30 : cfRating > 0 ? (cfRating - 1200) / 25 : 0;
      codingScore = Math.min(98, Math.max(30, Math.round(40 + (totalSolved / 10) + Math.max(0, ratingBoost))));
    }

    const codingResult = {
      handles: { leetCode: lcHandle || null, codeforces: cfHandle || null, hackerRank: hrHandle || null, gfg: gfgHandle || null },
      totalSolved,
      leetCode: lcData || (lcHandle ? { handle: lcHandle, found: false } : null),
      codeforces: cfData || (cfHandle ? { handle: cfHandle, found: false } : null),
      hackerRank: hrData || (hrHandle ? { handle: hrHandle, found: false } : null),
      gfg: gfgData || (gfgHandle ? { handle: gfgHandle, found: false } : null),
      streakDays: gfgData?.found ? (gfgData.streak || 0) : 0,
      score: codingScore,
      topicMastery: {
        dsa: totalSolved > 0 ? Math.min(96, 55 + Math.round(totalSolved / 20)) : 0,
        dynamicProgramming: totalSolved > 0 ? Math.min(94, 50 + Math.round((lcData?.hard || 0) / 2)) : 0,
        graphsTrees: totalSolved > 0 ? Math.min(92, 50 + Math.round(totalSolved / 25)) : 0,
        binarySearch: totalSolved > 0 ? Math.min(95, 52 + Math.round(totalSolved / 22)) : 0,
        systemDesign: totalSolved > 100 ? 75 : totalSolved > 50 ? 60 : totalSolved > 0 ? 45 : 0
      },
      analyzedAt: new Date().toISOString()
    };

    const skillsRadar = { frontend: 0, backend: 0, database: 0, cloud: 0, devops: 0, systemDesign: 0, testing: 0, dsa: totalSolved > 0 ? codingResult.topicMastery.dsa : 0 };

    // Groq AI enrichment
    let aiInsights = null;
    try {
      aiInsights = await groqService.analyzeCodingProfile({ leetCode: lcData, codeforces: cfData, hackerRank: hrData, gfg: gfgData, totalSolved, codingScore });
    } catch (aiErr) {
      console.warn('Groq coding enrichment skipped:', aiErr.message);
    }

    const scores = { codingScore, atsScore: 0, githubScore: 0, portfolioScore: 0, careerReadiness: codingScore };

    await saveAnalysis(
      userId, 'coding',
      { handles: { leetCode: lcHandle, codeforces: cfHandle, hackerRank: hrHandle, gfg: gfgHandle } },
      codingResult, aiInsights, scores, skillsRadar,
      `Coding Profiles — ${totalSolved} problems solved`
    );

    const platformsConnected = [lcData?.found && 'LeetCode', cfData?.found && 'Codeforces', hrData?.found && 'HackerRank', gfgData?.found && 'GeeksforGeeks'].filter(Boolean);
    const platformLabel = platformsConnected.length > 0 ? platformsConnected.join(', ') : 'Coding profiles';

    await logActivity(userId, {
      title: `${platformLabel} synced (${totalSolved} problems solved)`,
      badge: `Score: ${codingScore}%`, badgeColor: 'orange', icon: 'terminal', route: 'coding-profiles'
    });

    const careerReadiness = await getCareerReadiness(userId);

    return res.json({
      success: true,
      data: { ...codingResult, ai: aiInsights },
      overall: { metrics: { ...scores, careerReadiness }, skillsRadar }
    });
  } catch (err) {
    console.error('Error synchronizing coding profiles:', err);
    return res.status(500).json({ error: 'Failed to synchronize coding profiles.' });
  }
};
