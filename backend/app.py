"""
Google Earth Engine Web App for Extreme Precipitation Analysis
Main Flask Application
"""

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Import routes
from routes import indices_routes, map_routes, timeseries_routes, correlation_routes

app = Flask(__name__, static_folder='../frontend', static_url_path='')
CORS(app)

# Register blueprints
app.register_blueprint(indices_routes.bp, url_prefix='/api')
app.register_blueprint(map_routes.bp, url_prefix='/api')
app.register_blueprint(timeseries_routes.bp, url_prefix='/api')
app.register_blueprint(correlation_routes.bp, url_prefix='/api')

@app.route('/')
def index():
    """Serve the main HTML page"""
    return send_from_directory('../frontend', 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    """Serve static files"""
    return send_from_directory('../frontend', path)

@app.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Not found'}), 404

@app.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)

