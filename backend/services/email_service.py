from flask import current_app, render_template_string
from flask_mail import Message
from app import mail
import logging

logger = logging.getLogger(__name__)


class EmailService:

    @staticmethod
    def send_contact_notification(contact_data):
        try:

            html_body = render_template_string("""
                <h2>New Contact Form Submission</h2>

                <p><strong>Name:</strong> {{ name }}</p>
                <p><strong>Email:</strong> {{ email }}</p>
                <p><strong>Phone:</strong> {{ phone }}</p>
                <p><strong>Subject:</strong> {{ subject }}</p>
                <p><strong>Service Interest:</strong> {{ service }}</p>
                <p><strong>Country Interest:</strong> {{ country }}</p>

                <p><strong>Message:</strong></p>
                <p>{{ message }}</p>

                <hr>

                <p>Submitted at: {{ time }}</p>
            """,
                name=contact_data.get('name'),
                email=contact_data.get('email'),
                phone=contact_data.get('phone', 'Not provided'),
                subject=contact_data.get('subject', 'Not provided'),
                service=contact_data.get('service_interest', 'Not specified'),
                country=contact_data.get('country_interest', 'Not specified'),
                message=contact_data.get('message'),
                time=contact_data.get('created_at')
            )

            msg = Message(
                subject=f"New Contact Form Submission - {contact_data.get('subject', 'No Subject')}",
                sender=current_app.config['MAIL_USERNAME'],
                recipients=[current_app.config['ADMIN_EMAIL']]
            )

            msg.html = html_body

            mail.send(msg)

            return True

        except Exception as e:
            logger.error(f"Failed to send contact notification: {str(e)}")
            return False

    @staticmethod
    def send_consultation_confirmation(consultation_data):
        try:

            html_body = render_template_string("""
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">

                    <h2 style="color: #0a2463;">Your Consultation is Booked!</h2>

                    <p>Dear {{ name }},</p>

                    <p>
                        Thank you for booking a consultation with DGD Consult.
                    </p>

                    <div style="background: #f8f9fa; padding: 20px; border-radius: 8px;">
                        <p><strong>Service:</strong> {{ service }}</p>
                        <p><strong>Country:</strong> {{ country }}</p>
                        <p><strong>Preferred Date:</strong> {{ date }}</p>
                        <p><strong>Preferred Time:</strong> {{ time }}</p>
                    </div>

                    <p>
                        Our team will contact you within 24 hours.
                    </p>

                </div>
            """,
                name=consultation_data.get('name'),
                service=consultation_data.get('service_type', 'General Consultation'),
                country=consultation_data.get('country', 'Not specified'),
                date=consultation_data.get('preferred_date', 'To be confirmed'),
                time=consultation_data.get('preferred_time', 'To be confirmed')
            )

            msg = Message(
                subject="Consultation Booking Confirmed - DGD Consult",
                sender=current_app.config['MAIL_USERNAME'],
                recipients=[consultation_data.get('email')]
            )

            msg.html = html_body

            mail.send(msg)

            return True

        except Exception as e:
            logger.error(f"Failed to send consultation confirmation: {str(e)}")
            return False

    @staticmethod
    def send_payment_receipt(payment_data):
        try:

            html_body = render_template_string("""
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">

                    <h2 style="color: #0a2463;">Payment Receipt</h2>

                    <p>Thank you for your payment!</p>

                    <div style="background: #f8f9fa; padding: 20px; border-radius: 8px;">
                        <p><strong>Reference:</strong> {{ ref }}</p>
                        <p><strong>Amount:</strong> ₦{{ amount }}</p>
                        <p><strong>Status:</strong> {{ status }}</p>
                        <p><strong>Date:</strong> {{ date }}</p>
                    </div>

                </div>
            """,
                ref=payment_data.get('reference'),
                amount=payment_data.get('amount', 0) / 100,
                status=payment_data.get('status'),
                date=payment_data.get('paid_at')
            )

            msg = Message(
                subject="Payment Receipt - DGD Consult",
                sender=current_app.config['MAIL_USERNAME'],
                recipients=[payment_data.get('email')]
            )

            msg.html = html_body

            mail.send(msg)

            return True

        except Exception as e:
            logger.error(f"Failed to send payment receipt: {str(e)}")
            return False