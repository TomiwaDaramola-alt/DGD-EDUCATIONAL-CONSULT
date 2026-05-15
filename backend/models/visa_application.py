from app import db
from datetime import datetime

class VisaApplication(db.Model):
    __tablename__ = 'visa_applications'
    
    id = db.Column(db.Integer, primary_key=True)
    applicant_name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    phone = db.Column(db.String(20))
    country = db.Column(db.String(100), nullable=False)
    visa_type = db.Column(db.String(100), nullable=False)
    passport_number = db.Column(db.String(50))
    status = db.Column(db.String(50), default='document_collection')
    # stages: document_collection, application_submitted, biometrics, processing, decision, approved, rejected
    documents = db.Column(db.JSON)  # list of uploaded documents
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'applicant_name': self.applicant_name,
            'country': self.country,
            'visa_type': self.visa_type,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
