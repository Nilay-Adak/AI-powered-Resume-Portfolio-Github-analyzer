/**
 * ==========================================================================
 * CODEFOLIO AI - ROOT APPLICATION COMPONENT
 * Responsive Multi-Device Single Page Architecture
 * ==========================================================================
 */

import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { MobileDrawer } from './components/MobileDrawer';
import { Overview } from './pages/Overview';
import { ResumeAnalysis } from './pages/ResumeAnalysis';
import { GitHubInsights } from './pages/GitHubInsights';
import { CodingProfiles } from './pages/CodingProfiles';
import { PortfolioReview } from './pages/PortfolioReview';
import { AIChat } from './pages/AIChat';
import { AuditHistory } from './pages/AuditHistory';
import { CareerRoadmap } from './pages/CareerRoadmap';
import { MockInterview } from './pages/MockInterview';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { SkeletonLoader } from './components/SkeletonLoader';

export const App = () => {
  const { isAuthenticated, loading } = useAuth();
  const [activePage, setActivePage] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [authView, setAuthView] = useState('login'); // 'login' | 'register'

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#060812'
      }}>
        <div style={{ width: '320px', textAlign: 'center' }}>
          <SkeletonLoader count={2} height={80} />
        </div>
      </div>
    );
  }

  // Unauthenticated Flow
  if (!isAuthenticated) {
    if (authView === 'register') {
      return <Register onSwitchToLogin={() => setAuthView('login')} />;
    }
    return <Login onSwitchToRegister={() => setAuthView('register')} />;
  }

  // Page title mapping
  const titles = {
    overview: { title: 'Developer Command Center', subtitle: 'Real-time Career Intelligence & Readiness Overview' },
    resume: { title: 'ATS Resume Intelligence', subtitle: 'Keyword parsing, score benchmarking & Groq AI feedback' },
    github: { title: 'GitHub Signal & Velocity Auditor', subtitle: 'Public code commits, repositories, and technical signals' },
    coding: { title: 'Competitive Programming Sync', subtitle: 'LeetCode, Codeforces, and HackerRank problem solving' },
    portfolio: { title: 'Live Portfolio Auditor', subtitle: 'Lighthouse-style performance, accessibility, and UX review' },
    chat: { title: 'Groq AI Career Coach', subtitle: 'Conversational assistant with full MongoDB message persistence' },
    history: { title: 'MongoDB Audit Log', subtitle: 'Searchable, filterable history of all past analyses' },
    roadmap: { title: 'Strategic Career Roadmap', subtitle: 'Multi-phase milestones towards Staff / Principal level' },
    interview: { title: 'Mock Technical Interview', subtitle: 'Real-time engineering problem practice & AI evaluation' }
  };

  const currentTitle = titles[activePage] || titles.overview;

  const renderActivePage = () => {
    switch (activePage) {
      case 'overview': return <Overview onNavigate={setActivePage} />;
      case 'resume': return <ResumeAnalysis />;
      case 'github': return <GitHubInsights />;
      case 'coding': return <CodingProfiles />;
      case 'portfolio': return <PortfolioReview />;
      case 'chat': return <AIChat />;
      case 'history': return <AuditHistory onNavigate={setActivePage} />;
      case 'roadmap': return <CareerRoadmap />;
      case 'interview': return <MockInterview />;
      default: return <Overview onNavigate={setActivePage} />;
    }
  };

  return (
    <div className="app-layout">
      {/* Desktop / Tablet Sidebar */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />

      {/* Mobile Slide-Out Drawer */}
      <MobileDrawer
        isOpen={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        activePage={activePage}
        setActivePage={setActivePage}
      />

      {/* Main Content Area */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100vh', overflow: 'hidden' }}>
        <Navbar
          title={currentTitle.title}
          subtitle={currentTitle.subtitle}
          onOpenMobileMenu={() => setMobileDrawerOpen(true)}
        />

        <main className="main-content">
          {renderActivePage()}
        </main>
      </div>
    </div>
  );
};
