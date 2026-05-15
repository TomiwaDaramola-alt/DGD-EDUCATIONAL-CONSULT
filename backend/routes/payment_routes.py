from flask import Blueprint, request, jsonify, redirect, render_template
import uuid
from backend.services.paystack_service import PaystackService
from backend.services.email_service import EmailService
from backend.models.payment import Payment
from backend.models.consultation import Consultation
from app import db

payment_bp = Blueprint('payment', __name__)

@payment_bp.route('/initialize', methods=['POST'])
def initialize_payment():
    data = request.get_json()
    
    email = data.get('email')
    amount = data.get('amount')  # in NGN
    consultation_id = data.get('consultation_id')
    
    if not email or not amount:
        return jsonify({'success': False, 'message': 'Email and amount required'}), 400
    
    # Convert to kobo
    amount_kobo = int(float(amount) * 100)
    reference = f'dgd-{uuid.uuid4().hex[:12]}'
    
    # Create payment record
    payment = Payment(
        reference=reference,
        email=email,
        amount=amount_kobo,
        consultation_id=consultation_id,
        metadata=data.get('metadata', {})
    )
    db.session.add(payment)
    db.session.commit()
    
    result = PaystackService.initialize_transaction(
        email=email,
        amount=amount_kobo,
        reference=reference,
        metadata={'consultation_id': consultation_id, 'custom_fields': data.get('custom_fields', [])}
    )
    
    if result['success']:
        return jsonify({
            'success': True,
            'authorization_url': result['authorization_url'],
            'reference': reference
        })
    else:
        payment.status = 'failed'
        db.session.commit()
        return jsonify({'success': False, 'message': result['message']}), 400

@payment_bp.route('/verify')
def verify_payment():
    reference = request.args.get('reference')
    
    if not reference:
        return render_template('payment/verify.html', status='failed', message='No reference provided')
    
    result = PaystackService.verify_transaction(reference)
    
    if result['success']:
        payment = Payment.query.filter_by(reference=reference).first()
        if payment:
            payment.status = result['status']
            payment.paid_at = result.get('paid_at')
            payment.channel = result.get('channel')
            db.session.commit()
            
            # Update consultation if linked
            if payment.consultation_id:
                consultation = Consultation.query.get(payment.consultation_id)
                if consultation:
                    consultation.payment_status = 'paid'
                    db.session.commit()
            
            # Send receipt
            EmailService.send_payment_receipt({
                'email': payment.email,
                'reference': payment.reference,
                'amount': payment.amount,
                'status': payment.status,
                'paid_at': payment.paid_at
            })
            
            return render_template('payment/verify.html', 
                                 status='success',
                                 reference=reference,
                                 amount=payment.amount / 100)
    
    return render_template('payment/verify.html', status='failed', message=result.get('message'))

@payment_bp.route('/status/<reference>')
def payment_status(reference):
    payment = Payment.query.filter_by(reference=reference).first()
    if not payment:
        return jsonify({'success': False, 'message': 'Payment not found'}), 404
    
    return jsonify({
        'success': True,
        'status': payment.status,
        'amount': payment.amount / 100,
        'paid_at': payment.paid_at.isoformat() if payment.paid_at else None
    })
