from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_mail import Mail
from flask_login import LoginManager
from config import Config

db = SQLAlchemy()
mail = Mail()
login_manager = LoginManager()

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Initialize extensions
    db.init_app(app)
    mail.init_app(app)
    login_manager.init_app(app)

    login_manager.login_view = 'main.index'
    login_manager.login_message_category = 'info'

    # Temporary user loader
    @login_manager.user_loader
    def load_user(user_id):
        return None

    # Register blueprints
    from backend.routes.home_routes import home_bp
    from backend.routes.page_routes import page_bp
    from backend.routes.api_routes import api_bp
    from backend.routes.admin_routes import admin_bp
    from backend.routes.payment_routes import payment_bp

    app.register_blueprint(home_bp)
    app.register_blueprint(page_bp)
    app.register_blueprint(api_bp, url_prefix='/api')
    app.register_blueprint(admin_bp, url_prefix='/admin')
    app.register_blueprint(payment_bp, url_prefix='/payment')

    # Create tables
    with app.app_context():
        db.create_all()

    return app