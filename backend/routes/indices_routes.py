"""
API routes for indices and years
"""

from flask import Blueprint, jsonify
import sys
import os
# Add parent directory to path
parent_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, parent_dir)
from models.database import db

bp = Blueprint('indices', __name__)

@bp.route('/indices', methods=['GET'])
def get_indices():
    """Get all available ETCCDI indices"""
    try:
        indices = db.get_indices()
        return jsonify({
            'success': True,
            'data': indices
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/years', methods=['GET'])
def get_years():
    """Get all available years"""
    try:
        years = db.get_years()
        return jsonify({
            'success': True,
            'data': years
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

@bp.route('/index/<index_code>', methods=['GET'])
def get_index_info(index_code):
    """Get detailed information about a specific index"""
    try:
        info = db.get_index_description(index_code)
        if info:
            return jsonify({
                'success': True,
                'data': info
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Index not found'
            }), 404
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

