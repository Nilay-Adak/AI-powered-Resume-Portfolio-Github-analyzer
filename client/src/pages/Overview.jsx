/**
 * ==========================================================================
 * CODEFOLIO AI - DASHBOARD OVERVIEW PAGE
 * ==========================================================================
 */

import React, { useState, useEffect } from 'react';
import {
  FileText,
  Github,
  Terminal,
  Briefcase,
  TrendingUp,
  Activity,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { api } from '../services/api';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { useAuth } from '../context/AuthContext';

export const Overview = ({ onNavigate }) => {
  const { user } = useAuth();
  const [state, setState] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      const res = await api.getAnalysisState();
      if (res.ok && res.data.success) {
        setState(res.data.data);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div style={{ padding: '24px' }}>
        <SkeletonLoader count={4} height={100} />
      </div>
    );
  }

  const metrics = state?.metrics || {};
  const radar = state?.skillsRadar || {};
  const activities = state?.recentActivities || [];

  const cards = [
    {
      title: 'ATS Resume Score',
      score: metrics.atsScore ? `${metrics.atsScore}%` : 'Not Scanned',
      status: metrics.atsScore >= 80 ? 'Top Match' : metrics.atsScore ? 'Needs Polish' : 'Action Required',
      color: '#6366f1',
      icon: FileText,
      page: 'resume'
    },
    {
      title: 'GitHub Code Signal',
      score: metrics.githubScore ? `${metrics.githubScore}/100` : 'Not Synced',
      status: metrics.githubScore >= 75 ? 'Strong Signals' : metrics.githubScore ? 'Active' : 'Action Required',
      color: '#a855f7',
      icon: Github,
      page: 'github'
    },
    {
      title: 'DSA & Coding Score',
      score: metrics.codingScore ? `${metrics.codingScore}%` : 'Not Synced',
      status: metrics.codingScore >= 75 ? 'Advanced' : metrics.codingScore ? 'Intermediate' : 'Action Required',
      color: '#f59e0b',
      icon: Terminal,
      page: 'coding'
    },
    {
      title: 'Portfolio Audit',
      score: metrics.portfolioScore ? `${metrics.portfolioScore}/100` : 'Not Audited',
      status: metrics.portfolioScore >= 80 ? 'Optimized' : metrics.portfolioScore ? 'Needs Review' : 'Action Required',
      color: '#06b6d4',
      icon: Briefcase,
      page: 'portfolio'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Welcome Banner */}
      <div className="glass-panel" style={{
        padding: '24px 28px',
        background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(6, 182, 212, 0.08) 100%)',
        border: '1px solid rgba(99, 102, 241, 0.25)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <span className="badge badge-cyan">Groq AI Engine</span>
            <span className="badge badge-purple">MongoDB Atlas</span>
          </div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            Welcome back, {user?.name || 'Developer'}!
          </h2>
          <p style={{ fontSize: '13.5px', color: '#94a3b8', margin: '4px 0 0 0' }}>
            Your overall Career Readiness Index is <strong style={{ color: '#06b6d4' }}>{metrics.careerReadiness || 0}%</strong>.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => onNavigate('chat')} className="btn btn-primary btn-sm">
            <Sparkles size={14} />
            <span>Consult AI Coach</span>
          </button>
          <button onClick={() => onNavigate('history')} className="btn btn-glass btn-sm">
            <span>Audit History</span>
          </button>
        </div>
      </div>

      {/* 4 Score Metric Cards */}
      <div className="grid-4">
        {cards.map((c, i) => {
          const Icon = c.icon;
          return (
            <div
              key={i}
              className="glass-panel"
              onClick={() => onNavigate(c.page)}
              style={{
                padding: '20px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '16px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: '#94a3b8' }}>{c.title}</span>
                <div style={{
                  width: '32px',
                  height: '32px',
                  borderRadius: '8px',
                  background: `${c.color}20`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: c.color
                }}>
                  <Icon size={16} />
                </div>
              </div>

              <div>
                <div style={{ fontSize: '26px', fontWeight: 800, color: '#f8fafc', lineHeight: 1.1 }}>
                  {c.score}
                </div>
                <div style={{ fontSize: '11.5px', color: c.color, marginTop: '4px', fontWeight: 600 }}>
                  {c.status}
                </div>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                fontSize: '12px',
                color: '#64748b',
                paddingTop: '8px',
                borderTop: '1px solid rgba(255,255,255,0.06)'
              }}>
                <span>Run Analysis</span>
                <ArrowRight size={14} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Skills Radar & Recent Activities */}
      <div className="grid-2">
        {/* Technical Domain Proficiencies */}
        <div className="glass-panel" style={{ padding: '22px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={18} color="#06b6d4" />
            <span>Technical Domain Proficiencies</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { label: 'Frontend & UI Engineering', val: radar.frontend || 0, color: '#3b82f6' },
              { label: 'Backend & Distributed APIs', val: radar.backend || 0, color: '#6366f1' },
              { label: 'Cloud Infrastructure & DevOps', val: radar.cloud || radar.devops || 0, color: '#06b6d4' },
              { label: 'System Design & Architecture', val: radar.systemDesign || 0, color: '#a855f7' },
              { label: 'Data Structures & Algorithms', val: radar.dsa || 0, color: '#f59e0b' }
            ].map((skill, sIdx) => (
              <div key={sIdx}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '4px' }}>
                  <span style={{ color: '#cbd5e1' }}>{skill.label}</span>
                  <span style={{ fontWeight: 700, color: skill.color }}>{skill.val}%</span>
                </div>
                <div style={{ height: '6px', width: '100%', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${Math.max(5, skill.val)}%`, background: skill.color, borderRadius: '999px', transition: 'width 0.5s ease' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Real-time Activity Feed */}
        <div className="glass-panel" style={{ padding: '22px' }}>
          <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={18} color="#a855f7" />
            <span>Recent Activity Timeline</span>
          </h3>

          {activities.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 0', color: '#64748b', fontSize: '13px' }}>
              No activities yet. Run your first analysis from the menu!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {activities.slice(0, 5).map((act, aIdx) => (
                <div
                  key={aIdx}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    background: 'rgba(255, 255, 255, 0.02)',
                    border: '1px solid rgba(255, 255, 255, 0.04)',
                    borderRadius: '8px',
                    fontSize: '13px'
                  }}
                >
                  <div style={{ minWidth: 0, paddingRight: '8px' }}>
                    <div style={{ color: '#f8fafc', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {act.title}
                    </div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>
                      {act.timestamp ? new Date(act.timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Recently'}
                    </div>
                  </div>
                  {act.badge && (
                    <span className="badge badge-blue" style={{ flexShrink: 0 }}>
                      {act.badge}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
