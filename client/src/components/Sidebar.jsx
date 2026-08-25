/**
 * ==========================================================================
 * CODEFOLIO AI - RESPONSIVE SIDEBAR COMPONENT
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
  ChevronLeft,
  ChevronRight,
  Hexagon
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar = ({ activePage, setActivePage, collapsed, setCollapsed }) => {
  const { user, logout } = useAuth();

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
    <aside
      style={{
        width: collapsed ? '72px' : '260px',
        height: '100vh',
        background: 'rgba(6, 8, 18, 0.95)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        zIndex: 50,
        position: 'relative',
        flexShrink: 0
      }}
      className="desktop-sidebar"
    >
      {/* Brand Area */}
      <div style={{
        padding: collapsed ? '18px 0' : '18px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'space-between',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #06b6d4, #6366f1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#060812',
            flexShrink: 0
          }}>
            <Hexagon size={20} />
          </div>
          {!collapsed && (
            <div style={{ whiteSpace: 'nowrap' }}>
              <div style={{ fontSize: '16px', fontWeight: 800, color: '#f8fafc' }}>
                Codefolio<span style={{ color: '#06b6d4' }}>.AI</span>
              </div>
              <div style={{ fontSize: '10px', color: '#06b6d4', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#22c55e', display: 'inline-block' }}></span>
                <span>MongoDB + Groq</span>
              </div>
            </div>
          )}
        </div>

        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '6px',
            color: '#94a3b8',
            cursor: 'pointer',
            padding: '4px',
            display: collapsed ? 'none' : 'flex'
          }}
          title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      {/* Navigation Menu */}
      <nav style={{
        flex: 1,
        overflowY: 'auto',
        padding: '16px 10px',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
      }}>
        {navItems.map((group, gIdx) => (
          <div key={gIdx}>
            {!collapsed && (
              <div style={{
                fontSize: '10.5px',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.8px',
                color: '#64748b',
                padding: '0 10px 8px 10px'
              }}>
                {group.section}
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActivePage(item.id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: collapsed ? '12px 0' : '10px 14px',
                      justifyContent: collapsed ? 'center' : 'flex-start',
                      borderRadius: '10px',
                      background: isActive ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.18), rgba(168, 85, 247, 0.12))' : 'transparent',
                      border: isActive ? '1px solid rgba(99, 102, 241, 0.35)' : '1px solid transparent',
                      color: isActive ? '#f8fafc' : '#94a3b8',
                      cursor: 'pointer',
                      fontSize: '13.5px',
                      fontWeight: isActive ? 700 : 500,
                      transition: 'all 0.15s ease',
                      width: '100%',
                      textAlign: 'left'
                    }}
                    title={collapsed ? item.label : ''}
                  >
                    <Icon size={18} color={isActive ? '#06b6d4' : '#94a3b8'} style={{ flexShrink: 0 }} />
                    {!collapsed && (
                      <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.label}
                      </span>
                    )}
                    {!collapsed && item.badge && (
                      <span style={{
                        fontSize: '9.5px',
                        fontWeight: 800,
                        padding: '2px 6px',
                        borderRadius: '4px',
                        background: 'rgba(6, 182, 212, 0.2)',
                        color: '#06b6d4',
                        border: '1px solid rgba(6, 182, 212, 0.3)'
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
      </nav>

      {/* Sidebar Footer User Info */}
      <div style={{
        padding: '14px',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}>
        {!collapsed && user && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '8px 10px',
            background: 'rgba(255, 255, 255, 0.03)',
            borderRadius: '8px',
            border: '1px solid rgba(255, 255, 255, 0.06)'
          }}>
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
            <div style={{ flex: 1, minWidth: 0, lineHeight: 1.2 }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.name}
              </div>
              <div style={{ fontSize: '11px', color: '#06b6d4', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {user.role || 'Full Stack Engineer'}
              </div>
            </div>
          </div>
        )}

        <button
          onClick={logout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: collapsed ? '10px 0' : '8px 12px',
            justifyContent: collapsed ? 'center' : 'flex-start',
            background: 'rgba(244, 63, 94, 0.08)',
            border: '1px solid rgba(244, 63, 94, 0.2)',
            borderRadius: '8px',
            color: '#f87171',
            cursor: 'pointer',
            fontSize: '13px',
            fontWeight: 600,
            width: '100%'
          }}
          title="Sign Out"
        >
          <LogOut size={16} />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .desktop-sidebar {
            display: none !important;
          }
        }
      `}</style>
    </aside>
  );
};
