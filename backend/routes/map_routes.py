"""
API routes for map data
"""

from flask import Blueprint, jsonify, request
import sys
import os
# Add parent directory to path
parent_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, parent_dir)
from models.database import db

bp = Blueprint('map', __name__)

@bp.route('/map', methods=['GET'])
def get_map_data():
    """Get map data for a specific year and index"""
    try:
        year = request.args.get('year', type=int)
        index = request.args.get('index', type=str)
        
        if not year or not index:
            return jsonify({
                'success': False,
                'error': 'Year and index parameters are required'
            }), 400
        
        map_data = db.get_map_data(year, index)
        
        if map_data:
            # Get index description
            index_info = db.get_index_description(index)
            
            return jsonify({
                'success': True,
                'data': {
                    'map': map_data,
                    'index_info': index_info
                }
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Map data not found for the specified year and index'
            }), 404
            
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

