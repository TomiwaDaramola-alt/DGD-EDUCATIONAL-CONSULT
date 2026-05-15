from flask import Blueprint, render_template, request, jsonify, redirect, url_for, flash
from flask_login import login_required, login_user, logout_user, current_user
from backend.models.contact import Contact
from backend.models.consultation import Consultation
from backend.models.testimonial import Testimonial
from backend.models.payment import Payment
from backend.models.user import User
from backend.models.visa_application import VisaApplication
from app import db

admin_bp = Blueprint('admin', __name__)

@admin_bp.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        email = request.form.get('email')
        password = request.form.get('password')
        user = User.query.filter_by(email=email).first()
        
        if user and user.check_password(password) and user.is_admin():
            login_user(user)
            return redirect(url_for('admin.dashboard'))
        flash('Invalid credentials', 'error')
    
    return render_template('admin/login.html')

@admin_bp.route('/logout')
@login_required
def logout():
    logout_user()
    return redirect(url_for('main.index'))

@admin_bp.route('/dashboard')
@login_required
def dashboard():
    if not current_user.is_admin():
        return redirect(url_for('main.index'))
    
    stats = {
        'total_contacts': Contact.query.count(),
        'new_contacts': Contact.query.filter_by(status='new').count(),
        'total_consultations': Consultation.query.count(),
        'pending_consultations': Consultation.query.filter_by(status='pending').count(),
        'total_payments': Payment.query.filter_by(status='success').count(),
        'total_revenue': db.session.query(db.func.sum(Payment.amount)).filter_by(status='success').scalar() or 0,
        'total_applications': VisaApplication.query.count(),
        'active_applications': VisaApplication.query.filter(
            VisaApplication.status.in_(['document_collection', 'application_submitted', 'biometrics', 'processing'])
        ).count()
    }
    
    recent_contacts = Contact.query.order_by(Contact.created_at.desc()).limit(10).all()
    recent_consultations = Consultation.query.order_by(Consultation.created_at.desc()).limit(10).all()
    
    return render_template('admin/dashboard.html', 
                         stats=stats, 
                         contacts=recent_contacts, 
                         consultations=recent_consultations)

@admin_bp.route('/contacts')
@login_required
def contacts():
    if not current_user.is_admin():
        return redirect(url_for('main.index'))
    
    page = request.args.get('page', 1, type=int)
    status = request.args.get('status', 'all')
    
    query = Contact.query
    if status != 'all':
        query = query.filter_by(status=status)
    
    contacts = query.order_by(Contact.created_at.desc()).paginate(
        page=page, per_page=20, error_out=False
    )
    
    return render_template('admin/contacts.html', contacts=contacts, status=status)

@admin_bp.route('/contacts/<int:id>/update', methods=['POST'])
@login_required
def update_contact_status(id):
    if not current_user.is_admin():
        return jsonify({'success': False}), 403
    
    contact = Contact.query.get_or_404(id)
    contact.status = request.json.get('status', contact.status)
    db.session.commit()
    
    return jsonify({'success': True})

@admin_bp.route('/consultations')
@login_required
def consultations():
    if not current_user.is_admin():
        return redirect(url_for('main.index'))
    
    page = request.args.get('page', 1, type=int)
    consultations = Consultation.query.order_by(
        Consultation.created_at.desc()
    ).paginate(page=page, per_page=20, error_out=False)
    
    return render_template('admin/consultations.html', consultations=consultations)

@admin_bp.route('/payments')
@login_required
def payments():
    if not current_user.is_admin():
        return redirect(url_for('main.index'))
    
    payments = Payment.query.order_by(Payment.created_at.desc()).all()
    return render_template('admin/payments.html', payments=payments)

@admin_bp.route('/testimonials/manage')
@login_required
def manage_testimonials():
    if not current_user.is_admin():
        return redirect(url_for('main.index'))
    
    testimonials = Testimonial.query.order_by(Testimonial.created_at.desc()).all()
    return render_template('admin/testimonials.html', testimonials=testimonials)

@admin_bp.route('/testimonials', methods=['POST'])
@login_required
def add_testimonial():
    if not current_user.is_admin():
        return jsonify({'success': False}), 403
    
    data = request.get_json()
    testimonial = Testimonial(
        name=data.get('name'),
        country=data.get('country'),
        university=data.get('university'),
        visa_type=data.get('visa_type'),
        quote=data.get('quote'),
        rating=data.get('rating', 5),
        featured=data.get('featured', False)
    )
    
    db.session.add(testimonial)
    db.session.commit()
    
    return jsonify({'success': True, 'id': testimonial.id})

@admin_bp.route('/applications')
@login_required
def applications():
    if not current_user.is_admin():
        return redirect(url_for('main.index'))
    
    applications = VisaApplication.query.order_by(VisaApplication.created_at.desc()).all()
    return render_template('admin/applications.html', applications=applications)
