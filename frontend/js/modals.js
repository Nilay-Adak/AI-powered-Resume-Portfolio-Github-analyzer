/**
 * ==========================================================================
 * CODEFOLIO AI - UNIVERSAL MODAL & INTERACTIVE WORKFLOW MANAGER
 * ==========================================================================
 */

class ModalManager {
  constructor() {
    this.activeModal = null;
    this.init();
  }

  init() {
    this.bindGlobalTriggers();
    this.bindEscapeKey();
    this.bindClickOutside();
    this.initQuickScanEngine();
    this.initCheckoutWorkflow();
    this.initDemoTabs();
    this.initAuthToggle();
    this.initWaitlistForms();
    this.initContactForm();
  }

  // Open a modal by ID
  open(modalId) {
    const modal = document.getElementById(modalId);
    if (!modal) {
      console.warn(`Modal #${modalId} not found`);
      return;
    }

    // Close any currently open modal first
    if (this.activeModal && this.activeModal !== modal) {
      this.close(this.activeModal.id);
    }

    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    this.activeModal = modal;

    // Focus on first input if available
    const firstInput = modal.querySelector('input:not([type="hidden"]), button.btn-primary');
    if (firstInput) {
      setTimeout(() => firstInput.focus(), 150);
    }
  }

  // Close a modal by ID or currently active modal
  close(modalId = null) {
    const modal = modalId ? document.getElementById(modalId) : this.activeModal;
    if (!modal) return;

    modal.classList.remove('active');
    document.body.style.overflow = '';
    if (this.activeModal === modal) {
      this.activeModal = null;
    }
  }

  // Global trigger listeners
  bindGlobalTriggers() {
    // Buttons with data-modal-target
    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-modal-target]');
      if (trigger) {
        e.preventDefault();
        const targetId = trigger.getAttribute('data-modal-target');
        this.open(targetId);
      }

      // Close buttons
      const closeBtn = e.target.closest('[data-modal-close]');
      if (closeBtn) {
        e.preventDefault();
        const modal = closeBtn.closest('.modal-overlay');
        if (modal) this.close(modal.id);
      }
    });
  }

  bindEscapeKey() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.activeModal) {
        this.close();
      }
    });
  }

  bindClickOutside() {
    document.addEventListener('click', (e) => {
      if (this.activeModal && e.target === this.activeModal) {
        this.close();
      }
    });
  }

  // 1. Quick-Scan AI Analysis Simulation Engine
  initQuickScanEngine() {
    const scanForm = document.getElementById('quick-scan-form');
    const dropzone = document.getElementById('resume-dropzone');
    const fileInput = document.getElementById('resume-file-input');
    const startScanBtn = document.getElementById('start-scan-btn');
    const scanProgressBox = document.getElementById('scan-progress-box');
    const scanResultBox = document.getElementById('scan-result-box');

    if (!scanForm) return;

    // Dropzone interaction
    if (dropzone && fileInput) {
      dropzone.addEventListener('click', () => fileInput.click());
      
      ['dragenter', 'dragover'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
          e.preventDefault();
          dropzone.classList.add('dragover');
        });
      });

      ['dragleave', 'drop'].forEach(eventName => {
        dropzone.addEventListener(eventName, (e) => {
          e.preventDefault();
          dropzone.classList.remove('dragover');
        });
      });

      dropzone.addEventListener('drop', (e) => {
        if (e.dataTransfer.files.length) {
          fileInput.files = e.dataTransfer.files;
          this.handleFileSelected(fileInput.files[0]);
        }
      });

      fileInput.addEventListener('change', () => {
        if (fileInput.files.length) {
          this.handleFileSelected(fileInput.files[0]);
        }
      });
    }

    // Submit scan
    scanForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const githubUser = document.getElementById('scan-github-input')?.value || 'octocat';
      this.runScanSimulation(githubUser);
    });
  }

  handleFileSelected(file) {
    const dropText = document.getElementById('dropzone-text');
    if (dropText) {
      dropText.innerHTML = `<strong style="color: #22d3ee;"><i data-lucide="file-check" style="display:inline; width:16px;"></i> ${file.name}</strong> (${(file.size / 1024).toFixed(1)} KB)`;
      if (window.lucide) window.lucide.createIcons();
    }
  }

  runScanSimulation(githubUser) {
    const scanForm = document.getElementById('quick-scan-form');
    const scanProgressBox = document.getElementById('scan-progress-box');
    const scanResultBox = document.getElementById('scan-result-box');
    const steps = document.querySelectorAll('.scan-step-item');

    scanForm.style.display = 'none';
    scanProgressBox.style.display = 'block';
    if (scanResultBox) scanResultBox.style.display = 'none';

    let currentStep = 0;
    const stepDuration = 700;

    const interval = setInterval(() => {
      if (currentStep > 0 && currentStep <= steps.length) {
        const prev = steps[currentStep - 1];
        prev.classList.remove('in-progress');
        prev.classList.add('completed');
        const icon = prev.querySelector('.scan-step-icon');
        if (icon) icon.innerHTML = '✓';
      }

      if (currentStep < steps.length) {
        const active = steps[currentStep];
        active.classList.add('in-progress');
        const icon = active.querySelector('.scan-step-icon');
        if (icon) icon.innerHTML = '◌';
        currentStep++;
      } else {
        clearInterval(interval);
        setTimeout(() => {
          scanProgressBox.style.display = 'none';
          if (scanResultBox) {
            scanResultBox.style.display = 'block';
            this.triggerCelebration();
          }
        }, 600);
      }
    }, stepDuration);
  }

  // 2. Checkout Workflow Simulation
  initCheckoutWorkflow() {
    const checkoutModal = document.getElementById('modal-checkout');
    const planSelect = document.getElementById('checkout-plan-select');
    const priceDisplay = document.getElementById('checkout-price-display');
    const billingCycle = document.getElementById('checkout-billing-cycle');
    const checkoutForm = document.getElementById('checkout-form');
    const checkoutSuccess = document.getElementById('checkout-success-view');

    if (!checkoutModal) return;

    // Plan pricing model
    const prices = {
      'free': { monthly: 0, annual: 0, title: 'Free Tier' },
      'pro': { monthly: 15, annual: 12, title: 'Pro Plan' },
      'premium': { monthly: 35, annual: 28, title: 'Premium Plan' }
    };

    const updatePrice = () => {
      const plan = planSelect ? planSelect.value : 'pro';
      const isAnnual = billingCycle ? billingCycle.checked : false;
      const rate = isAnnual ? prices[plan].annual : prices[plan].monthly;
      if (priceDisplay) {
        priceDisplay.textContent = `$${rate}/mo`;
      }
    };

    if (planSelect) planSelect.addEventListener('change', updatePrice);
    if (billingCycle) billingCycle.addEventListener('change', updatePrice);

    if (checkoutForm) {
      checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const submitBtn = checkoutForm.querySelector('button[type="submit"]');
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.innerHTML = `<span class="scan-step-icon" style="display:inline-flex; width:16px; height:16px; margin-right:8px;">◌</span> Processing Secure Checkout...`;
        }

        setTimeout(() => {
          checkoutForm.style.display = 'none';
          if (checkoutSuccess) checkoutSuccess.style.display = 'block';
          this.triggerCelebration();
          if (window.showToast) {
            window.showToast('Subscription activated successfully! Welcome to Codefolio AI.', 'success');
          }
        }, 1200);
      });
    }
  }

  // 3. Product Demo Tabs
  initDemoTabs() {
    const tabBtns = document.querySelectorAll('.demo-tab-btn');
    const tabPanels = document.querySelectorAll('.demo-tab-content');

    tabBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        tabPanels.forEach(p => p.classList.remove('active'));

        btn.classList.add('active');
        const targetId = btn.getAttribute('data-demo-tab');
        const targetPanel = document.getElementById(`demo-panel-${targetId}`);
        if (targetPanel) targetPanel.classList.add('active');
      });
    });
  }

  // 4. Auth Modal Switcher (Login <-> Register)
  initAuthToggle() {
    const toggleLinks = document.querySelectorAll('[data-switch-auth]');
    toggleLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetMode = link.getAttribute('data-switch-auth');
        if (targetMode === 'register') {
          this.open('modal-register');
        } else {
          this.open('modal-login');
        }
      });
    });

    // Login Form Submit
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (window.showToast) window.showToast('Authenticated as Jane Doe. Redirecting to workspace...', 'success');
        setTimeout(() => {
          this.close('modal-login');
          const dashSection = document.getElementById('dashboard-section');
          if (dashSection) dashSection.scrollIntoView({ behavior: 'smooth' });
        }, 600);
      });
    }

    // Register Form Submit
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
      registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (window.showToast) window.showToast('Account created! Initializing profile analysis...', 'success');
        setTimeout(() => {
          this.close('modal-register');
          this.open('modal-quick-scan');
        }, 600);
      });
    }
  }

  // 5. Coming Soon Early Access Waitlists
  initWaitlistForms() {
    const waitlistForms = document.querySelectorAll('.waitlist-form');
    waitlistForms.forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const email = input ? input.value : 'developer';
        if (window.showToast) {
          window.showToast(`You're on the VIP waitlist (${email})! We'll notify you first.`, 'success');
        }
        this.close();
      });
    });
  }

  // 6. Contact Form
  initContactForm() {
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (window.showToast) {
          window.showToast('Message received! Our engineering team will respond within 24 hours.', 'success');
        }
        this.close('modal-contact');
        contactForm.reset();
      });
    }
  }

  // Confetti celebration animation trigger
  triggerCelebration() {
    if (typeof confetti === 'function') {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#6366f1', '#22d3ee', '#d946ef', '#10b981']
      });
    }
  }
}

// Global initialization
window.addEventListener('DOMContentLoaded', () => {
  window.modalManager = new ModalManager();
});
