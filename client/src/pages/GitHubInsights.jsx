/**
 * ==========================================================================
 * CODEFOLIO AI - GITHUB INSIGHTS PAGE
 * ==========================================================================
 */

import React, { useState } from 'react';
import { Github, Star, GitFork, GitCommit, Sparkles, RefreshCw, ExternalLink } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../components/Toast';

export const GitHubInsights = () => {
  const { showToast } = useToast();
  const [username, setUsername] = useState('torvalds');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleScan = async (e) => {
    e.preventDefault();
    if (!username.trim()) {
      showToast('Please enter a GitHub username', 'warning');
      return;
    }

    setLoading(true);
    showToast(`Scanning GitHub profile @${username}...`, 'info');

    const res = await api.analyzeGitHub({ username: username.trim() });
    setLoading(false);

    if (res.ok && res.data.success) {
      setResult(res.data.data);
      showToast(`GitHub profile scanned! Score: ${res.data.data.score}/100`, 'success');
    } else {
      showToast(res.data.error || 'Failed to scan GitHub profile', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#f8fafc', margin: '0 0 6px 0' }}>
          GitHub Code Velocity & Signal Auditor
        </h2>
        <p style={{ fontSize: '13.5px', color: '#94a3b8', margin: 0 }}>
          Fetches real-time public GitHub metrics, languages, repository stars, and synthesizes engineering signals via Groq AI.
        </p>
      </div>

      <form onSubmit={handleScan} className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '220px' }}>
          <input
            type="text"
            className="input-field"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="GitHub username (e.g. torvalds, gaearon, nilayadak)"
            required
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <RefreshCw size={16} className="spin" /> : <Github size={16} />}
          <span>{loading ? 'Auditing with Groq AI...' : 'Scan GitHub Profile'}</span>
        </button>
      </form>

      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Header Summary */}
          <div className="glass-panel" style={{
            padding: '24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px'
          }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                  @{result.username}
                </h3>
                <span className="badge badge-purple">{result.engineeringSignal}</span>
              </div>
              <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>
                {result.bio || 'Active GitHub contributor'}
              </p>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '32px', fontWeight: 800, color: '#06b6d4' }}>
                {result.score}/100
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                Engineering Signal Score
              </div>
            </div>
          </div>

          {/* Metric Stats */}
          <div className="grid-4">
            <div className="glass-panel" style={{ padding: '16px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>Public Repos</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#f8fafc', marginTop: '4px' }}>
                {result.publicRepos}
              </div>
            </div>
            <div className="glass-panel" style={{ padding: '16px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>Total Stars</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#f59e0b', marginTop: '4px' }}>
                ★ {result.totalStars}
              </div>
            </div>
            <div className="glass-panel" style={{ padding: '16px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>Followers</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#a855f7', marginTop: '4px' }}>
                {result.followers}
              </div>
            </div>
            <div className="glass-panel" style={{ padding: '16px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>Code Quality</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#22c55e', marginTop: '4px' }}>
                {result.codeQuality}%
              </div>
            </div>
          </div>

          {/* Languages Breakdown */}
          {result.languages?.length > 0 && (
            <div className="glass-panel" style={{ padding: '20px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc', marginBottom: '14px' }}>
                Language Distribution
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {result.languages.map((l, i) => (
                  <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '4px' }}>
                      <span style={{ color: '#cbd5e1' }}>{l.name}</span>
                      <span style={{ color: l.color || '#06b6d4', fontWeight: 700 }}>{l.percent}%</span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${l.percent}%`, background: l.color || '#06b6d4' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Top Repositories */}
          {result.repositories?.length > 0 && (
            <div className="glass-panel" style={{ padding: '20px' }}>
              <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc', marginBottom: '14px' }}>
                Featured Repositories
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {result.repositories.slice(0, 5).map((repo, rIdx) => (
                  <div
                    key={rIdx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      background: 'rgba(255,255,255,0.02)',
                      borderRadius: '8px',
                      border: '1px solid rgba(255,255,255,0.06)',
                      gap: '12px'
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <a
                          href={repo.url}
                          target="_blank"
                          rel="noreferrer"
                          style={{ fontSize: '14px', fontWeight: 700, color: '#06b6d4', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                        >
                          {repo.name} <ExternalLink size={12} />
                        </a>
                        <span className="badge badge-blue" style={{ fontSize: '10px' }}>{repo.language}</span>
                      </div>
                      <p style={{ fontSize: '12px', color: '#94a3b8', margin: '4px 0 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {repo.description}
                      </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0, fontSize: '12px', color: '#cbd5e1' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Star size={13} color="#f59e0b" /> {repo.stars}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <GitFork size={13} /> {repo.forks}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
