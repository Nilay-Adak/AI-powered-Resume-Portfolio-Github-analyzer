/**
 * ==========================================================================
 * CODEFOLIO AI - CORE APPLICATION BOOTSTRAPPER
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons safely on load
  if (window.lucide) {
    window.lucide.createIcons();
  }

  // Global Keyboard Shortcuts (Cmd+K / Ctrl+K opens quick scan or search)
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      const searchInput = document.getElementById('dash-search-input');
      const dashSection = document.getElementById('dashboard-section');
      if (searchInput && dashSection) {
        dashSection.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => searchInput.focus(), 400);
      } else if (window.modalManager) {
        window.modalManager.open('modal-quick-scan');
      }
    }
  });

  console.log('✨ Codefolio AI - 3D Real Moving Universe & Career Intelligence initialized.');
});
