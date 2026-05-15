import requests
from flask import current_app
import logging

logger = logging.getLogger(__name__)

class PaystackService:
    @classmethod
    def get_headers(cls):
        return {
            'Authorization': f'Bearer {current_app.config["PAYSTACK_SECRET_KEY"]}',
            'Content-Type': 'application/json'
        }
    
    @classmethod
    def initialize_transaction(cls, email, amount, reference, metadata=None):
        """Initialize a Paystack transaction"""
        try:
            url = 'https://api.paystack.co/transaction/initialize'
            payload = {
                'email': email,
                'amount': amount,  # in kobo
                'reference': reference,
                'callback_url': f'{current_app.config["APP_URL"]}/payment/verify',
                'metadata': metadata or {}
            }
            
            response = requests.post(url, json=payload, headers=cls.get_headers())
            result = response.json()
            
            if result.get('status'):
                return {
                    'success': True,
                    'authorization_url': result['data']['authorization_url'],
                    'reference': reference,
                    'access_code': result['data']['access_code']
                }
            else:
                return {
                    'success': False,
                    'message': result.get('message', 'Payment initialization failed')
                }
                
        except Exception as e:
            logger.error(f"Paystack initialization error: {str(e)}")
            return {'success': False, 'message': str(e)}
    
    @classmethod
    def verify_transaction(cls, reference):
        """Verify a Paystack transaction"""
        try:
            url = f'https://api.paystack.co/transaction/verify/{reference}'
            response = requests.get(url, headers=cls.get_headers())
            result = response.json()
            
            if result.get('status'):
                data = result['data']
                return {
                    'success': True,
                    'status': data['status'],
                    'amount': data['amount'],
                    'paid_at': data.get('paid_at'),
                    'channel': data.get('channel'),
                    'metadata': data.get('metadata', {})
                }
            else:
                return {
                    'success': False,
                    'message': result.get('message', 'Verification failed')
                }
                
        except Exception as e:
            logger.error(f"Paystack verification error: {str(e)}")
            return {'success': False, 'message': str(e)}
