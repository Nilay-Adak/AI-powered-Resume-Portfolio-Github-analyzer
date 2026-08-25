/**
 * ==========================================================================
 * CODEFOLIO AI - CHAT CLIENT APPLICATION
 * Interfaces with backend Groq AI Chat endpoints & persists to MongoDB
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', async () => {
  // Auth guard
  if (!window.authManager || !window.authManager.requireAuth()) {
    return;
  }

  const currentUser = window.authManager.getCurrentUser();
  const chatMessages = document.getElementById('chat-messages');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const submitBtn = document.getElementById('chat-submit-btn');
  const clearBtn = document.getElementById('clear-chat-btn');

  const sessionId = 'session_' + (currentUser.id || 'default');

  // Auto-resize textarea
  chatInput.addEventListener('input', () => {
    chatInput.style.height = 'auto';
    chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px';
  });

  // Enter to send (Shift+Enter for newline)
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      chatForm.dispatchEvent(new Event('submit'));
    }
  });

  // Load chat history from MongoDB on startup
  async function loadHistory() {
    try {
      const res = await fetch(`/api/chat/history?sessionId=${encodeURIComponent(sessionId)}`, {
        headers: window.authManager.getAuthHeaders()
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          chatMessages.innerHTML = '';
          json.data.forEach(msg => {
            appendMessage(msg.role, msg.content, false);
          });
          scrollToBottom();
        }
      }
    } catch (e) {
      console.warn('Could not load chat history:', e.message);
    }
  }

  function appendMessage(role, content, animate = true) {
    const isUser = role === 'user';
    const bubble = document.createElement('div');
    bubble.className = `message-bubble ${isUser ? 'user' : 'assistant'}`;

    const userInitial = (currentUser?.name || 'U').charAt(0).toUpperCase();

    bubble.innerHTML = `
      <div class="msg-avatar ${isUser ? 'user-avatar' : 'ai-avatar'}">
        ${isUser ? userInitial : '<i data-lucide="bot" style="width: 16px; height: 16px;"></i>'}
      </div>
      <div class="msg-content">${formatMarkdown(content)}</div>
    `;

    chatMessages.appendChild(bubble);
    if (window.lucide) window.lucide.createIcons({ el: bubble });
    if (animate) scrollToBottom();
    return bubble;
  }

  function appendTypingIndicator() {
    const bubble = document.createElement('div');
    bubble.className = 'message-bubble assistant typing-bubble';
    bubble.innerHTML = `
      <div class="msg-avatar ai-avatar">
        <i data-lucide="bot" style="width: 16px; height: 16px;"></i>
      </div>
      <div class="msg-content">
        <div class="typing-indicator">
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
          <div class="typing-dot"></div>
        </div>
      </div>
    `;
    chatMessages.appendChild(bubble);
    if (window.lucide) window.lucide.createIcons({ el: bubble });
    scrollToBottom();
    return bubble;
  }

  function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }

  function formatMarkdown(text) {
    if (!text) return '';
    // Basic markdown sanitization + styling
    let formatted = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    // Bold
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    // Bullet lists
    formatted = formatted.replace(/^•\s+(.*)$/gm, '<li>$1</li>');
    formatted = formatted.replace(/^-\s+(.*)$/gm, '<li>$1</li>');
    // Code blocks
    formatted = formatted.replace(/```([\s\S]*?)```/g, '<pre style="background:rgba(0,0,0,0.4);padding:10px;border-radius:8px;overflow-x:auto;font-family:JetBrains Mono,monospace;"><code>$1</code></pre>');
    // Inline code
    formatted = formatted.replace(/`([^`]+)`/g, '<code style="background:rgba(255,255,255,0.08);padding:2px 6px;border-radius:4px;font-family:JetBrains Mono,monospace;">$1</code>');

    return formatted;
  }

  // Submit message
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;

    // Reset input
    chatInput.value = '';
    chatInput.style.height = 'auto';
    submitBtn.disabled = true;

    // Append user message to UI
    appendMessage('user', text);

    // Append typing indicator
    const typingIndicator = appendTypingIndicator();

    try {
      const res = await fetch('/api/chat/message', {
        method: 'POST',
        headers: window.authManager.getAuthHeaders(),
        body: JSON.stringify({ message: text, sessionId })
      });

      typingIndicator.remove();

      const data = await res.json();
      if (!res.ok || !data.success) {
        appendMessage('assistant', `⚠️ ${data.error || 'Could not get response from AI. Please try again.'}`);
      } else {
        appendMessage('assistant', data.data.content);
      }
    } catch (err) {
      typingIndicator.remove();
      appendMessage('assistant', `⚠️ Network error: ${err.message}`);
    } finally {
      submitBtn.disabled = false;
      chatInput.focus();
    }
  });

  // Clear chat
  if (clearBtn) {
    clearBtn.addEventListener('click', async () => {
      if (!confirm('Clear all conversation history?')) return;
      try {
        await fetch(`/api/chat/history/${encodeURIComponent(sessionId)}`, {
          method: 'DELETE',
          headers: window.authManager.getAuthHeaders()
        });
        chatMessages.innerHTML = '';
        appendMessage('assistant', 'Conversation cleared. How can I assist your engineering goals today?');
      } catch (e) {
        alert('Could not clear history: ' + e.message);
      }
    });
  }

  // Global helper for quick chips
  window.sendQuickPrompt = (promptText) => {
    chatInput.value = promptText;
    chatInput.focus();
    chatForm.dispatchEvent(new Event('submit'));
  };

  // Initial load
  await loadHistory();
});
