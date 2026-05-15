/**
 * DGD Consult AU - WhatsApp Integration
 * Floating button with pre-filled message
 */

class WhatsAppIntegration {
  constructor() {
    this.phoneNumber = '2349063086017';
    this.defaultMessage = 'Hello DGD Consult! I would like to inquire about studying abroad.';
    
    this.init();
  }

  init() {
    this.createFloatingButton();
    this.handleClick();
  }

  createFloatingButton() {
    // Check if button already exists
    if (document.querySelector('.whatsapp-float')) return;

    const wrapper = document.createElement('div');
    wrapper.className = 'whatsapp-float';
    wrapper.innerHTML = `
      <a href="#" class="whatsapp-btn" id="whatsappBtn" aria-label="Chat on WhatsApp">
        <i class="fab fa-whatsapp"></i>
        <span class="whatsapp-tooltip">Chat with us</span>
      </a>
    `;

    document.body.appendChild(wrapper);
  }

  handleClick() {
    const btn = document.getElementById('whatsappBtn');
    if (!btn) return;

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      
      // Get current page context for better message
      const pageContext = this.getPageContext();
      const message = encodeURIComponent(
        `Hello DGD Consult! ${pageContext}\n\nI found your website and would like to know more.`
      );

      const whatsappUrl = `https://wa.me/${this.phoneNumber}?text=${message}`;
      
      // Open in new tab
      window.open(whatsappUrl, '_blank');
    });
  }

  getPageContext() {
    const path = window.location.pathname;
    const contexts = {
      '/': 'I am interested in studying abroad.',
      '/services': 'I would like to know more about your services.',
      '/destinations': 'I am interested in a specific destination.',
      '/contact': 'I have some questions before contacting you.',
      '/about': 'I would like to learn more about your company.',
      '/admissions': 'I need help with university admissions.',
      '/migration-hub': 'I am interested in migration services.',
      '/training': 'I would like to register for exam preparation.',
      '/visa-600-form': 'I need help with the Visitor Visa 600.'
    };

    return contexts[path] || 'I am interested in your services.';
  }

  // Static method to generate WhatsApp link with custom message
  static generateLink(message, phone = '2349063086017') {
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  new WhatsAppIntegration();
});
