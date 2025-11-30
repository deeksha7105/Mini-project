-- Database schema for Extreme Precipitation Analysis
-- MySQL Database Schema

CREATE DATABASE IF NOT EXISTS precipitation_db;
USE precipitation_db;

-- Table: Meta information about ETCCDI indices
CREATE TABLE IF NOT EXISTS meta_index_info (
    id INT AUTO_INCREMENT PRIMARY KEY,
    index_code VARCHAR(20) UNIQUE NOT NULL,
    index_name VARCHAR(100) NOT NULL,
    description TEXT,
    unit VARCHAR(20),
    formula TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: Available years
CREATE TABLE IF NOT EXISTS years_available (
    id INT AUTO_INCREMENT PRIMARY KEY,
    year INT UNIQUE NOT NULL,
    data_status VARCHAR(20) DEFAULT 'available',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: Indices data (spatial and temporal)
CREATE TABLE IF NOT EXISTS indices_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    year INT NOT NULL,
    index_code VARCHAR(20) NOT NULL,
    min_value DECIMAL(10, 4),
    max_value DECIMAL(10, 4),
    mean_value DECIMAL(10, 4),
    std_value DECIMAL(10, 4),
    gee_asset_id VARCHAR(255),
    color_scale JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (index_code) REFERENCES meta_index_info(index_code),
    FOREIGN KEY (year) REFERENCES years_available(year),
    UNIQUE KEY unique_year_index (year, index_code)
);

-- Table: Correlation results
CREATE TABLE IF NOT EXISTS correlation_results (
    id INT AUTO_INCREMENT PRIMARY KEY,
    index_code VARCHAR(20) NOT NULL,
    atmospheric_pattern VARCHAR(50) NOT NULL,
    correlation_coefficient DECIMAL(5, 4) NOT NULL,
    p_value DECIMAL(10, 8),
    correlation_type VARCHAR(20) DEFAULT 'linear', -- 'linear' or 'non-linear'
    interpretation TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (index_code) REFERENCES meta_index_info(index_code),
    UNIQUE KEY unique_index_pattern (index_code, atmospheric_pattern)
);

-- Insert sample ETCCDI indices
INSERT INTO meta_index_info (index_code, index_name, description, unit) VALUES
('PRCPTOT', 'Annual Total Precipitation', 'Total annual precipitation from days with precipitation >= 1mm', 'mm'),
('R95p', 'Very Wet Days', 'Annual total precipitation from days > 95th percentile', 'mm'),
('R99p', 'Extremely Wet Days', 'Annual total precipitation from days > 99th percentile', 'mm'),
('CDD', 'Consecutive Dry Days', 'Maximum number of consecutive days with precipitation < 1mm', 'days'),
('CWD', 'Consecutive Wet Days', 'Maximum number of consecutive days with precipitation >= 1mm', 'days'),
('SDII', 'Simple Daily Intensity Index', 'Annual total precipitation divided by number of wet days', 'mm/day'),
('R10', 'Number of Heavy Precipitation Days', 'Annual count of days with precipitation >= 10mm', 'days'),
('R20', 'Number of Very Heavy Precipitation Days', 'Annual count of days with precipitation >= 20mm', 'days'),
('R30', 'Number of Extremely Heavy Precipitation Days', 'Annual count of days with precipitation >= 30mm', 'days'),
('RX1day', 'Max 1-day Precipitation', 'Annual maximum 1-day precipitation', 'mm'),
('RX3day', 'Max 3-day Precipitation', 'Annual maximum consecutive 3-day precipitation', 'mm'),
('RX5day', 'Max 5-day Precipitation', 'Annual maximum consecutive 5-day precipitation', 'mm')
ON DUPLICATE KEY UPDATE index_name=VALUES(index_name);

-- Insert sample years (1981-2020)
INSERT INTO years_available (year) VALUES
(1981), (1982), (1983), (1984), (1985), (1986), (1987), (1988), (1989), (1990),
(1991), (1992), (1993), (1994), (1995), (1996), (1997), (1998), (1999), (2000),
(2001), (2002), (2003), (2004), (2005), (2006), (2007), (2008), (2009), (2010),
(2011), (2012), (2013), (2014), (2015), (2016), (2017), (2018), (2019), (2020)
ON DUPLICATE KEY UPDATE year=VALUES(year);

-- Sample correlation data
INSERT INTO correlation_results (index_code, atmospheric_pattern, correlation_coefficient, p_value, correlation_type, interpretation) VALUES
('PRCPTOT', 'ENSO', 0.45, 0.001, 'linear', 'Moderate positive correlation with ENSO. El Niño years tend to have higher precipitation totals.'),
('PRCPTOT', 'IOD', 0.32, 0.005, 'linear', 'Weak to moderate positive correlation with Indian Ocean Dipole.'),
('R95p', 'ENSO', 0.52, 0.0001, 'linear', 'Strong positive correlation with ENSO. Extreme wet days increase during El Niño events.'),
('R99p', 'ENSO', 0.48, 0.0005, 'linear', 'Moderate to strong correlation with ENSO. Extremely wet days show significant relationship.'),
('CDD', 'ENSO', -0.38, 0.002, 'linear', 'Negative correlation with ENSO. El Niño years have fewer consecutive dry days.'),
('CWD', 'ENSO', 0.41, 0.001, 'linear', 'Positive correlation with ENSO. More consecutive wet days during El Niño.'),
('RX1day', 'IOD', 0.35, 0.003, 'non-linear', 'Non-linear relationship with IOD. Extreme single-day events show complex patterns.'),
('RX5day', 'ENSO', 0.44, 0.001, 'linear', 'Moderate correlation with ENSO for multi-day extreme events.')
ON DUPLICATE KEY UPDATE correlation_coefficient=VALUES(correlation_coefficient);

