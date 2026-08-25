/**
 * ==========================================================================
 * CODEFOLIO AI - RESPONSIVE TOP NAVBAR
 * ==========================================================================
 */

import React from 'react';
import { Menu, Sparkles, User as UserIcon, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar = ({ title, subtitle, onOpenMobileMenu }) => {
  const { user } = useAuth();

  return (
    <header style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '16px 24px',
      borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
      background: 'rgba(6, 8, 18, 0.75)',
      backdropFilter: 'blur(16px)',
      position: 'sticky',
      top: 0,
      zIndex: 40
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <button
          onClick={onOpenMobileMenu}
          className="mobile-menu-btn"
          style={{
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            color: '#f8fafc',
            padding: '6px',
            cursor: 'pointer',
            display: 'none'
          }}
          aria-label="Open Navigation Menu"
        >
          <Menu size={20} />
        </button>

        <div>
          <h1 style={{ fontSize: '18px', fontWeight: 800, color: '#f8fafc', margin: 0, lineHeight: 1.2 }}>
            {title || 'Dashboard'}
          </h1>
          {subtitle && (
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '4px 10px',
          borderRadius: '999px',
          background: 'rgba(6, 182, 212, 0.12)',
          border: '1px solid rgba(6, 182, 212, 0.25)',
          fontSize: '11.5px',
          fontWeight: 700,
          color: '#06b6d4'
        }}>
          <Sparkles size={13} />
          <span className="hide-on-mobile">Groq AI Active</span>
        </div>

        {user && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '4px 8px 4px 4px',
            borderRadius: '999px',
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.08)'
          }}>
            <div style={{
              width: '28px',
              height: '28px',
              borderRadius: '50%',
              background: user.photoUrl ? 'transparent' : 'linear-gradient(135deg, #6366f1, #a855f7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '11px',
              fontWeight: 800,
              color: '#fff',
              overflow: 'hidden',
              flexShrink: 0
            }}>
              {user.photoUrl
                ? <img src={user.photoUrl} alt={user.name || 'User'} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', display: 'block' }} />
                : (user.avatarText || user.name?.charAt(0) || 'U')
              }
            </div>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#f8fafc', paddingRight: '4px' }} className="hide-on-mobile">
              {user.name}
            </span>
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 768px) {
          .mobile-menu-btn {
            display: flex !important;
          }
          .hide-on-mobile {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
};
