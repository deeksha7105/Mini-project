"""
API routes for correlation analysis
"""

from flask import Blueprint, jsonify, request
import sys
import os
# Add parent directory to path
parent_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, parent_dir)
from models.database import db

bp = Blueprint('correlation', __name__)

@bp.route('/correlation', methods=['GET'])
def get_correlation():
    """Get correlation data for an index with atmospheric patterns"""
    try:
        index = request.args.get('index', type=str)
        
        if not index:
            return jsonify({
                'success': False,
                'error': 'Index parameter is required'
            }), 400
        
        correlation_data = db.get_correlation_data(index)
        
        # Get index description
        index_info = db.get_index_description(index)
        
        return jsonify({
            'success': True,
            'data': {
                'correlations': correlation_data,
                'index_info': index_info
            }
        })
            
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

