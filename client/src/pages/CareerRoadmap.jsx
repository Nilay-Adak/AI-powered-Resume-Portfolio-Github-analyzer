/**
 * ==========================================================================
 * CODEFOLIO AI - CAREER ROADMAP PAGE
 * ==========================================================================
 */

import React, { useState, useEffect } from 'react';
import { Map, Sparkles, CheckCircle2, ArrowRight, RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../components/Toast';
import { SkeletonLoader } from '../components/SkeletonLoader';

export const CareerRoadmap = () => {
  const { showToast } = useToast();
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRoadmap = async () => {
    setLoading(true);
    const res = await api.getRoadmap();
    setLoading(false);

    if (res.ok && res.data.success) {
      setRoadmap(res.data.data);
    } else {
      showToast('Failed to load career roadmap', 'error');
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#f8fafc', margin: '0 0 6px 0' }}>
            Personalized Engineering Roadmap
          </h2>
          <p style={{ fontSize: '13.5px', color: '#94a3b8', margin: 0 }}>
            Groq AI synthesized step-by-step career acceleration path tailored to your profile.
          </p>
        </div>

        <button onClick={fetchRoadmap} className="btn btn-glass btn-sm" disabled={loading}>
          <RefreshCw size={14} className={loading ? 'spin' : ''} />
          <span>Regenerate Path</span>
        </button>
      </div>

      {loading ? (
        <SkeletonLoader count={3} height={120} />
      ) : roadmap ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Target Banner */}
          <div className="glass-panel" style={{
            padding: '24px',
            background: 'linear-gradient(135deg, rgba(168, 85, 247, 0.12) 0%, rgba(99, 102, 241, 0.08) 100%)',
            border: '1px solid rgba(168, 85, 247, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '14px'
          }}>
            <div>
              <span className="badge badge-purple" style={{ marginBottom: '8px' }}>Target Milestone</span>
              <h3 style={{ fontSize: '20px', fontWeight: 800, color: '#f8fafc', margin: '4px 0 0 0' }}>
                {roadmap.targetRole || 'Staff Systems Architect'}
              </h3>
              <p style={{ fontSize: '13px', color: '#94a3b8', margin: '4px 0 0 0' }}>
                Estimated Horizon: {roadmap.estimatedTimeline || '12-18 months'} • Projected Compensation: <strong style={{ color: '#22c55e' }}>{roadmap.salaryProjection || '$190k - $250k'}</strong>
              </p>
            </div>
          </div>

          {/* Phases */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {roadmap.phases?.map((phase, idx) => (
              <div
                key={idx}
                className="glass-panel"
                style={{
                  padding: '20px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className="badge badge-blue">Phase {phase.phase || idx + 1}</span>
                    <h4 style={{ fontSize: '16px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                      {phase.title}
                    </h4>
                  </div>
                  <span className={`badge ${phase.status === 'In Progress' ? 'badge-orange' : 'badge-cyan'}`}>
                    {phase.status || 'Upcoming'}
                  </span>
                </div>

                <p style={{ fontSize: '13.5px', color: '#cbd5e1', lineHeight: 1.6, margin: 0 }}>
                  {phase.description}
                </p>

                {phase.keyMilestones?.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
                    {phase.keyMilestones.map((ms, mIdx) => (
                      <span key={mIdx} style={{ fontSize: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', padding: '4px 10px', borderRadius: '6px', color: '#94a3b8' }}>
                        • {ms}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};
