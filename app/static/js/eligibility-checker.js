/**
 * DGD Consult AU - AI Eligibility Calculator
 * Points-based assessment with AI-enhanced recommendations
 */

class EligibilityCalculator {
  constructor() {
    this.form = document.getElementById('eligibilityForm');
    this.resultPanel = document.getElementById('calculatorResult');
    this.submitBtn = document.getElementById('calculateBtn');
    
    this.init();
  }

  init() {
    if (!this.form) return;
    
    this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    this.initFormValidation();
  }

  initFormValidation() {
    const inputs = this.form.querySelectorAll('input, select');
    inputs.forEach(input => {
      input.addEventListener('blur', () => this.validateField(input));
      input.addEventListener('input', () => this.clearError(input));
    });
  }

  validateField(field) {
    const value = field.value.trim();
    const name = field.name;
    let isValid = true;
    let errorMsg = '';

    switch(name) {
      case 'age':
        const age = parseInt(value);
        if (!age || age < 18 || age > 65) {
          isValid = false;
          errorMsg = 'Please enter a valid age (18-65)';
        }
        break;
      case 'email':
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          isValid = false;
          errorMsg = 'Please enter a valid email';
        }
        break;
      case 'phone':
        const phoneRegex = /^[+\d\s\(\)-]{7,20}$/;
        if (!phoneRegex.test(value)) {
          isValid = false;
          errorMsg = 'Please enter a valid phone number';
        }
        break;
      default:
        if (!value) {
          isValid = false;
          errorMsg = 'This field is required';
        }
    }

    if (!isValid) {
      this.showError(field, errorMsg);
    }

    return isValid;
  }

  showError(field, message) {
    const formGroup = field.closest('.form-group');
    let errorEl = formGroup.querySelector('.form-error');
    
    if (!errorEl) {
      errorEl = document.createElement('span');
      errorEl.className = 'form-error';
      formGroup.appendChild(errorEl);
    }
    
    errorEl.textContent = message;
    field.style.borderColor = 'var(--error)';
  }

  clearError(field) {
    const formGroup = field.closest('.form-group');
    const errorEl = formGroup.querySelector('.form-error');
    if (errorEl) {
      errorEl.remove();
    }
    field.style.borderColor = '';
  }

  async handleSubmit(e) {
    e.preventDefault();
    
    // Validate all fields
    const inputs = this.form.querySelectorAll('input, select');
    let isValid = true;
    
    inputs.forEach(input => {
      if (!this.validateField(input)) {
        isValid = false;
      }
    });

    if (!isValid) return;

    // Show loading
    this.setLoading(true);

    try {
      const formData = new FormData(this.form);
      const profile = Object.fromEntries(formData.entries());

      // First, do client-side calculation for instant feedback
      const clientScore = this.calculateClientScore(profile);
      
      // Then, get AI-enhanced analysis
      const aiResult = await this.getAIAnalysis(profile);
      
      // Display results
      this.displayResults(clientScore, aiResult);
      
    } catch (error) {
      console.error('Calculation error:', error);
      // Fallback to client-side only
      const formData = new FormData(this.form);
      const profile = Object.fromEntries(formData.entries());
      const score = this.calculateClientScore(profile);
      this.displayResults(score, null);
    } finally {
      this.setLoading(false);
    }
  }

  calculateClientScore(profile) {
    let score = 0;
    const maxScore = 100;

    // Age points (Australia PR style)
    const age = parseInt(profile.age);
    if (age >= 25 && age <= 32) score += 30;
    else if (age >= 18 && age <= 24) score += 25;
    else if (age >= 33 && age <= 39) score += 25;
    else if (age >= 40 && age <= 44) score += 15;
    else score += 0;

    // Education points
    const education = profile.education;
    const eduPoints = {
      'phd': 20,
      'masters': 15,
      'bachelors': 15,
      'diploma': 10,
      'high_school': 5
    };
    score += eduPoints[education] || 0;

    // Experience points
    const experience = parseInt(profile.experience) || 0;
    if (experience >= 8) score += 20;
    else if (experience >= 5) score += 15;
    else if (experience >= 3) score += 10;
    else if (experience >= 1) score += 5;

    // English points
    const englishScore = profile.english_score;
    const englishTest = profile.english_test;
    
    if (englishTest === 'ielts') {
      if (englishScore >= '8') score += 20;
      else if (englishScore >= '7') score += 10;
      else if (englishScore >= '6') score += 0;
    } else if (englishTest === 'pte') {
      if (englishScore >= '79') score += 20;
      else if (englishScore >= '65') score += 10;
    }

    // Job offer bonus
    if (profile.job_offer === 'yes') score += 10;

    // Partner skills bonus
    if (profile.partner_skills === 'yes') score += 5;

    return Math.min(score, maxScore);
  }

  async getAIAnalysis(profile) {
    try {
      const response = await fetch('/api/eligibility-check', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        },
        body: JSON.stringify(profile)
      });

      if (!response.ok) throw new Error('AI analysis failed');
      
      const data = await response.json();
      return data.success ? data.result : null;
      
    } catch (error) {
      console.warn('AI analysis unavailable:', error);
      return null;
    }
  }

  displayResults(score, aiResult) {
    if (!this.resultPanel) return;

    this.resultPanel.classList.add('active');
    
    // Animate score
    const scoreEl = this.resultPanel.querySelector('.result-score-number');
    if (scoreEl) {
      this.animateScore(scoreEl, score);
    }

    // Update pathway
    const pathwayEl = this.resultPanel.querySelector('.result-pathway-text');
    if (pathwayEl) {
      if (aiResult && aiResult.pathway) {
        pathwayEl.textContent = aiResult.pathway;
      } else {
        pathwayEl.textContent = this.getDefaultPathway(score, document.getElementById('targetCountry').value);
      }
    }

    // Update likelihood
    const likelihoodEl = this.resultPanel.querySelector('.result-likelihood');
    if (likelihoodEl) {
      const likelihood = score >= 70 ? 'High' : score >= 50 ? 'Medium' : 'Low';
      likelihoodEl.textContent = likelihood;
      likelihoodEl.className = `result-likelihood badge ${score >= 70 ? 'badge-success' : score >= 50 ? 'badge-warning' : 'badge-error'}`;
    }

    // Update recommendations
    const recsEl = this.resultPanel.querySelector('.result-recommendations');
    if (recsEl) {
      let recommendations = [];
      
      if (aiResult && aiResult.recommendations) {
        recommendations = aiResult.recommendations;
      } else {
        recommendations = this.getDefaultRecommendations(score);
      }

      recsEl.innerHTML = recommendations.map(rec => `
        <li><i class="fas fa-check-circle"></i> ${rec}</li>
      `).join('');
    }

    // Scroll to results
    this.resultPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  animateScore(element, target) {
    const duration = 1500;
    const start = 0;
    const startTime = performance.now();

    const update = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(start + (target - start) * easeOut);
      
      element.textContent = current;
      
      if (progress < 1) {
        requestAnimationFrame(update);
      }
    };

    requestAnimationFrame(update);
  }

  getDefaultPathway(score, country) {
    const pathways = {
      'australia': score >= 65 ? 'Skilled Independent Visa (Subclass 189)' : 
                   score >= 60 ? 'Skilled Nominated Visa (Subclass 190)' : 
                   'Student Visa (Subclass 500) → Graduate Visa → PR Pathway',
      'canada': score >= 67 ? 'Express Entry - Federal Skilled Worker' :
                score >= 60 ? 'Provincial Nominee Program' :
                'Study Permit → Post-Graduation Work Permit → Express Entry',
      'uk': score >= 70 ? 'Skilled Worker Visa' :
            score >= 60 ? 'Graduate Visa' :
            'Student Visa → Graduate Route → Skilled Worker',
      'usa': score >= 70 ? 'EB-2/EB-3 Employment-Based Green Card' :
             score >= 60 ? 'H-1B Visa' :
             'F-1 Student Visa → OPT → H-1B → Green Card',
      'new_zealand': score >= 160 ? 'Skilled Migrant Category' :
                     score >= 140 ? 'Work to Residence' :
                     'Student Visa → Post-Study Work Visa → Residence'
    };

    return pathways[country] || 'Student Visa Pathway';
  }

  getDefaultRecommendations(score) {
    if (score >= 70) {
      return [
        'Your profile is very strong! You qualify for direct PR pathways.',
        'Consider applying for Skilled Independent Visa for fastest processing.',
        'Gather all documents immediately - police checks, medical exams, skills assessment.',
        'Book a consultation to start your application within 30 days.'
      ];
    } else if (score >= 50) {
      return [
        'Good potential! Consider state nomination for additional points.',
        'Improve your English score to gain 10-20 more points.',
        'Gain 1-2 more years of work experience for higher points.',
        'Student visa pathway is highly recommended as a backup option.'
      ];
    } else {
      return [
        'Student visa is your best starting point.',
        'Study in your target country to gain local qualifications and work rights.',
        'Post-study work visas provide a pathway to permanent residency.',
        'Focus on improving English skills while studying.'
      ];
    }
  }

  setLoading(isLoading) {
    if (!this.submitBtn) return;
    
    if (isLoading) {
      this.submitBtn.disabled = true;
      this.submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Calculating...';
    } else {
      this.submitBtn.disabled = false;
      this.submitBtn.innerHTML = 'Calculate My Eligibility';
    }
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  new EligibilityCalculator();
});
