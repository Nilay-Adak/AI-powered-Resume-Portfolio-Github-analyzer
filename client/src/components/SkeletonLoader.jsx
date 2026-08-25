/**
 * ==========================================================================
 * CODEFOLIO AI - SKELETON LOADER COMPONENT
 * ==========================================================================
 */

import React from 'react';

export const SkeletonLoader = ({ count = 3, height = 60 }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          style={{
            height: `${height}px`,
            width: '100%',
            background: 'linear-gradient(90deg, rgba(255,255,255,0.03) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.03) 75%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.8s infinite',
            borderRadius: '12px',
            border: '1px solid rgba(255,255,255,0.04)'
          }}
        />
      ))}
      <style>{`
        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
};
