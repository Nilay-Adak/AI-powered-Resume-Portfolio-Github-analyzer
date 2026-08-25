/**
 * ==========================================================================
 * CODEFOLIO AI - RESUME ANALYSIS PAGE
 * ==========================================================================
 */

import React, { useState } from 'react';
import { FileText, Sparkles, CheckCircle2, AlertCircle, RefreshCw, UploadCloud } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../components/Toast';

export const ResumeAnalysis = () => {
  const { showToast } = useToast();
  const [role, setRole] = useState('Senior Full Stack Engineer');
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const sampleResume = `Alex Rivera - Senior Software Engineer
Email: alex@example.com | GitHub: github.com/alexrivera

EXPERIENCE:
Senior Full Stack Engineer | TechNova Systems (2022 - Present)
- Architected high-throughput microservices in Node.js, TypeScript, and Go handling 50M requests/day.
- Optimized PostgreSQL queries and Redis caching layers reducing 99th-percentile API latency by 45%.
- Spearheaded CI/CD automation with Docker, Kubernetes, and GitHub Actions across 12 distributed services.
- Led frontend modernization to React 18, Next.js, and Tailwind CSS boosting Core Web Vitals to 98.

TECHNICAL SKILLS:
React, TypeScript, Next.js, Node.js, Express, Go, PostgreSQL, MongoDB, Redis, Docker, Kubernetes, AWS, System Design, GraphQL, REST APIs, Git, Jest`;

  const handleLoadSample = () => {
    setText(sampleResume);
    showToast('Loaded senior engineer sample resume', 'info');
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!text.trim()) {
      showToast('Please paste or enter your resume text', 'warning');
      return;
    }

    setLoading(true);
    showToast('Running ATS keyword matching and Groq AI analysis...', 'info');

    const res = await api.analyzeResume({
      fileName: 'Resume_Audit.pdf',
      targetRole: role,
      textContent: text
    });

    setLoading(false);

    if (res.ok && res.data.success) {
      setResult(res.data.data);
      showToast(`Analysis complete! ATS Score: ${res.data.data.atsScore}%`, 'success');
    } else {
      showToast(res.data.error || 'Failed to analyze resume', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#f8fafc', margin: '0 0 6px 0' }}>
          ATS Resume Intelligence & AI Audit
        </h2>
        <p style={{ fontSize: '13.5px', color: '#94a3b8', margin: 0 }}>
          Parses your skills, benchmarks against real job requirements, and provides Groq AI-generated recommendations.
        </p>
      </div>

      {/* Input Form */}
      <form onSubmit={handleAnalyze} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
            Target Engineering Role
          </label>
          <input
            type="text"
            className="input-field"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Senior Full Stack Engineer, Staff Backend Architect, DevOps Lead"
            required
          />
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <label style={{ fontSize: '13px', fontWeight: 600, color: '#cbd5e1' }}>
              Resume Text Content
            </label>
            <button
              type="button"
              onClick={handleLoadSample}
              style={{ background: 'none', border: 'none', color: '#06b6d4', fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
            >
              Paste Sample Resume
            </button>
          </div>
          <textarea
            className="input-field"
            rows={8}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your plain text resume here (Experience, Skills, Projects, Education)..."
            required
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <RefreshCw size={16} className="spin" /> : <Sparkles size={16} />}
            <span>{loading ? 'Analyzing with Groq AI...' : 'Scan & Analyze Resume'}</span>
          </button>
        </div>
      </form>

      {/* Results View */}
      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Score Summary */}
          <div className="grid-3">
            <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>ATS Match Score</div>
              <div style={{ fontSize: '38px', fontWeight: 800, color: result.atsScore >= 80 ? '#22c55e' : '#f59e0b' }}>
                {result.atsScore}%
              </div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>
                Keyword Match: {result.keywordMatch}%
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>Formatting & Structure</div>
              <div style={{ fontSize: '38px', fontWeight: 800, color: '#3b82f6' }}>
                {result.formattingScore}%
              </div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>
                ATS parse readiness
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '8px' }}>Experience Impact</div>
              <div style={{ fontSize: '38px', fontWeight: 800, color: '#a855f7' }}>
                {result.experienceRelevance}%
              </div>
              <div style={{ fontSize: '12px', color: '#64748b' }}>
                Action verbs & metrics
              </div>
            </div>
          </div>

          {/* Keywords Match & Gaps */}
          <div className="grid-2">
            <div className="glass-panel" style={{ padding: '20px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#22c55e', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle2 size={16} />
                <span>Detected Target Keywords ({result.matchedKeywords?.length || 0})</span>
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {result.matchedKeywords?.map((kw, i) => (
                  <span key={i} className="badge badge-green">{kw}</span>
                ))}
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '20px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: 700, color: '#f59e0b', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertCircle size={16} />
                <span>Missing High-Demand Keywords</span>
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                {result.missingKeywords?.map((kw, i) => (
                  <span key={i} className="badge badge-orange">{kw}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Groq AI Strategic Analysis */}
          {result.ai && (
            <div className="glass-panel" style={{ padding: '24px', background: 'radial-gradient(circle at 50% 0%, rgba(99, 102, 241, 0.1) 0%, rgba(255,255,255,0.02) 100%)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <Sparkles size={18} color="#06b6d4" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                  Groq AI Executive Evaluation
                </h3>
              </div>

              {result.ai.overallAssessment && (
                <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#cbd5e1', marginBottom: '18px' }}>
                  {result.ai.overallAssessment}
                </p>
              )}

              {result.ai.aiRecommendations?.length > 0 && (
                <div>
                  <h5 style={{ fontSize: '13px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: '10px' }}>
                    Priority Action Items
                  </h5>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {result.ai.aiRecommendations.map((rec, rIdx) => (
                      <div
                        key={rIdx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '10px 14px',
                          background: 'rgba(255,255,255,0.03)',
                          borderRadius: '8px',
                          border: '1px solid rgba(255,255,255,0.06)'
                        }}
                      >
                        <span className={`badge ${rec.priority === 'High' ? 'badge-orange' : 'badge-blue'}`}>
                          {rec.priority || 'Tip'}
                        </span>
                        <span style={{ fontSize: '13px', color: '#f8fafc' }}>
                          {rec.action || rec}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
