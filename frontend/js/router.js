/**
 * ==========================================================================
 * CODEFOLIO AI - CLIENT-SIDE ROUTER & AUTH REDIRECTION DISPATCHER
 * ==========================================================================
 */

class AppRouter {
  constructor() {
    this.routes = {
      // Main Sections
      '/': () => this.scrollTo('hero-section'),
      '#home': () => this.scrollTo('hero-section'),
      '/features': () => this.scrollTo('features-section'),
      '#features': () => this.scrollTo('features-section'),
      '/about': () => this.scrollTo('about-section'),
      '#about': () => this.scrollTo('about-section'),
      '/pricing': () => this.scrollTo('pricing-section'),
      '#pricing': () => this.scrollTo('pricing-section'),

      // Dedicated Auth & Dashboard Pages
      '/login': () => window.location.href = '/login.html',
      '/register': () => window.location.href = '/register.html',
      '/forgot-password': () => window.location.href = '/forgot-password.html',
      '/dashboard': () => window.location.href = '/dashboard.html',
      '/dashboard/*': () => window.location.href = '/dashboard.html',

      // Modals on Landing Page
      '/demo': () => window.modalManager?.open('modal-demo'),
      '/quick-scan': () => window.modalManager?.open('modal-quick-scan'),

      // Features
      '/resume-analysis': () => {
        if (window.authManager?.isAuthenticated()) {
          window.location.href = '/dashboard.html#resume-analysis';
        } else {
          window.modalManager?.open('modal-feature-resume');
        }
      },
      '/github-insights': () => {
        if (window.authManager?.isAuthenticated()) {
          window.location.href = '/dashboard.html#github-insights';
        } else {
          window.modalManager?.open('modal-feature-github');
        }
      },
      '/portfolio-review': () => {
        if (window.authManager?.isAuthenticated()) {
          window.location.href = '/dashboard.html#portfolio-review';
        } else {
          window.modalManager?.open('modal-feature-portfolio');
        }
      },
      '/coding-profiles': () => {
        if (window.authManager?.isAuthenticated()) {
          window.location.href = '/dashboard.html#coding-profiles';
        } else {
          window.modalManager?.open('modal-feature-coding');
        }
      },
      '/career-roadmap': () => {
        if (window.authManager?.isAuthenticated()) {
          window.location.href = '/dashboard.html#career-roadmap';
        } else {
          window.modalManager?.open('modal-feature-roadmap');
        }
      },
      '/ai-tools': () => {
        if (window.authManager?.isAuthenticated()) {
          window.location.href = '/dashboard.html#ai-tools';
        } else {
          window.modalManager?.open('modal-feature-coach');
        }
      },

      // Checkout
      '/checkout': (params) => {
        const plan = params?.plan || 'pro';
        const select = document.getElementById('checkout-plan-select');
        if (select) select.value = plan;
        window.modalManager?.open('modal-checkout');
      },

      // Company & Legal
      '/careers': () => window.modalManager?.open('modal-careers'),
      '/contact': () => window.modalManager?.open('modal-contact'),
      '/security': () => window.modalManager?.open('modal-security'),
      '/privacy': () => window.modalManager?.open('modal-privacy'),
      '/terms': () => window.modalManager?.open('modal-terms'),
      '/cookies': () => window.modalManager?.open('modal-cookies')
    };

    this.init();
  }

  init() {
    this.interceptLinks();
  }

  interceptLinks() {
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a');
      if (!link) return;

      const href = link.getAttribute('href');
      if (!href) return;

      if (href.endsWith('.html')) return; // Allow natural HTML navigation

      if (href.startsWith('/') || href.startsWith('#')) {
        const [pathname, search] = href.split('?');
        if (this.routes[pathname]) {
          e.preventDefault();
          const params = new URLSearchParams(search);
          this.routes[pathname](Object.fromEntries(params.entries()));
        }
      }
    });
  }

  scrollTo(sectionId) {
    const el = document.getElementById(sectionId);
    if (el) {
      const offset = 80;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = el.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  }
}

// Global initialization
window.addEventListener('DOMContentLoaded', () => {
  window.appRouter = new AppRouter();
});
