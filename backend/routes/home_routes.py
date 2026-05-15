from flask import Blueprint, render_template
from backend.models.testimonial import Testimonial

home_bp = Blueprint('main', __name__)

@home_bp.route('/')
def index():
    featured_testimonials = Testimonial.query.filter_by(featured=True).limit(3).all()
    return render_template('pages/index.html', testimonials=featured_testimonials)

@home_bp.route('/about')
def about():
    return render_template('pages/about.html')

@home_bp.route('/services')
def services():
    return render_template('pages/services.html')

@home_bp.route('/training')
def training():
    return render_template('pages/training.html')

@home_bp.route('/destinations')
def destinations():
    return render_template('pages/destinations.html')

@home_bp.route('/admissions')
def admissions():
    return render_template('pages/admissions.html')

@home_bp.route('/migration-hub')
def migration_hub():
    return render_template('pages/migration_hub.html')

@home_bp.route('/testimonials')
def testimonials():
    all_testimonials = Testimonial.query.all()
    return render_template('pages/testimonials.html', testimonials=all_testimonials)

@home_bp.route('/contact')
def contact():
    return render_template('pages/contact.html')

@home_bp.route('/faq')
def faq():
    return render_template('pages/faq.html')

@home_bp.route('/visa-600-form')
def visa_600_form():
    return render_template('pages/visa_600_form.html')

@home_bp.route('/eligibility-calculator')
def eligibility_calculator():
    return render_template('pages/eligibility_calculator.html')

@home_bp.route('/student-portal')
def student_portal():
    return render_template('pages/student_portal.html')
