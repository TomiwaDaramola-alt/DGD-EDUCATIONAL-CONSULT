from app import db
from datetime import datetime

class Payment(db.Model):
    __tablename__ = 'payments'
    
    id = db.Column(db.Integer, primary_key=True)
    reference = db.Column(db.String(100), unique=True, nullable=False)
    email = db.Column(db.String(120), nullable=False)
    amount = db.Column(db.Integer, nullable=False)  # in kobo
    currency = db.Column(db.String(3), default='NGN')
    status = db.Column(db.String(20), default='pending')  # pending, success, failed
    channel = db.Column(db.String(50))
    paid_at = db.Column(db.DateTime)
    consultation_id = db.Column(db.Integer, db.ForeignKey('consultations.id'))

    # renamed from metadata -> payment_metadata
    payment_metadata = db.Column(db.JSON)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'reference': self.reference,
            'email': self.email,
            'amount': self.amount,
            'status': self.status,
            'paid_at': self.paid_at.isoformat() if self.paid_at else None,
            'payment_metadata': self.payment_metadata
        }