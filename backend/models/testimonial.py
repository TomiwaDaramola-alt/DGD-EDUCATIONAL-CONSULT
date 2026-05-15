from app import db
from datetime import datetime

class Testimonial(db.Model):
    __tablename__ = 'testimonials'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    country = db.Column(db.String(100))
    university = db.Column(db.String(200))
    visa_type = db.Column(db.String(100))
    quote = db.Column(db.Text, nullable=False)
    rating = db.Column(db.Integer, default=5)
    image_url = db.Column(db.String(500))
    featured = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'country': self.country,
            'university': self.university,
            'visa_type': self.visa_type,
            'quote': self.quote,
            'rating': self.rating,
            'image_url': self.image_url,
            'featured': self.featured
        }
