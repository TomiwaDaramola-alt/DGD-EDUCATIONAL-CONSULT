from flask import Blueprint, request, jsonify
from backend.models.contact import Contact
from backend.models.consultation import Consultation
from backend.models.testimonial import Testimonial
from backend.validators.contact_validator import ContactValidator
from backend.services.email_service import EmailService
from backend.services.ai_service import AIService
from app import db

api_bp = Blueprint('api', __name__)

@api_bp.route('/contact', methods=['POST'])
def submit_contact():
    data = request.get_json() or request.form.to_dict()
    validation = ContactValidator.validate_contact_form(data)
    
    if not validation['is_valid']:
        return jsonify({'success': False, 'errors': validation['errors']}), 400
    
    cleaned = validation['data']
    
    contact = Contact(
        name=cleaned['name'],
        email=cleaned['email'],
        phone=cleaned['phone'],
        subject=cleaned['subject'],
        message=cleaned['message'],
        service_interest=cleaned['service_interest'],
        country_interest=cleaned['country_interest']
    )
    
    db.session.add(contact)
    db.session.commit()
    
    # Send notification email
    EmailService.send_contact_notification({
        **cleaned,
        'created_at': contact.created_at.strftime('%Y-%m-%d %H:%M:%S')
    })
    
    return jsonify({
        'success': True,
        'message': 'Thank you! We will contact you within 24 hours.',
        'id': contact.id
    })

@api_bp.route('/consultation', methods=['POST'])
def book_consultation():
    data = request.get_json() or request.form.to_dict()
    validation = ContactValidator.validate_consultation_form(data)
    
    if not validation['is_valid']:
        return jsonify({'success': False, 'errors': validation['errors']}), 400
    
    cleaned = validation['data']
    
    from datetime import datetime
    preferred_date = None
    if cleaned['preferred_date']:
        try:
            preferred_date = datetime.strptime(cleaned['preferred_date'], '%Y-%m-%d').date()
        except:
            pass
    
    consultation = Consultation(
        name=cleaned['name'],
        email=cleaned['email'],
        phone=cleaned['phone'],
        preferred_date=preferred_date,
        preferred_time=cleaned['preferred_time'],
        service_type=cleaned['service_type'],
        country=cleaned['country'],
        notes=cleaned['notes']
    )
    
    db.session.add(consultation)
    db.session.commit()
    
    EmailService.send_consultation_confirmation({
        **cleaned,
        'preferred_date': preferred_date.strftime('%Y-%m-%d') if preferred_date else 'To be confirmed'
    })
    
    return jsonify({
        'success': True,
        'message': 'Consultation booked successfully! Check your email for confirmation.',
        'id': consultation.id
    })

@api_bp.route('/ai-chat', methods=['POST'])
def ai_chat():
    data = request.get_json()
    if not data or 'message' not in data:
        return jsonify({'success': False, 'message': 'No message provided'}), 400
    
    result = AIService.chat(
        user_message=data['message'],
        conversation_history=data.get('history', [])
    )
    
    return jsonify(result)

@api_bp.route('/eligibility-check', methods=['POST'])
def check_eligibility():
    data = request.get_json()
    if not data:
        return jsonify({'success': False, 'message': 'No profile data provided'}), 400
    
    result = AIService.calculate_eligibility(data)
    
    if result:
        return jsonify({'success': True, 'result': result})
    else:
        return jsonify({
            'success': False,
            'message': 'Unable to calculate eligibility. Please book a consultation.'
        })

@api_bp.route('/testimonials', methods=['GET'])
def get_testimonials():
    testimonials = Testimonial.query.filter_by(featured=True).all()
    return jsonify({
        'success': True,
        'data': [t.to_dict() for t in testimonials]
    })

@api_bp.route('/newsletter', methods=['POST'])
def subscribe_newsletter():
    data = request.get_json() or request.form.to_dict()
    email = data.get('email', '').strip().lower()
    
    if not email:
        return jsonify({'success': False, 'message': 'Email is required'}), 400
    
    # Here you would typically save to a newsletter table
    # For now, just return success
    return jsonify({
        'success': True,
        'message': 'Successfully subscribed to our newsletter!'
    })
