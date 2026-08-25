/**
 * ==========================================================================
 * CODEFOLIO AI - HISTORY CLIENT APPLICATION
 * Queries MongoDB Atlas /api/history endpoint with filters and pagination
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', async () => {
  if (!window.authManager || !window.authManager.requireAuth()) {
    return;
  }

  const container = document.getElementById('history-container');
  const typeFilter = document.getElementById('type-filter');
  const paginationControls = document.getElementById('pagination-controls');
  const prevBtn = document.getElementById('prev-page-btn');
  const nextBtn = document.getElementById('next-page-btn');
  const pageIndicator = document.getElementById('page-indicator');

  let currentPage = 1;
  let currentType = '';

  async function loadHistory(page = 1, type = '') {
    container.innerHTML = `
      <div style="text-align: center; padding: 60px 20px; color: #64748b;">
        <i data-lucide="loader-2" class="spin" style="width: 32px; height: 32px; margin-bottom: 12px;"></i>
        <p>Loading your analysis records from MongoDB...</p>
      </div>
    `;
    if (window.lucide) window.lucide.createIcons();

    try {
      const url = `/api/history?page=${page}&limit=10${type ? `&type=${type}` : ''}`;
      const res = await fetch(url, {
        headers: window.authManager.getAuthHeaders()
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        container.innerHTML = `<div style="text-align:center;padding:40px;color:#f43f5e;">⚠️ ${data.error || 'Failed to load history.'}</div>`;
        return;
      }

      renderList(data.data, data.pagination);
    } catch (err) {
      container.innerHTML = `<div style="text-align:center;padding:40px;color:#f43f5e;">⚠️ Error: ${err.message}</div>`;
    }
  }

  function renderList(items, pagination) {
    if (!items || items.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 80px 20px; background: rgba(255,255,255,0.02); border: 1px dashed rgba(255,255,255,0.08); border-radius: 16px;">
          <i data-lucide="folder-open" style="width: 44px; height: 44px; color: #64748b; margin-bottom: 12px;"></i>
          <h3 style="font-size: 16px; font-weight: 700; color: #f8fafc; margin-bottom: 6px;">No Analyses Found</h3>
          <p style="font-size: 13px; color: #94a3b8; margin-bottom: 18px;">Run a Resume, GitHub, Portfolio, or Coding Profile analysis from the dashboard.</p>
          <a href="dashboard.html" class="btn btn-primary btn-sm" style="display: inline-flex; align-items: center; gap: 6px; text-decoration: none;">
            <i data-lucide="plus" style="width: 14px; height: 14px;"></i>
            <span>Run New Audit</span>
          </a>
        </div>
      `;
      paginationControls.style.display = 'none';
      if (window.lucide) window.lucide.createIcons();
      return;
    }

    container.innerHTML = items.map(item => {
      const typeClass = `type-${item.type}`;
      const formattedDate = new Date(item.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      const scoreDisplay = getScoreDisplay(item);

      return `
        <div class="history-card" id="card-${item._id}">
          <div style="display: flex; align-items: center; gap: 16px; min-width: 0;">
            <span class="history-type-badge ${typeClass}">${item.type}</span>
            <div style="min-width: 0;">
              <h3 style="font-size: 15px; font-weight: 700; color: #f8fafc; margin: 0 0 4px 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
                ${item.title || `${item.type.toUpperCase()} Analysis`}
              </h3>
              <p style="font-size: 12px; color: #64748b; margin: 0;">Saved on ${formattedDate} • MongoDB Atlas</p>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 16px;">
            <div style="text-align: right;">
              <div style="font-size: 16px; font-weight: 800; color: #f8fafc;">${scoreDisplay}</div>
              <div style="font-size: 11px; color: #06b6d4;">Score / Signal</div>
            </div>
            <button onclick="deleteItem('${item._id}')" class="btn btn-glass-danger btn-sm" style="padding: 6px 10px;" title="Delete Record">
              <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
            </button>
          </div>
        </div>
      `;
    }).join('');

    if (window.lucide) window.lucide.createIcons();

    // Update pagination
    if (pagination && pagination.pages > 1) {
      paginationControls.style.display = 'flex';
      pageIndicator.textContent = `Page ${pagination.page} of ${pagination.pages}`;
      prevBtn.disabled = pagination.page <= 1;
      nextBtn.disabled = pagination.page >= pagination.pages;
    } else {
      paginationControls.style.display = 'none';
    }
  }

  function getScoreDisplay(item) {
    if (item.type === 'resume' && item.scores?.atsScore) return `${item.scores.atsScore}% ATS`;
    if (item.type === 'github' && item.scores?.githubScore) return `${item.scores.githubScore}/100`;
    if (item.type === 'portfolio' && item.scores?.portfolioScore) return `${item.scores.portfolioScore}/100`;
    if (item.type === 'coding' && item.scores?.codingScore) return `${item.scores.codingScore}%`;
    return 'Saved';
  }

  // Delete item
  window.deleteItem = async (id) => {
    if (!confirm('Are you sure you want to delete this analysis record from MongoDB?')) return;
    try {
      const res = await fetch(`/api/history/${id}`, {
        method: 'DELETE',
        headers: window.authManager.getAuthHeaders()
      });
      const data = await res.json();
      if (res.ok && data.success) {
        const card = document.getElementById(`card-${id}`);
        if (card) card.remove();
      } else {
        alert(data.error || 'Failed to delete record.');
      }
    } catch (e) {
      alert('Error deleting: ' + e.message);
    }
  };

  // Filter change
  typeFilter.addEventListener('change', (e) => {
    currentType = e.target.value;
    currentPage = 1;
    loadHistory(currentPage, currentType);
  });

  // Pagination buttons
  prevBtn.addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      loadHistory(currentPage, currentType);
    }
  });

  nextBtn.addEventListener('click', () => {
    currentPage++;
    loadHistory(currentPage, currentType);
  });

  // Initial load
  loadHistory(currentPage, currentType);
});
