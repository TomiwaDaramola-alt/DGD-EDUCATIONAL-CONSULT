import re
import bleach
from email_validator import validate_email, EmailNotValidError

class ContactValidator:
    @staticmethod
    def sanitize_string(value, max_length=500):
        if not value:
            return ''
        cleaned = bleach.clean(str(value), tags=[], strip=True)
        return cleaned[:max_length].strip()
    
    @staticmethod
    def validate_email_address(email):
        try:
            validation = validate_email(email, check_deliverability=False)
            return validation.normalized
        except EmailNotValidError:
            return None
    
    @staticmethod
    def validate_phone(phone):
        if not phone:
            return True
        # Allow +, spaces, digits, parentheses, hyphens
        pattern = r'^[+\d\s\(\)-]{7,20}$'
        return bool(re.match(pattern, str(phone)))
    
    @classmethod
    def validate_contact_form(cls, data):
        errors = {}
        
        # Name validation
        name = cls.sanitize_string(data.get('name', ''), 100)
        if not name or len(name) < 2:
            errors['name'] = 'Name must be at least 2 characters'
        
        # Email validation
        email = data.get('email', '').strip().lower()
        validated_email = cls.validate_email_address(email)
        if not validated_email:
            errors['email'] = 'Please enter a valid email address'
        else:
            email = validated_email
        
        # Phone validation
        phone = data.get('phone', '')
        if phone and not cls.validate_phone(phone):
            errors['phone'] = 'Please enter a valid phone number'
        
        # Message validation
        message = cls.sanitize_string(data.get('message', ''), 2000)
        if not message or len(message) < 10:
            errors['message'] = 'Message must be at least 10 characters'
        
        # Subject validation
        subject = cls.sanitize_string(data.get('subject', ''), 200)
        
        return {
            'is_valid': len(errors) == 0,
            'errors': errors,
            'data': {
                'name': name,
                'email': email,
                'phone': cls.sanitize_string(phone, 20) if phone else None,
                'subject': subject,
                'message': message,
                'service_interest': cls.sanitize_string(data.get('service_interest', ''), 100),
                'country_interest': cls.sanitize_string(data.get('country_interest', ''), 100)
            }
        }
    
    @classmethod
    def validate_consultation_form(cls, data):
        errors = {}
        
        name = cls.sanitize_string(data.get('name', ''), 100)
        if not name or len(name) < 2:
            errors['name'] = 'Name is required'
        
        email = data.get('email', '').strip().lower()
        validated_email = cls.validate_email_address(email)
        if not validated_email:
            errors['email'] = 'Valid email is required'
        else:
            email = validated_email
        
        phone = data.get('phone', '')
        if not phone or not cls.validate_phone(phone):
            errors['phone'] = 'Valid phone number is required'
        
        service_type = cls.sanitize_string(data.get('service_type', ''), 100)
        country = cls.sanitize_string(data.get('country', ''), 100)
        
        return {
            'is_valid': len(errors) == 0,
            'errors': errors,
            'data': {
                'name': name,
                'email': email,
                'phone': cls.sanitize_string(phone, 20),
                'preferred_date': data.get('preferred_date'),
                'preferred_time': cls.sanitize_string(data.get('preferred_time', ''), 20),
                'service_type': service_type,
                'country': country,
                'notes': cls.sanitize_string(data.get('notes', ''), 1000)
            }
        }
