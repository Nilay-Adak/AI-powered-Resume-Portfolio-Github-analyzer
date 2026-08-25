/**
 * ==========================================================================
 * CODEFOLIO AI - MOCK INTERVIEW EVALUATOR PAGE
 * ==========================================================================
 */

import React, { useState } from 'react';
import { Mic, Sparkles, RefreshCw, CheckCircle2, Award, ChevronRight } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../components/Toast';

export const MockInterview = () => {
  const { showToast } = useToast();
  const [question, setQuestion] = useState('How would you design a low-latency distributed rate limiter capable of handling 500,000 requests per second?');
  const [answer, setAnswer] = useState('');
  const [type, setType] = useState('System Design');
  const [difficulty, setDifficulty] = useState('Senior');
  const [loading, setLoading] = useState(false);
  const [evaluation, setEvaluation] = useState(null);

  const sampleQuestions = [
    'How would you design a low-latency distributed rate limiter capable of handling 500,000 requests per second?',
    'Explain the differences between optimistic and pessimistic locking in high-concurrency database transactions.',
    'How do you identify and mitigate memory leaks in a long-running Node.js production service?',
    'Describe a scenario where event-driven choreography is preferable over centralized orchestration.'
  ];

  const handleEvaluate = async (e) => {
    e.preventDefault();
    if (!answer.trim()) {
      showToast('Please type your interview answer', 'warning');
      return;
    }

    setLoading(true);
    showToast('Submitting answer to Groq AI interviewer...', 'info');

    const res = await api.evaluateInterview({
      question,
      answerText: answer,
      type,
      difficulty
    });

    setLoading(false);

    if (res.ok && res.data.success) {
      setEvaluation(res.data.data);
      showToast(`Interview evaluated! Score: ${res.data.data.overallScore}% (${res.data.data.rating})`, 'success');
    } else {
      showToast(res.data.error || 'Failed to evaluate interview answer', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#f8fafc', margin: '0 0 6px 0' }}>
          AI Technical & Behavioral Mock Interview
        </h2>
        <p style={{ fontSize: '13.5px', color: '#94a3b8', margin: 0 }}>
          Practice complex engineering interview questions with rigorous evaluation powered by Groq AI.
        </p>
      </div>

      <form onSubmit={handleEvaluate} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="grid-2">
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
              Interview Track
            </label>
            <select
              className="input-field"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="System Design">System Design & Architecture</option>
              <option value="Backend Engineering">Backend & Distributed Systems</option>
              <option value="Frontend Architecture">Frontend & Web Performance</option>
              <option value="Engineering Leadership">Behavioral & Tech Leadership</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
              Target Level
            </label>
            <select
              className="input-field"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
            >
              <option value="Mid-Level">Mid-Level Engineer</option>
              <option value="Senior">Senior Engineer</option>
              <option value="Staff">Staff / Principal Architect</option>
            </select>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
            Interview Question
          </label>
          <input
            type="text"
            className="input-field"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            required
          />
          <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', marginTop: '8px' }}>
            {sampleQuestions.map((sq, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setQuestion(sq)}
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: '6px',
                  padding: '3px 8px',
                  fontSize: '11px',
                  color: '#94a3b8',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                Q{i + 1}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
            Your Answer / Solution
          </label>
          <textarea
            className="input-field"
            rows={7}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Explain your approach, architecture decisions, trade-offs, edge-cases, and scalability considerations..."
            required
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <RefreshCw size={16} className="spin" /> : <Mic size={16} />}
            <span>{loading ? 'Evaluating with Groq AI...' : 'Submit & Evaluate Answer'}</span>
          </button>
        </div>
      </form>

      {/* Evaluation Results */}
      {evaluation && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-panel" style={{
            padding: '24px',
            background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.1) 0%, rgba(6, 182, 212, 0.08) 100%)',
            border: '1px solid rgba(34, 197, 94, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px'
          }}>
            <div>
              <span className="badge badge-green" style={{ marginBottom: '6px' }}>Interviewer Verdict</span>
              <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f8fafc', margin: '4px 0' }}>
                {evaluation.rating || 'Strong Hire'}
              </h3>
              <p style={{ fontSize: '13.5px', color: '#cbd5e1', margin: 0 }}>
                {evaluation.verdict || evaluation.feedback}
              </p>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '36px', fontWeight: 800, color: '#22c55e' }}>
                {evaluation.overallScore}%
              </div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>Technical Score</div>
            </div>
          </div>

          <div className="grid-4">
            {Object.entries(evaluation.scores || {}).map(([key, val], idx) => (
              <div key={idx} className="glass-panel" style={{ padding: '16px', textAlign: 'center' }}>
                <div style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'capitalize' }}>
                  {key.replace(/([A-Z])/g, ' $1')}
                </div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#06b6d4', marginTop: '4px' }}>
                  {val}%
                </div>
              </div>
            ))}
          </div>

          {evaluation.tipForNextTime && (
            <div className="glass-panel" style={{ padding: '18px 22px', borderLeft: '4px solid #f59e0b' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#f59e0b', textTransform: 'uppercase', marginBottom: '4px' }}>
                Coaching Tip for Next Interview
              </div>
              <div style={{ fontSize: '13.5px', color: '#f8fafc' }}>
                {evaluation.tipForNextTime}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
