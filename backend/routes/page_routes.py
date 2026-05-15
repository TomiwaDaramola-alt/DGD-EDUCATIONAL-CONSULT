from flask import Blueprint, render_template

page_bp = Blueprint('pages', __name__)

# Additional static pages if needed
@page_bp.route('/privacy-policy')
def privacy_policy():
    return render_template('pages/privacy_policy.html')

@page_bp.route('/terms-of-service')
def terms_of_service():
    return render_template('pages/terms_of_service.html')

@page_bp.route('/refund-policy')
def refund_policy():
    return render_template('pages/refund_policy.html')
