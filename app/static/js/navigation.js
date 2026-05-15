/**
 * DGD Consult AU - Navigation System
 * Handles mobile menu, header scroll effects, active links
 */

class Navigation {
  constructor() {
    this.header = document.querySelector('.main-header');
    this.nav = document.querySelector('.main-nav');
    this.mobileBtn = document.querySelector('.mobile-menu-btn');
    this.navLinks = document.querySelectorAll('.nav-link');
    this.currentPath = window.location.pathname;
    
    this.init();
  }

  init() {
    this.handleScroll();
    this.handleMobileMenu();
    this.setActiveLink();
    this.handleSmoothScroll();
    
    window.addEventListener('scroll', () => this.handleScroll());
    window.addEventListener('resize', () => this.handleResize());
  }

  handleScroll() {
    if (window.scrollY > 50) {
      this.header.classList.add('scrolled');
    } else {
      this.header.classList.remove('scrolled');
    }
  }

  handleMobileMenu() {
    if (!this.mobileBtn) return;
    
    this.mobileBtn.addEventListener('click', () => {
      this.nav.classList.toggle('active');
      this.toggleMenuIcon();
    });

    // Close menu when clicking a link
    this.navLinks.forEach(link => {
      link.addEventListener('click', () => {
        this.nav.classList.remove('active');
        this.resetMenuIcon();
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (!this.header.contains(e.target) && this.nav.classList.contains('active')) {
        this.nav.classList.remove('active');
        this.resetMenuIcon();
      }
    });
  }

  toggleMenuIcon() {
    const spans = this.mobileBtn.querySelectorAll('span');
    const isOpen = this.nav.classList.contains('active');
    
    spans[0].style.transform = isOpen ? 'rotate(45deg) translate(5px, 5px)' : '';
    spans[1].style.opacity = isOpen ? '0' : '1';
    spans[2].style.transform = isOpen ? 'rotate(-45deg) translate(5px, -5px)' : '';
  }

  resetMenuIcon() {
    const spans = this.mobileBtn.querySelectorAll('span');
    spans.forEach(span => {
      span.style.transform = '';
      span.style.opacity = '1';
    });
  }

  setActiveLink() {
    this.navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href === this.currentPath || (this.currentPath === '/' && href === '/')) {
        link.classList.add('active');
      }
    });
  }

  handleSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          const headerOffset = 80;
          const elementPosition = target.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

          window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
          });
        }
      });
    });
  }

  handleResize() {
    if (window.innerWidth > 768) {
      this.nav.classList.remove('active');
      this.resetMenuIcon();
    }
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  new Navigation();
});
