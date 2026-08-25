/**
 * ==========================================================================
 * CODEFOLIO AI - PORTFOLIO REVIEW PAGE
 * ==========================================================================
 */

import React, { useState } from 'react';
import { Briefcase, RefreshCw, Globe, CheckCircle2, AlertTriangle, Sparkles, ExternalLink } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../components/Toast';

export const PortfolioReview = () => {
  const { showToast } = useToast();
  const [url, setUrl] = useState('https://react.dev');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleAudit = async (e) => {
    e.preventDefault();
    if (!url.trim()) {
      showToast('Please enter a website URL', 'warning');
      return;
    }

    setLoading(true);
    showToast(`Auditing live portfolio ${url}...`, 'info');

    const res = await api.analyzePortfolio({ url: url.trim() });
    setLoading(false);

    if (res.ok && res.data.success) {
      setResult(res.data.data);
      showToast(`Portfolio audited! Overall Score: ${res.data.data.overallScore}/100`, 'success');
    } else {
      showToast(res.data.error || 'Failed to audit portfolio URL', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#f8fafc', margin: '0 0 6px 0' }}>
          Portfolio & Website Performance Auditor
        </h2>
        <p style={{ fontSize: '13.5px', color: '#94a3b8', margin: 0 }}>
          Performs live HTTP inspection of response latency, SEO metadata, accessibility tags, and Groq AI UX review.
        </p>
      </div>

      <form onSubmit={handleAudit} className="glass-panel" style={{ padding: '20px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '220px' }}>
          <input
            type="text"
            className="input-field"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://yourportfolio.dev"
            required
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <RefreshCw size={16} className="spin" /> : <Globe size={16} />}
          <span>{loading ? 'Running Live Audit...' : 'Audit Portfolio'}</span>
        </button>
      </form>

      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Top Score Summary */}
          <div className="grid-4">
            <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>Overall Score</div>
              <div style={{ fontSize: '32px', fontWeight: 800, color: '#06b6d4', marginTop: '4px' }}>
                {result.overallScore}/100
              </div>
            </div>
            <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>Performance</div>
              <div style={{ fontSize: '32px', fontWeight: 800, color: '#22c55e', marginTop: '4px' }}>
                {result.performanceScore}%
              </div>
            </div>
            <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>SEO Readiness</div>
              <div style={{ fontSize: '32px', fontWeight: 800, color: '#3b82f6', marginTop: '4px' }}>
                {result.seoScore}%
              </div>
            </div>
            <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>UX & Presentation</div>
              <div style={{ fontSize: '32px', fontWeight: 800, color: '#a855f7', marginTop: '4px' }}>
                {result.uiUxScore}%
              </div>
            </div>
          </div>

          {/* Checklist */}
          {result.checklist?.length > 0 && (
            <div className="glass-panel" style={{ padding: '22px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>
                Technical Inspection Checklist
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {result.checklist.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      background: 'rgba(255,255,255,0.02)',
                      borderRadius: '8px',
                      border: '1px solid rgba(255,255,255,0.04)',
                      gap: '10px'
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '13.5px', fontWeight: 600, color: '#f8fafc' }}>
                        {item.name}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>
                        {item.detail}
                      </div>
                    </div>
                    <span className={`badge ${item.status === 'pass' ? 'badge-green' : item.status === 'warning' ? 'badge-orange' : 'badge-purple'}`}>
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Groq AI Portfolio Review */}
          {result.ai && (
            <div className="glass-panel" style={{ padding: '24px', background: 'radial-gradient(circle at 50% 0%, rgba(6, 182, 212, 0.1) 0%, rgba(255,255,255,0.02) 100%)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <Sparkles size={18} color="#06b6d4" />
                <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
                  Groq AI Portfolio Critique
                </h3>
              </div>
              <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#cbd5e1', marginBottom: '16px' }}>
                {result.ai.overallImpression}
              </p>
              {result.ai.keyRecommendations?.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {result.ai.keyRecommendations.map((rec, rIdx) => (
                    <div key={rIdx} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#f8fafc' }}>
                      <CheckCircle2 size={14} color="#06b6d4" />
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
