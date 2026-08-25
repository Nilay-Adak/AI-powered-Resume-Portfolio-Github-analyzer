/**
 * ==========================================================================
 * CODEFOLIO AI - AI CAREER CHAT PAGE
 * Powered strictly by Groq AI API & MongoDB Atlas Conversation History
 * ==========================================================================
 */

import React, { useState, useEffect, useRef } from 'react';
import { Send, Bot, User as UserIcon, Trash2, Sparkles, RefreshCw } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export const AIChat = () => {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const sessionId = `session_${user?.id || 'default'}`;

  // Load chat history from MongoDB on mount
  useEffect(() => {
    const loadHistory = async () => {
      const res = await api.getChatHistory(sessionId);
      if (res.ok && res.data.success && Array.isArray(res.data.data)) {
        if (res.data.data.length > 0) {
          setMessages(res.data.data);
        } else {
          // Default initial greeting
          setMessages([
            {
              role: 'assistant',
              content: `Hello ${user?.name || 'Developer'}! I am your **Codefolio AI Career & Technical Coach**, powered by Groq's high-speed AI engine and backed by your MongoDB profile intelligence.\n\nHow can I help you today?\n• Optimize your resume for FAANG / Tier-1 companies\n• Prepare for a Staff System Design interview\n• Review high-signal open-source project ideas\n• Formulate a personalized career roadmap`
            }
          ]);
        }
      }
    };
    loadHistory();
  }, [sessionId, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput('');

    // Append user message immediately
    const userMsg = { role: 'user', content: userText, createdAt: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await api.sendChatMessage({
        message: userText,
        sessionId
      });

      if (res.ok && res.data.success) {
        setMessages((prev) => [...prev, { role: 'assistant', content: res.data.data.content, createdAt: res.data.data.createdAt }]);
      } else {
        showToast(res.data.error || 'Failed to get AI response', 'error');
        setMessages((prev) => [...prev, { role: 'assistant', content: `⚠️ ${res.data.error || 'AI temporarily unavailable. Please try again.'}` }]);
      }
    } catch (err) {
      showToast('Network error connecting to AI', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Clear all conversation history?')) return;
    const res = await api.clearChatHistory(sessionId);
    if (res.ok) {
      setMessages([
        {
          role: 'assistant',
          content: 'Conversation history cleared. How can I assist your engineering goals today?'
        }
      ]);
      showToast('Conversation cleared', 'info');
    }
  };

  const handleQuickPrompt = (prompt) => {
    setInput(prompt);
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: 'calc(100vh - 120px)',
      background: 'rgba(255, 255, 255, 0.02)',
      borderRadius: '16px',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      overflow: 'hidden'
    }}>
      {/* Chat Header Bar */}
      <div style={{
        padding: '14px 20px',
        borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'rgba(6, 8, 18, 0.6)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#060812'
          }}>
            <Bot size={18} />
          </div>
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#f8fafc' }}>Codefolio AI Coach</div>
            <div style={{ fontSize: '11px', color: '#06b6d4' }}>Groq AI API • Persisted in MongoDB Atlas</div>
          </div>
        </div>

        <button onClick={handleClear} className="btn btn-danger btn-sm" title="Clear Conversation">
          <Trash2 size={14} />
          <span className="hide-on-mobile">Clear</span>
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        gap: '14px'
      }}>
        {messages.map((m, idx) => {
          const isUser = m.role === 'user';
          return (
            <div
              key={idx}
              style={{
                display: 'flex',
                gap: '10px',
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                maxWidth: '85%',
                flexDirection: isUser ? 'row-reverse' : 'row'
              }}
            >
              <div style={{
                width: '30px',
                height: '30px',
                borderRadius: '8px',
                background: isUser ? 'linear-gradient(135deg, #6366f1, #a855f7)' : 'linear-gradient(135deg, #06b6d4, #3b82f6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '11px',
                fontWeight: 800,
                color: isUser ? '#fff' : '#060812',
                flexShrink: 0
              }}>
                {isUser ? (user?.name?.charAt(0) || 'U') : <Bot size={16} />}
              </div>

              <div style={{
                padding: '12px 16px',
                borderRadius: '12px',
                background: isUser ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.25), rgba(168, 85, 247, 0.25))' : 'rgba(255, 255, 255, 0.04)',
                border: isUser ? '1px solid rgba(168, 85, 247, 0.3)' : '1px solid rgba(255, 255, 255, 0.08)',
                color: '#f8fafc',
                fontSize: '13.5px',
                lineHeight: 1.6,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word'
              }}>
                {m.content}
              </div>
            </div>
          );
        })}

        {loading && (
          <div style={{ display: 'flex', gap: '10px', alignSelf: 'flex-start', alignItems: 'center' }}>
            <div style={{
              width: '30px',
              height: '30px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#060812'
            }}>
              <Bot size={16} />
            </div>
            <div style={{
              padding: '10px 16px',
              borderRadius: '12px',
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              gap: '6px'
            }}>
              <span className="pulse" style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#06b6d4' }}></span>
              <span className="pulse" style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#06b6d4', animationDelay: '0.2s' }}></span>
              <span className="pulse" style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#06b6d4', animationDelay: '0.4s' }}></span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Chips */}
      <div style={{
        padding: '8px 16px',
        display: 'flex',
        gap: '8px',
        overflowX: 'auto',
        borderTop: '1px solid rgba(255, 255, 255, 0.06)'
      }}>
        {[
          'How to optimize bullet points for ATS match?',
          'Senior to Staff Engineer promotion roadmap',
          'Explain high-throughput cache stampede solutions',
          'What makes an open-source project stand out?'
        ].map((prompt, pIdx) => (
          <button
            key={pIdx}
            type="button"
            onClick={() => handleQuickPrompt(prompt)}
            style={{
              background: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '999px',
              padding: '4px 12px',
              fontSize: '11.5px',
              color: '#94a3b8',
              cursor: 'pointer',
              whiteSpace: 'nowrap'
            }}
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Box */}
      <form onSubmit={handleSend} style={{
        padding: '14px 20px',
        borderTop: '1px solid rgba(255, 255, 255, 0.08)',
        display: 'flex',
        gap: '10px',
        background: 'rgba(6, 8, 18, 0.8)'
      }}>
        <input
          type="text"
          className="input-field"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask anything about your technical career, resume, interviews, or architecture..."
          disabled={loading}
        />
        <button type="submit" className="btn btn-primary" disabled={loading || !input.trim()}>
          {loading ? <RefreshCw size={16} className="spin" /> : <Send size={16} />}
        </button>
      </form>
    </div>
  );
};
