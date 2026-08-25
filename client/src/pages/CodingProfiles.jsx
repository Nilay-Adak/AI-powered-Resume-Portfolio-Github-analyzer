/**
 * ==========================================================================
 * CODEFOLIO AI - CODING PROFILES PAGE
 * ==========================================================================
 */

import React, { useState } from 'react';
import { Terminal, RefreshCw, CheckCircle2, Award, Zap } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../components/Toast';

export const CodingProfiles = () => {
  const { showToast } = useToast();
  const [handles, setHandles] = useState({
    leetCode: 'tourist',
    codeforces: 'tourist',
    hackerRank: '',
    gfg: ''
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSync = async (e) => {
    e.preventDefault();
    setLoading(true);
    showToast('Syncing competitive programming profiles...', 'info');

    const res = await api.syncCodingProfiles(handles);
    setLoading(false);

    if (res.ok && res.data.success) {
      setResult(res.data.data);
      showToast(`Coding profiles synced! Score: ${res.data.data.score}%`, 'success');
    } else {
      showToast(res.data.error || 'Failed to sync coding profiles', 'error');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#f8fafc', margin: '0 0 6px 0' }}>
          Competitive Programming & DSA Engine
        </h2>
        <p style={{ fontSize: '13.5px', color: '#94a3b8', margin: 0 }}>
          Aggregates problem solving metrics across LeetCode, Codeforces, HackerRank, and GeeksforGeeks.
        </p>
      </div>

      <form onSubmit={handleSync} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="grid-2">
          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
              LeetCode Handle
            </label>
            <input
              type="text"
              className="input-field"
              value={handles.leetCode}
              onChange={(e) => setHandles({ ...handles, leetCode: e.target.value })}
              placeholder="e.g. neetcode, tourist"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
              Codeforces Handle
            </label>
            <input
              type="text"
              className="input-field"
              value={handles.codeforces}
              onChange={(e) => setHandles({ ...handles, codeforces: e.target.value })}
              placeholder="e.g. tourist, Benq"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
              HackerRank Handle
            </label>
            <input
              type="text"
              className="input-field"
              value={handles.hackerRank}
              onChange={(e) => setHandles({ ...handles, hackerRank: e.target.value })}
              placeholder="e.g. username"
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#cbd5e1', marginBottom: '6px' }}>
              GeeksforGeeks Handle
            </label>
            <input
              type="text"
              className="input-field"
              value={handles.gfg}
              onChange={(e) => setHandles({ ...handles, gfg: e.target.value })}
              placeholder="e.g. username"
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? <RefreshCw size={16} className="spin" /> : <Terminal size={16} />}
            <span>{loading ? 'Fetching Profile Data...' : 'Synchronize Profiles'}</span>
          </button>
        </div>
      </form>

      {result && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Summary Stat Cards */}
          <div className="grid-3">
            <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '13px', color: '#94a3b8' }}>Total Problems Solved</div>
              <div style={{ fontSize: '36px', fontWeight: 800, color: '#f59e0b', marginTop: '4px' }}>
                {result.totalSolved}
              </div>
            </div>
            <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '13px', color: '#94a3b8' }}>DSA Mastery Index</div>
              <div style={{ fontSize: '36px', fontWeight: 800, color: '#06b6d4', marginTop: '4px' }}>
                {result.score}%
              </div>
            </div>
            <div className="glass-panel" style={{ padding: '20px', textAlign: 'center' }}>
              <div style={{ fontSize: '13px', color: '#94a3b8' }}>Active Streak</div>
              <div style={{ fontSize: '36px', fontWeight: 800, color: '#22c55e', marginTop: '4px' }}>
                {result.streakDays || 0} Days
              </div>
            </div>
          </div>

          {/* Topic Masteries */}
          {result.topicMastery && (
            <div className="glass-panel" style={{ padding: '22px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '16px' }}>
                Algorithmic Topic Masteries
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { label: 'Data Structures & Algorithms', val: result.topicMastery.dsa },
                  { label: 'Dynamic Programming', val: result.topicMastery.dynamicProgramming },
                  { label: 'Graphs & Tree Traversals', val: result.topicMastery.graphsTrees },
                  { label: 'Binary Search & Two Pointers', val: result.topicMastery.binarySearch },
                  { label: 'System Design Scaling', val: result.topicMastery.systemDesign }
                ].map((item, idx) => (
                  <div key={idx}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', marginBottom: '4px' }}>
                      <span style={{ color: '#cbd5e1' }}>{item.label}</span>
                      <span style={{ fontWeight: 700, color: '#f59e0b' }}>{item.val || 0}%</span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '999px', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${Math.max(4, item.val || 0)}%`, background: '#f59e0b' }} />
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
