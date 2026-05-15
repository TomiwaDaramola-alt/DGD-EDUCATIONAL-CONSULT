/**
 * DGD Consult AU - Animation System
 * Scroll reveals, parallax, counter animations
 */

class AnimationController {
  constructor() {
    this.revealElements = document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .reveal-scale');
    this.counters = document.querySelectorAll('.counter-value');
    this.parallaxElements = document.querySelectorAll('.parallax-bg');
    
    this.init();
  }

  init() {
    this.initScrollReveal();
    this.initCounters();
    this.initParallax();
    this.initParticles();
  }

  initScrollReveal() {
    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          
          // Add stagger to children if parent has stagger class
          const staggerChildren = entry.target.querySelectorAll('.stagger-1, .stagger-2, .stagger-3, .stagger-4, .stagger-5');
          staggerChildren.forEach((child, index) => {
            child.style.transitionDelay = `${(index + 1) * 0.1}s`;
            child.classList.add('active');
          });
        }
      });
    }, observerOptions);

    this.revealElements.forEach(el => observer.observe(el));
  }

  initCounters() {
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    this.counters.forEach(counter => counterObserver.observe(counter));
  }

  animateCounter(element) {
    const target = parseInt(element.getAttribute('data-target'));
    const duration = 2000; // 2 seconds
    const start = 0;
    const startTime = performance.now();

    const updateCounter = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (ease-out)
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(start + (target - start) * easeOut);
      
      element.textContent = current.toLocaleString();
      
      if (progress < 1) {
        requestAnimationFrame(updateCounter);
      } else {
        element.textContent = target.toLocaleString();
      }
    };

    requestAnimationFrame(updateCounter);
  }

  initParallax() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset;
      
      this.parallaxElements.forEach(el => {
        const speed = el.dataset.speed || 0.5;
        const yPos = -(scrolled * speed);
        el.style.transform = `translateY(${yPos}px)`;
      });
    });
  }

  initParticles() {
    const containers = document.querySelectorAll('.particles');
    
    containers.forEach(container => {
      const particleCount = parseInt(container.dataset.count) || 20;
      
      for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        
        // Random properties
        const size = Math.random() * 4 + 2;
        const left = Math.random() * 100;
        const delay = Math.random() * 10;
        const duration = Math.random() * 10 + 10;
        
        particle.style.cssText = `
          width: ${size}px;
          height: ${size}px;
          left: ${left}%;
          animation-delay: ${delay}s;
          animation-duration: ${duration}s;
        `;
        
        container.appendChild(particle);
      }
    });
  }

  // Utility: Add reveal class to elements dynamically
  static reveal(element, type = 'reveal', delay = 0) {
    element.classList.add(type);
    if (delay > 0) {
      element.style.transitionDelay = `${delay}s`;
    }
    
    // Trigger reflow
    void element.offsetWidth;
    element.classList.add('active');
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  new AnimationController();
});
