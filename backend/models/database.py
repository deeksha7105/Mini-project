"""
Database connection and models
MySQL database integration
"""

import mysql.connector
from mysql.connector import Error
import os
from typing import List, Dict, Optional
from dotenv import load_dotenv

load_dotenv()

class Database:
    """Database connection handler"""
    
    def __init__(self):
        self.connection = None
        self.config = {
            'host': os.getenv('DB_HOST', 'localhost'),
            'database': os.getenv('DB_NAME', 'precipitation_db'),
            'user': os.getenv('DB_USER', 'root'),
            'password': os.getenv('DB_PASSWORD', ''),
            'port': int(os.getenv('DB_PORT', 3306))
        }
    
    def connect(self):
        """Establish database connection"""
        try:
            self.connection = mysql.connector.connect(**self.config)
            if self.connection.is_connected():
                return True
        except Error as e:
            print(f"Error connecting to MySQL: {e}")
            return False
    
    def disconnect(self):
        """Close database connection"""
        if self.connection and self.connection.is_connected():
            self.connection.close()
    
    def execute_query(self, query: str, params: tuple = None) -> List[Dict]:
        """Execute SELECT query and return results"""
        if not self.connection or not self.connection.is_connected():
            self.connect()
        
        cursor = self.connection.cursor(dictionary=True)
        try:
            if params:
                cursor.execute(query, params)
            else:
                cursor.execute(query)
            results = cursor.fetchall()
            return results
        except Error as e:
            print(f"Error executing query: {e}")
            return []
        finally:
            cursor.close()
    
    def get_indices(self) -> List[Dict]:
        """Get all available ETCCDI indices"""
        query = """
            SELECT index_code, index_name, description, unit
            FROM meta_index_info
            ORDER BY index_code
        """
        return self.execute_query(query)
    
    def get_years(self) -> List[int]:
        """Get all available years"""
        query = """
            SELECT DISTINCT year
            FROM years_available
            ORDER BY year
        """
        results = self.execute_query(query)
        return [row['year'] for row in results]
    
    def get_index_description(self, index_code: str) -> Optional[Dict]:
        """Get description for a specific index"""
        query = """
            SELECT index_code, index_name, description, unit, formula
            FROM meta_index_info
            WHERE index_code = %s
        """
        results = self.execute_query(query, (index_code,))
        return results[0] if results else None
    
    def get_map_data(self, year: int, index_code: str) -> Dict:
        """Get map data for a specific year and index"""
        query = """
            SELECT 
                year,
                index_code,
                min_value,
                max_value,
                mean_value,
                gee_asset_id,
                color_scale
            FROM indices_data
            WHERE year = %s AND index_code = %s
            LIMIT 1
        """
        results = self.execute_query(query, (year, index_code))
        return results[0] if results else None
    
    def get_timeseries_data(self, index_code: str, year_from: int, year_to: int) -> List[Dict]:
        """Get time series data for an index within year range"""
        query = """
            SELECT 
                year,
                mean_value,
                min_value,
                max_value,
                std_value
            FROM indices_data
            WHERE index_code = %s 
            AND year BETWEEN %s AND %s
            ORDER BY year
        """
        return self.execute_query(query, (index_code, year_from, year_to))
    
    def get_correlation_data(self, index_code: str) -> List[Dict]:
        """Get correlation data for an index with atmospheric patterns"""
        query = """
            SELECT 
                atmospheric_pattern,
                correlation_coefficient,
                p_value,
                correlation_type,
                interpretation
            FROM correlation_results
            WHERE index_code = %s
            ORDER BY ABS(correlation_coefficient) DESC
        """
        return self.execute_query(query, (index_code,))

# Global database instance
db = Database()

