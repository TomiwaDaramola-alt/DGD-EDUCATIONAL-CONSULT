# DGD Consult AU - Educational & Migration Agency Platform

## Overview
Full-stack SaaS platform for DGD Consult AU, a premium education and migration consultancy helping African students study and work abroad.

## Features

### Frontend
- Responsive, luxury design with blue/gold theme
- 11 marketing pages with SEO optimization
- AI-powered chatbot for immigration Q&A
- Eligibility calculator with points-based assessment
- Mobile-first responsive design

### Backend
- Flask with SQLAlchemy ORM
- Contact form storage and email notifications
- Consultation booking system
- Admin dashboard with authentication
- Paystack payment integration
- OpenAI GPT-4 integration for AI features

### Database Models
- Contact (lead capture)
- Consultation (booking management)
- Testimonial (social proof)
- User (admin authentication)
- Payment (transaction tracking)
- VisaApplication (case management)

## Tech Stack
- **Backend**: Flask, Python 3.11+
- **Database**: SQLite (dev) / PostgreSQL (production)
- **Frontend**: Jinja2, Vanilla JS, CSS3
- **AI**: OpenAI GPT-4 API
- **Payments**: Paystack
- **Email**: Flask-Mail (SMTP)
- **Deployment**: Gunicorn, Nginx

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
