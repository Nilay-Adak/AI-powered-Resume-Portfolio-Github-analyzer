/**
 * ==========================================================================
 * CODEFOLIO AI - MICRO-INTERACTIONS, 3D TILT, SCROLLSPY, THEMES & TOASTS
 * ==========================================================================
 */

class AnimationController {
  constructor() {
    this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.init();
  }

  init() {
    this.initThemeSwitcher();
    this.init3DCardTilt();
    this.initScrollspy();
    this.initNavbarScroll();
    this.initMobileDrawer();
    this.initBackToTop();
    this.initStatCounters();
    this.initPricingToggle();
    this.initNewsletter();
  }

  // 1. 4 Types of Different Theme Color Options
  initThemeSwitcher() {
    const themeButtons = document.querySelectorAll('.theme-opt-btn');
    const savedTheme = localStorage.getItem('codefolio_theme') || 'cosmic';

    const applyTheme = (themeKey, notify = false) => {
      document.documentElement.setAttribute('data-theme', themeKey);
      localStorage.setItem('codefolio_theme', themeKey);

      themeButtons.forEach(btn => {
        if (btn.getAttribute('data-theme-val') === themeKey) {
          btn.classList.add('active');
        } else {
          btn.classList.remove('active');
        }
      });

      // Update WebGL Universe starfield and nebula colors
      if (window.universeEngine && typeof window.universeEngine.setTheme === 'function') {
        window.universeEngine.setTheme(themeKey);
      }

      if (notify && window.showToast) {
        const themeLabels = {
          'cosmic': '🌌 Cosmic Indigo Theme Active',
          'cyber': '💎 Cyber Cyan Theme Active',
          'supernova': '🔮 Supernova Magenta Theme Active',
          'solar': '⚡ Solar Amber Theme Active'
        };
        window.showToast(themeLabels[themeKey] || 'Theme Updated', 'info');
      }
    };

    // Apply initial theme
    applyTheme(savedTheme, false);

    themeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const themeKey = btn.getAttribute('data-theme-val');
        applyTheme(themeKey, true);
      });
    });
  }

  // 2. 3D Card Tilt with Dynamic Gloss Spotlight
  init3DCardTilt() {
    if (this.isReducedMotion || window.innerWidth <= 768) return;

    const cards = document.querySelectorAll('.glass-card, .dash-metric-card, .price-card');

    cards.forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const rotateX = ((y - centerY) / centerY) * -6;
        const rotateY = ((x - centerX) / centerX) * 6;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      });
    });
  }

  // 3. Scrollspy for Navbar
  initScrollspy() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    window.addEventListener('scroll', () => {
      const scrollY = window.pageYOffset;

      sections.forEach(current => {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - 120;
        const sectionId = current.getAttribute('id');

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
          navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${sectionId}` || link.getAttribute('href') === `/${sectionId.replace('-section', '')}`) {
              link.classList.add('active');
            }
          });
        }
      });
    });
  }

  // 4. Navbar Scrolled State
  initNavbarScroll() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
      if (window.scrollY > 40) {
        navbar.classList.add('scrolled');
      } else {
        navbar.classList.remove('scrolled');
      }
    });
  }

  // 5. Mobile Drawer Controller
  initMobileDrawer() {
    const openBtn = document.getElementById('mobile-menu-btn');
    const closeBtn = document.getElementById('drawer-close-btn');
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('drawer-backdrop');
    const links = document.querySelectorAll('.drawer-nav-link, .drawer-cta');

    const openDrawer = () => {
      drawer.classList.add('open');
      backdrop.classList.add('active');
      document.body.style.overflow = 'hidden';
    };

    const closeDrawer = () => {
      drawer.classList.remove('open');
      backdrop.classList.remove('active');
      document.body.style.overflow = '';
    };

    if (openBtn) openBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    links.forEach(link => link.addEventListener('click', closeDrawer));

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && drawer?.classList.contains('open')) {
        closeDrawer();
      }
    });
  }

  // 6. Back to Top Button
  initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
      if (window.scrollY > 500) {
        btn.classList.add('visible');
      } else {
        btn.classList.remove('visible');
      }
    });

    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 7. Section Statistics Counter Animation
  initStatCounters() {
    const statsSection = document.getElementById('about-section');
    if (!statsSection) return;

    let animated = false;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !animated) {
          animated = true;
          this.animateStatNumber('stat-ats', 0, 85, 1400, '', '+');
          this.animateStatNumber('stat-profiles', 0, 10, 1600, '', 'K+');
          this.animateStatNumber('stat-satisfaction', 0, 95, 1400, '', '%');
        }
      });
    }, { threshold: 0.3 });

    observer.observe(statsSection);
  }

  animateStatNumber(elementId, start, end, duration, prefix = '', suffix = '') {
    const el = document.getElementById(elementId);
    if (!el) return;

    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3);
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

  // 8. Pricing Monthly/Annual Toggle
  initPricingToggle() {
    const billingToggle = document.getElementById('pricing-toggle');
    const proPrice = document.getElementById('price-pro-val');
    const premiumPrice = document.getElementById('price-premium-val');
    const billingPeriodTexts = document.querySelectorAll('.price-period-label');

    if (!billingToggle) return;

    billingToggle.addEventListener('change', () => {
      const isAnnual = billingToggle.checked;
      if (isAnnual) {
        if (proPrice) proPrice.textContent = '$12';
        if (premiumPrice) premiumPrice.textContent = '$28';
        billingPeriodTexts.forEach(p => p.textContent = '/mo, billed annually');
        if (window.showToast) window.showToast('Annual billing applied (20% discount unlocked)', 'info');
      } else {
        if (proPrice) proPrice.textContent = '$15';
        if (premiumPrice) premiumPrice.textContent = '$35';
        billingPeriodTexts.forEach(p => p.textContent = '/mo');
      }
    });
  }

  // 9. Newsletter Subscription
  initNewsletter() {
    const form = document.getElementById('newsletter-form');
    if (!form) return;

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const email = input?.value || 'developer';
      if (window.showToast) {
        window.showToast(`Subscribed ${email} to Career Insights newsletter!`, 'success');
      }
      form.reset();
    });
  }
}

// Global Toast Dispatcher Function
window.showToast = function(message, type = 'info') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  
  const iconName = type === 'success' ? 'check-circle' : 'info';
  toast.innerHTML = `
    <i data-lucide="${iconName}" style="width: 18px; height: 18px; flex-shrink: 0;"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);
  if (window.lucide) {
    window.lucide.createIcons();
  }

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 4000);
};

// Global initialization
window.addEventListener('DOMContentLoaded', () => {
  window.animationController = new AnimationController();
});
