"""
Sample data insertion script
Populates the database with sample data for testing
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.database import db
import random

def insert_sample_indices_data():
    """Insert sample indices data for testing"""
    
    if not db.connect():
        print("Failed to connect to database")
        return
    
    # Get available indices and years
    indices = db.get_indices()
    years = db.get_years()
    
    if not indices or not years:
        print("No indices or years found. Please run schema.sql first.")
        return
    
    print(f"Inserting sample data for {len(indices)} indices and {len(years)} years...")
    
    cursor = db.connection.cursor()
    
    try:
        for year in years:
            for index in indices:
                # Generate sample values based on index type
                index_code = index['index_code']
                
                # Different ranges for different indices
                if index_code == 'PRCPTOT':
                    min_val = random.uniform(1000, 1500)
                    max_val = random.uniform(3000, 4000)
                    mean_val = random.uniform(2000, 2800)
                elif index_code in ['R95p', 'R99p']:
                    min_val = random.uniform(50, 100)
                    max_val = random.uniform(400, 600)
                    mean_val = random.uniform(150, 300)
                elif index_code in ['CDD', 'CWD']:
                    min_val = random.uniform(5, 15)
                    max_val = random.uniform(30, 60)
                    mean_val = random.uniform(15, 35)
                elif index_code == 'SDII':
                    min_val = random.uniform(5, 10)
                    max_val = random.uniform(20, 30)
                    mean_val = random.uniform(10, 20)
                elif index_code in ['R10', 'R20', 'R30']:
                    min_val = random.uniform(5, 15)
                    max_val = random.uniform(40, 80)
                    mean_val = random.uniform(20, 50)
                elif index_code in ['RX1day', 'RX3day', 'RX5day']:
                    min_val = random.uniform(50, 100)
                    max_val = random.uniform(200, 400)
                    mean_val = random.uniform(100, 250)
                else:
                    min_val = random.uniform(10, 50)
                    max_val = random.uniform(100, 500)
                    mean_val = random.uniform(50, 250)
                
                std_val = (max_val - min_val) / 4
                gee_asset_id = f"users/precipitation-project/{index_code.lower()}_{year}"
                
                # Insert or update
                query = """
                    INSERT INTO indices_data 
                    (year, index_code, min_value, max_value, mean_value, std_value, gee_asset_id)
                    VALUES (%s, %s, %s, %s, %s, %s, %s)
                    ON DUPLICATE KEY UPDATE
                    min_value = VALUES(min_value),
                    max_value = VALUES(max_value),
                    mean_value = VALUES(mean_value),
                    std_value = VALUES(std_value),
                    gee_asset_id = VALUES(gee_asset_id)
                """
                
                cursor.execute(query, (
                    year, index_code, min_val, max_val, mean_val, std_val, gee_asset_id
                ))
        
        db.connection.commit()
        print(f"Successfully inserted sample data for {len(indices) * len(years)} records")
        
    except Exception as e:
        print(f"Error inserting data: {e}")
        db.connection.rollback()
    finally:
        cursor.close()
        db.disconnect()

if __name__ == '__main__':
    insert_sample_indices_data()

