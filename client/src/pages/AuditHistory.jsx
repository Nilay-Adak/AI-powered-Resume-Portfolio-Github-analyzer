/**
 * ==========================================================================
 * CODEFOLIO AI - AUDIT HISTORY PAGE
 * Displays past analyses stored in MongoDB Atlas with pagination & deletion
 * ==========================================================================
 */

import React, { useState, useEffect } from 'react';
import { History, Trash2, FolderOpen, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { api } from '../services/api';
import { useToast } from '../components/Toast';
import { SkeletonLoader } from '../components/SkeletonLoader';

export const AuditHistory = ({ onNavigate }) => {
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchHistory = async (page = 1, type = '') => {
    setLoading(true);
    const query = `?page=${page}&limit=10${type ? `&type=${type}` : ''}`;
    const res = await api.getHistory(query);
    setLoading(false);

    if (res.ok && res.data.success) {
      setItems(res.data.data || []);
      setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
    } else {
      showToast(res.data.error || 'Failed to load audit history', 'error');
    }
  };

  useEffect(() => {
    fetchHistory(pagination.page, typeFilter);
  }, [typeFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this analysis record from MongoDB?')) return;
    const res = await api.deleteHistoryById(id);
    if (res.ok && res.data.success) {
      setItems((prev) => prev.filter((item) => item._id !== id));
      showToast('Record deleted from MongoDB', 'info');
    } else {
      showToast(res.data.error || 'Failed to delete record', 'error');
    }
  };

  const getBadgeColor = (type) => {
    switch (type) {
      case 'resume': return 'badge-blue';
      case 'github': return 'badge-purple';
      case 'portfolio': return 'badge-cyan';
      case 'coding': return 'badge-orange';
      default: return 'badge-blue';
    }
  };

  const getScoreDisplay = (item) => {
    if (item.type === 'resume' && item.scores?.atsScore) return `${item.scores.atsScore}% ATS`;
    if (item.type === 'github' && item.scores?.githubScore) return `${item.scores.githubScore}/100`;
    if (item.type === 'portfolio' && item.scores?.portfolioScore) return `${item.scores.portfolioScore}/100`;
    if (item.type === 'coding' && item.scores?.codingScore) return `${item.scores.codingScore}%`;
    return 'Saved';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px' }}>
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 800, color: '#f8fafc', margin: '0 0 6px 0' }}>
            Analysis & Audit History
          </h2>
          <p style={{ fontSize: '13.5px', color: '#94a3b8', margin: 0 }}>
            Every audit, ATS score, and AI report stored securely in MongoDB Atlas.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <select
            value={typeFilter}
            onChange={(e) => { setTypeFilter(e.target.value); setPagination(p => ({ ...p, page: 1 })); }}
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: '#f8fafc',
              padding: '8px 12px',
              borderRadius: '8px',
              fontSize: '13px',
              fontFamily: 'inherit',
              outline: 'none'
            }}
          >
            <option value="">All Categories</option>
            <option value="resume">Resume Analysis</option>
            <option value="github">GitHub Insights</option>
            <option value="portfolio">Portfolio Reviews</option>
            <option value="coding">Coding Profiles</option>
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <SkeletonLoader count={4} height={70} />
      ) : items.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <FolderOpen size={40} color="#64748b" style={{ marginBottom: '12px' }} />
          <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#f8fafc', marginBottom: '6px' }}>
            No Analysis Records Found
          </h3>
          <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '16px' }}>
            Run a Resume, GitHub, or Portfolio audit to see your history logged here.
          </p>
          <button onClick={() => onNavigate('resume')} className="btn btn-primary btn-sm">
            Run Resume Audit
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {items.map((item) => (
            <div
              key={item._id}
              className="glass-panel"
              style={{
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '16px',
                flexWrap: 'wrap'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: '200px' }}>
                <span className={`badge ${getBadgeColor(item.type)}`}>
                  {item.type}
                </span>
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc', margin: 0 }}>
                    {item.title || `${item.type.toUpperCase()} Audit`}
                  </h4>
                  <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px' }}>
                    Saved on {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} • MongoDB Atlas
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
                    {getScoreDisplay(item)}
                  </div>
                  <div style={{ fontSize: '10.5px', color: '#06b6d4' }}>
                    Score / Signal
                  </div>
                </div>

                <button
                  onClick={() => handleDelete(item._id)}
                  className="btn btn-danger btn-sm"
                  title="Delete from MongoDB"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}

          {/* Pagination Controls */}
          {pagination.pages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginTop: '16px' }}>
              <button
                onClick={() => fetchHistory(pagination.page - 1, typeFilter)}
                className="btn btn-glass btn-sm"
                disabled={pagination.page <= 1}
              >
                <ChevronLeft size={14} />
              </button>
              <span style={{ fontSize: '12.5px', color: '#94a3b8' }}>
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                onClick={() => fetchHistory(pagination.page + 1, typeFilter)}
                className="btn btn-glass btn-sm"
                disabled={pagination.page >= pagination.pages}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
