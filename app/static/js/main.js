/**
 * DGD Consult AU - Main JavaScript
 * Form handling, validation, utilities
 */

class MainController {
  constructor() {
    this.init();
  }

  init() {
    this.initForms();
    this.initLazyLoading();
    this.initTooltips();
    this.initBackToTop();
    this.initCookieConsent();
  }

  initForms() {
    // Contact form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => this.handleContactSubmit(e));
    }

    // Consultation form
    const consultationForm = document.getElementById('consultationForm');
    if (consultationForm) {
      consultationForm.addEventListener('submit', (e) => this.handleConsultationSubmit(e));
    }

    // Newsletter form
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
      newsletterForm.addEventListener('submit', (e) => this.handleNewsletterSubmit(e));
    }

    // Payment form
    const paymentForm = document.getElementById('paymentForm');
    if (paymentForm) {
      paymentForm.addEventListener('submit', (e) => this.handlePaymentSubmit(e));
    }
  }

  async handleContactSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    
    this.setButtonLoading(submitBtn, true);

    try {
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (result.success) {
        this.showNotification('success', result.message);
        form.reset();
      } else {
        this.handleFormErrors(form, result.errors);
      }
    } catch (error) {
      this.showNotification('error', 'Something went wrong. Please try again or call us.');
    } finally {
      this.setButtonLoading(submitBtn, false);
    }
  }

  async handleConsultationSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    
    this.setButtonLoading(submitBtn, true);

    try {
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      const response = await fetch('/api/consultation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (result.success) {
        this.showNotification('success', result.message);
        form.reset();
        
        // Optionally redirect to payment
        if (form.dataset.payment === 'true') {
          setTimeout(() => {
            window.location.href = `/payment/initialize?consultation_id=${result.id}`;
          }, 2000);
        }
      } else {
        this.handleFormErrors(form, result.errors);
      }
    } catch (error) {
      this.showNotification('error', 'Booking failed. Please call +234 906 308 6017.');
    } finally {
      this.setButtonLoading(submitBtn, false);
    }
  }

  async handleNewsletterSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const email = form.querySelector('input[name="email"]').value;

    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email })
      });

      const result = await response.json();
      
      if (result.success) {
        this.showNotification('success', result.message);
        form.reset();
      }
    } catch (error) {
      this.showNotification('error', 'Subscription failed. Please try again.');
    }
  }

  async handlePaymentSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    
    this.setButtonLoading(submitBtn, true);

    try {
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      const response = await fetch('/payment/initialize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      const result = await response.json();

      if (result.success && result.authorization_url) {
        window.location.href = result.authorization_url;
      } else {
        this.showNotification('error', result.message || 'Payment initialization failed');
      }
    } catch (error) {
      this.showNotification('error', 'Payment failed. Please try again.');
    } finally {
      this.setButtonLoading(submitBtn, false);
    }
  }

  handleFormErrors(form, errors) {
    // Clear previous errors
    form.querySelectorAll('.form-error').forEach(el => el.remove());
    form.querySelectorAll('.form-input').forEach(el => {
      el.style.borderColor = '';
    });

    if (errors) {
      Object.entries(errors).forEach(([field, message]) => {
        const input = form.querySelector(`[name="${field}"]`);
        if (input) {
          const errorEl = document.createElement('span');
          errorEl.className = 'form-error';
          errorEl.textContent = message;
          input.parentNode.appendChild(errorEl);
          input.style.borderColor = 'var(--error)';
        }
      });
    }
  }

  setButtonLoading(btn, isLoading) {
    if (!btn) return;
    
    if (isLoading) {
      btn.disabled = true;
      btn.dataset.originalText = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Please wait...';
    } else {
      btn.disabled = false;
      btn.innerHTML = btn.dataset.originalText || 'Submit';
    }
  }

  showNotification(type, message) {
    // Remove existing notifications
    document.querySelectorAll('.notification-toast').forEach(el => el.remove());

    const toast = document.createElement('div');
    toast.className = `notification-toast alert alert-${type}`;
    toast.innerHTML = `
      <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
      <span>${message}</span>
    `;
    
    toast.style.cssText = `
      position: fixed;
      top: 100px;
      right: 20px;
      z-index: 9999;
      animation: slideIn 0.3s ease-out;
    `;

    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = 'fadeInUp 0.3s ease-out reverse';
      setTimeout(() => toast.remove(), 300);
    }, 5000);
  }

  initLazyLoading() {
    const lazyImages = document.querySelectorAll('img[data-src]');
    
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          imageObserver.unobserve(img);
        }
      });
    });

    lazyImages.forEach(img => imageObserver.observe(img));
  }

  initTooltips() {
    const tooltipTriggers = document.querySelectorAll('[data-tooltip]');
    
    tooltipTriggers.forEach(trigger => {
      trigger.addEventListener('mouseenter', (e) => {
        const text = e.target.dataset.tooltip;
        const tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.textContent = text;
        tooltip.style.cssText = `
          position: absolute;
          background: var(--primary-900);
          color: white;
          padding: 8px 12px;
          border-radius: 6px;
          font-size: 0.875rem;
          z-index: 1000;
          pointer-events: none;
        `;
        
        document.body.appendChild(tooltip);
        
        const rect = e.target.getBoundingClientRect();
        tooltip.style.left = `${rect.left + rect.width / 2 - tooltip.offsetWidth / 2}px`;
        tooltip.style.top = `${rect.top - tooltip.offsetHeight - 8}px`;
        
        e.target._tooltip = tooltip;
      });
      
      trigger.addEventListener('mouseleave', (e) => {
        if (e.target._tooltip) {
          e.target._tooltip.remove();
          e.target._tooltip = null;
        }
      });
    });
  }

  initBackToTop() {
    const btn = document.createElement('button');
    btn.className = 'back-to-top';
    btn.innerHTML = '<i class="fas fa-arrow-up"></i>';
    btn.style.cssText = `
      position: fixed;
      bottom: 100px;
      right: 30px;
      width: 45px;
      height: 45px;
      border-radius: 50%;
      background: var(--primary-800);
      color: white;
      border: none;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transform: translateY(20px);
      transition: all 0.3s ease;
      z-index: 999;
      box-shadow: var(--shadow-lg);
    `;
    
    document.body.appendChild(btn);
    
    window.addEventListener('scroll', () => {
      if (window.scrollY > 500) {
        btn.style.opacity = '1';
        btn.style.transform = 'translateY(0)';
      } else {
        btn.style.opacity = '0';
        btn.style.transform = 'translateY(20px)';
      }
    });
    
    btn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  initCookieConsent() {
    if (localStorage.getItem('cookiesAccepted')) return;
    
    const banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.innerHTML = `
      <div class="container" style="display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap;">
        <p style="margin: 0; font-size: 0.9375rem;">We use cookies to enhance your experience. By continuing, you agree to our use of cookies.</p>
        <div style="display: flex; gap: 10px;">
          <button class="btn btn-ghost btn-sm" id="cookieDecline">Decline</button>
          <button class="btn btn-primary btn-sm" id="cookieAccept">Accept</button>
        </div>
      </div>
    `;
    
    banner.style.cssText = `
      position: fixed;
      bottom: 0;
      left: 0;
      width: 100%;
      background: white;
      padding: 20px 0;
      box-shadow: 0 -4px 20px rgba(0,0,0,0.1);
      z-index: 1000;
      animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(banner);
    
    document.getElementById('cookieAccept').addEventListener('click', () => {
      localStorage.setItem('cookiesAccepted', 'true');
      banner.remove();
    });
    
    document.getElementById('cookieDecline').addEventListener('click', () => {
      localStorage.setItem('cookiesAccepted', 'false');
      banner.remove();
    });
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  new MainController();
});