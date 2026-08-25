/**
 * ==========================================================================
 * CODEFOLIO AI - MOBILE DRAWER NAVIGATION
 * ==========================================================================
 */

import React from 'react';
import {
  LayoutDashboard,
  FileText,
  Github,
  Terminal,
  Briefcase,
  Sparkles,
  Map,
  Mic,
  FileBarChart,
  MessageSquare,
  History,
  LogOut,
  X,
  Hexagon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const MobileDrawer = ({ isOpen, onClose, activePage, setActivePage }) => {
  const { user, logout } = useAuth();

  if (!isOpen) return null;

  const handleSelect = (id) => {
    setActivePage(id);
    onClose();
  };

  const navItems = [
    { section: 'Main', items: [
      { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      { id: 'resume', label: 'Resume Analysis', icon: FileText },
      { id: 'github', label: 'GitHub Insights', icon: Github },
      { id: 'coding', label: 'Coding Profiles', icon: Terminal },
      { id: 'portfolio', label: 'Portfolio Review', icon: Briefcase }
    ]},
    { section: 'AI Intelligence', items: [
      { id: 'chat', label: 'AI Career Chat', icon: MessageSquare, badge: 'Groq' },
      { id: 'history', label: 'Audit History', icon: History },
      { id: 'roadmap', label: 'Career Roadmap', icon: Map },
      { id: 'interview', label: 'Mock Interview', icon: Mic },
      { id: 'reports', label: 'AI Reports', icon: FileBarChart }
    ]}
  ];

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 999,
      display: 'flex'
    }}>
      {/* Backdrop */}
      <div
        onClick={onClose}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(8px)',
          animation: 'fadeIn 0.2s ease'
        }}
      />

      {/* Drawer Content */}
      <div style={{
        position: 'relative',
        width: '280px',
        maxWidth: '80vw',
        height: '100%',
        background: '#060812',
        borderRight: '1px solid rgba(255, 255, 255, 0.12)',
        display: 'flex',
        flexDirection: 'column',
        zIndex: 1000,
        boxShadow: '0 0 40px rgba(0,0,0,0.8)',
        animation: 'slideDrawer 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
      }}>
        {/* Header */}
        <div style={{
          padding: '18px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #06b6d4, #6366f1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#060812'
            }}>
              <Hexagon size={18} />
            </div>
            <div>
              <div style={{ fontSize: '15px', fontWeight: 800, color: '#f8fafc' }}>
                Codefolio<span style={{ color: '#06b6d4' }}>.AI</span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              color: '#94a3b8',
              padding: '6px',
              display: 'flex',
              cursor: 'pointer'
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Menu Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {navItems.map((group, gIdx) => (
            <div key={gIdx}>
              <div style={{
                fontSize: '10.5px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.8px',
                color: '#64748b',
                padding: '0 8px 6px 8px'
              }}>
                {group.section}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleSelect(item.id)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        background: isActive ? 'rgba(99, 102, 241, 0.18)' : 'transparent',
                        border: isActive ? '1px solid rgba(99, 102, 241, 0.35)' : '1px solid transparent',
                        color: isActive ? '#f8fafc' : '#94a3b8',
                        fontSize: '14px',
                        fontWeight: isActive ? 700 : 500,
                        cursor: 'pointer',
                        textAlign: 'left',
                        width: '100%'
                      }}
                    >
                      <Icon size={18} color={isActive ? '#06b6d4' : '#94a3b8'} />
                      <span style={{ flex: 1 }}>{item.label}</span>
                      {item.badge && (
                        <span style={{
                          fontSize: '9.5px',
                          fontWeight: 800,
                          padding: '2px 6px',
                          borderRadius: '4px',
                          background: 'rgba(6, 182, 212, 0.2)',
                          color: '#06b6d4'
                        }}>
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* User Info / Logout */}
        <div style={{ padding: '14px', borderTop: '1px solid rgba(255, 255, 255, 0.08)' }}>
          {user && (
            <div style={{ marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 10px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.07)' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                background: user.photoUrl ? 'transparent' : 'linear-gradient(135deg, #6366f1, #a855f7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 800,
                color: '#fff',
                flexShrink: 0,
                overflow: 'hidden'
              }}>
                {user.photoUrl
                  ? <img src={user.photoUrl} alt={user.name || 'User'} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', display: 'block' }} />
                  : (user.avatarText || user.name?.charAt(0) || 'U')
                }
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.name}</div>
                <div style={{ fontSize: '11px', color: '#06b6d4', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.plan || 'Pro Plan'}</div>
              </div>
            </div>
          )}
          <button
            onClick={() => { logout(); onClose(); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              padding: '10px',
              background: 'rgba(244, 63, 94, 0.12)',
              border: '1px solid rgba(244, 63, 94, 0.25)',
              borderRadius: '8px',
              color: '#f87171',
              width: '100%',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideDrawer { from { transform: translateX(-100%); } to { transform: translateX(0); } }
      `}</style>
    </div>
  );
};
