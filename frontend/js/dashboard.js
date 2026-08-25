/**
 * ==========================================================================
 * CODEFOLIO AI - CONTROL CENTER / DASHBOARD PREVIEW LOGIC
 * ==========================================================================
 */

class DashboardController {
  constructor() {
    this.currentTab = 'overview';
    this.chartPeriod = '6m';
    this.countersAnimated = false;
    this.radarData = {
      frontend: { name: 'Frontend', score: 94, peer: 78, tip: 'Exceptional component architecture & performance.' },
      backend: { name: 'Backend', score: 88, peer: 80, tip: 'Strong API design; add more distributed caching.' },
      devops: { name: 'DevOps', score: 76, peer: 68, tip: 'Implement automated CI/CD pipeline tests.' },
      databases: { name: 'Databases', score: 82, peer: 72, tip: 'High SQL query optimization; expand NoSQL index tuning.' },
      testing: { name: 'Testing', score: 79, peer: 70, tip: 'Increase end-to-end coverage to 85%+.' },
      architecture: { name: 'Architecture', score: 85, peer: 74, tip: 'Strong domain modeling & microservice principles.' }
    };

    this.chartData = {
      '6m': {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        user: [62, 68, 74, 81, 88, 92],
        peer: [55, 58, 60, 62, 64, 66]
      },
      '12m': {
        labels: ['Jul', 'Sep', 'Nov', 'Jan', 'Mar', 'Jun'],
        user: [45, 52, 60, 72, 84, 92],
        peer: [48, 51, 54, 58, 62, 66]
      },
      'ytd': {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
        user: [70, 75, 80, 84, 89, 92],
        peer: [60, 61, 62, 64, 65, 66]
      }
    };

    this.init();
  }

  init() {
    this.bindSidebarNavigation();
    this.bindChartControls();
    this.bindSearchAndNotifications();
    this.initInteractiveRadar();
    this.renderLineChart('6m');
    this.observeDashboardVisibility();
  }

  // 1. Sidebar Tab Switching
  bindSidebarNavigation() {
    const navButtons = document.querySelectorAll('.dash-nav-btn');
    const headerTitle = document.getElementById('dash-active-title');

    navButtons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const tabKey = btn.getAttribute('data-tab');
        if (!tabKey) return;

        // Update active tab button
        navButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Update active view
        const tabViews = document.querySelectorAll('.dash-tab-view');
        tabViews.forEach(view => {
          view.classList.remove('active');
          if (view.id === `dash-view-${tabKey}`) {
            view.classList.add('active');
          }
        });

        // Update header title
        if (headerTitle) {
          const titleMap = {
            'overview': 'Overview & Intelligence Control',
            'resume': 'Resume Intelligence & ATS Matcher',
            'github': 'GitHub Engineering Signal Analyzer',
            'portfolio': 'Portfolio & Project Impact Review',
            'growth': 'Career Growth Roadmap & Benchmarks',
            'radar': 'Technical Skills Matrix & Gaps',
            'settings': 'Workspace Preferences & Integrations'
          };
          headerTitle.textContent = titleMap[tabKey] || 'Overview';
        }

        this.currentTab = tabKey;
      });
    });
  }

  // 2. Chart Period Controls
  bindChartControls() {
    const periodButtons = document.querySelectorAll('.chart-period-btn');
    periodButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        periodButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const period = btn.getAttribute('data-period') || '6m';
        this.renderLineChart(period);
      });
    });
  }

  renderLineChart(period) {
    const data = this.chartData[period] || this.chartData['6m'];
    const userPoints = data.user;
    const peerPoints = data.peer;
    const labels = data.labels;

    const svg = document.getElementById('dash-growth-chart-svg');
    const labelsContainer = document.getElementById('chart-x-labels');
    if (!svg) return;

    // Render X-axis labels
    if (labelsContainer) {
      labelsContainer.innerHTML = labels.map(l => `<span>${l}</span>`).join('');
    }

    // Convert values (0-100) to SVG coordinates (0-100x100 space, inverted Y)
    // X positions: 0%, 20%, 40%, 60%, 80%, 100%
    const step = 100 / (userPoints.length - 1);
    
    let userPathD = '';
    let peerPathD = '';
    let circlesHtml = '';

    userPoints.forEach((val, i) => {
      const x = i * step;
      const y = 100 - val; // Invert for SVG
      if (i === 0) {
        userPathD += `M ${x},${y}`;
      } else {
        // Smooth cubic bezier curve
        const prevX = (i - 1) * step;
        const prevY = 100 - userPoints[i - 1];
        const cpX1 = prevX + step * 0.5;
        const cpX2 = x - step * 0.5;
        userPathD += ` C ${cpX1},${prevY} ${cpX2},${y} ${x},${y}`;
      }

      // Add interactive hover data point for user curve
      circlesHtml += `
        <circle class="chart-point" cx="${x}" cy="${y}" r="3.5"
                data-month="${labels[i]}" data-user="${val}" data-peer="${peerPoints[i]}"
                style="cursor: pointer; fill: #030712; stroke: #6366f1; stroke-width: 2px; transition: r 0.2s;" />
      `;
    });

    peerPoints.forEach((val, i) => {
      const x = i * step;
      const y = 100 - val;
      if (i === 0) {
        peerPathD += `M ${x},${y}`;
      } else {
        const prevX = (i - 1) * step;
        const prevY = 100 - peerPoints[i - 1];
        const cpX1 = prevX + step * 0.5;
        const cpX2 = x - step * 0.5;
        peerPathD += ` C ${cpX1},${prevY} ${cpX2},${y} ${x},${y}`;
      }
    });

    svg.innerHTML = `
      <!-- Peer Average Curve (Dashed) -->
      <path d="${peerPathD}" fill="none" stroke="rgba(255, 255, 255, 0.25)" stroke-width="2" stroke-dasharray="4 4" />
      <!-- User Profile Curve (Glowing Indigo/Cyan) -->
      <path d="${userPathD}" fill="none" stroke="url(#chartLineGrad)" stroke-width="3" stroke-linecap="round" />
      <defs>
        <linearGradient id="chartLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#6366f1" />
          <stop offset="50%" stop-color="#a855f7" />
          <stop offset="100%" stop-color="#22d3ee" />
        </linearGradient>
      </defs>
      <!-- Interactive Points -->
      ${circlesHtml}
    `;

    // Bind Hover Tooltip
    this.bindChartPointTooltips();
  }

  bindChartPointTooltips() {
    const points = document.querySelectorAll('.chart-point');
    const tooltip = document.getElementById('chart-hover-tooltip');
    const container = document.querySelector('.line-chart-container');
    if (!tooltip || !container) return;

    points.forEach(point => {
      point.addEventListener('mouseenter', (e) => {
        const month = point.getAttribute('data-month');
        const user = point.getAttribute('data-user');
        const peer = point.getAttribute('data-peer');

        point.setAttribute('r', '5.5');
        point.style.stroke = '#22d3ee';

        tooltip.innerHTML = `
          <div style="font-weight: 700; color: #f8fafc; margin-bottom: 4px;">${month} Signal Score</div>
          <div style="display: flex; gap: 8px; justify-content: space-between;">
            <span style="color: #a5b4fc;">Your Score:</span>
            <strong style="color: #22d3ee;">${user}/100</strong>
          </div>
          <div style="display: flex; gap: 8px; justify-content: space-between;">
            <span style="color: #94a3b8;">Peer Avg:</span>
            <strong style="color: #cbd5e1;">${peer}/100</strong>
          </div>
        `;

        const rect = container.getBoundingClientRect();
        const pointRect = point.getBoundingClientRect();
        const left = pointRect.left - rect.left + pointRect.width / 2;
        const top = pointRect.top - rect.top;

        tooltip.style.left = `${left}px`;
        tooltip.style.top = `${top}px`;
        tooltip.classList.add('visible');
      });

      point.addEventListener('mouseleave', () => {
        point.setAttribute('r', '3.5');
        point.style.stroke = '#6366f1';
        tooltip.classList.remove('visible');
      });
    });
  }

  // 3. Interactive Radar Chart
  initInteractiveRadar() {
    const radarNodes = document.querySelectorAll('.radar-node');
    const radarTip = document.getElementById('radar-detail-popover');
    if (!radarNodes.length || !radarTip) return;

    radarNodes.forEach(node => {
      node.addEventListener('mouseenter', (e) => {
        const skillKey = node.getAttribute('data-skill');
        const info = this.radarData[skillKey];
        if (!info) return;

        radarTip.innerHTML = `
          <div style="font-weight: 700; color: #f8fafc; font-size: 13px; margin-bottom: 2px;">${info.name} Matrix</div>
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 4px;">
            <span style="color: #22d3ee;">Your Score: <strong>${info.score}/100</strong></span>
            <span style="color: #94a3b8;">Benchmark: ${info.peer}/100</span>
          </div>
          <p style="font-size: 11.5px; color: #a5b4fc; line-height: 1.4;">${info.tip}</p>
        `;
        radarTip.style.display = 'block';
      });

      node.addEventListener('mouseleave', () => {
        radarTip.style.display = 'none';
      });
    });
  }

  // 4. Search & Notifications Dropdown
  bindSearchAndNotifications() {
    const notifBtn = document.getElementById('dash-notif-btn');
    const notifPanel = document.getElementById('dash-notif-panel');
    const markReadBtn = document.getElementById('mark-all-read-btn');
    const notifBadge = document.querySelector('.dash-icon-btn .badge-dot');

    if (notifBtn && notifPanel) {
      notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifPanel.classList.toggle('active');
      });

      document.addEventListener('click', (e) => {
        if (!notifPanel.contains(e.target) && !notifBtn.contains(e.target)) {
          notifPanel.classList.remove('active');
        }
      });
    }

    if (markReadBtn && notifBadge) {
      markReadBtn.addEventListener('click', () => {
        notifBadge.style.display = 'none';
        if (window.showToast) {
          window.showToast('All notifications marked as read', 'info');
        }
      });
    }

    // Dashboard Search Input
    const searchInput = document.getElementById('dash-search-input');
    if (searchInput) {
      searchInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const query = searchInput.value.trim();
          if (query) {
            if (window.showToast) {
              window.showToast(`Searching profile intelligence for "${query}"...`, 'info');
            }
          }
        }
      });
    }
  }

  // 5. Trigger animated counters when dashboard scrolls into view
  observeDashboardVisibility() {
    const dashSection = document.getElementById('dashboard-section');
    if (!dashSection) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !this.countersAnimated) {
          this.animateDashboardMetrics();
          this.countersAnimated = true;
        }
      });
    }, { threshold: 0.25 });

    observer.observe(dashSection);
  }

  animateDashboardMetrics() {
    // ATS Score Counter (0 -> 92)
    const atsCounter = document.getElementById('ats-score-counter');
    const gaugeCircle = document.getElementById('ats-gauge-circle');
    if (atsCounter) {
      this.animateNumber(atsCounter, 0, 92, 1400);
    }
    if (gaugeCircle) {
      // 2 * PI * 16 = ~100.5
      // 92% progress => offset = 100.5 * (1 - 0.92) = ~8
      gaugeCircle.style.strokeDashoffset = '8';
    }

    // Market Benchmark Counter ($0 -> $145)
    const marketCounter = document.getElementById('market-benchmark-counter');
    if (marketCounter) {
      this.animateNumber(marketCounter, 0, 145, 1600, '$', 'k');
    }
  }

  animateNumber(el, start, end, duration, prefix = '', suffix = '') {
    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease-out cubic
      const current = Math.floor(start + (end - start) * easeProgress);
      el.textContent = `${prefix}${current}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${prefix}${end}${suffix}`;
      }
    };
    requestAnimationFrame(step);
  }
}

// Global initialization
window.addEventListener('DOMContentLoaded', () => {
  window.dashboardController = new DashboardController();
});
