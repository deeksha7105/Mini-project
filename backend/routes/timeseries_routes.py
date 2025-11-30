"""
API routes for time series data
"""

from flask import Blueprint, jsonify, request
import sys
import os
# Add parent directory to path
parent_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, parent_dir)
from models.database import db

bp = Blueprint('timeseries', __name__)

@bp.route('/timeseries', methods=['GET'])
def get_timeseries():
    """Get time series data for an index within year range"""
    try:
        index = request.args.get('index', type=str)
        year_from = request.args.get('from', type=int)
        year_to = request.args.get('to', type=int)
        
        if not index or not year_from or not year_to:
            return jsonify({
                'success': False,
                'error': 'Index, from, and to parameters are required'
            }), 400
        
        if year_from > year_to:
            return jsonify({
                'success': False,
                'error': 'From year must be less than or equal to to year'
            }), 400
        
        timeseries_data = db.get_timeseries_data(index, year_from, year_to)
        
        # Get index description
        index_info = db.get_index_description(index)
        
        # Calculate statistics
        if timeseries_data:
            values = [row['mean_value'] for row in timeseries_data if row['mean_value'] is not None]
            stats = {
                'mean': sum(values) / len(values) if values else None,
                'min': min(values) if values else None,
                'max': max(values) if values else None,
                'trend': 'increasing' if len(values) > 1 and values[-1] > values[0] else 'decreasing' if len(values) > 1 else 'stable'
            }
        else:
            stats = None
        
        return jsonify({
            'success': True,
            'data': {
                'timeseries': timeseries_data,
                'index_info': index_info,
                'statistics': stats
            }
        })
            
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500

