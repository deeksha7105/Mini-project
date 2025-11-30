# Extreme Precipitation Explorer - Coastal Karnataka

A modern web application for visualizing and analyzing extreme precipitation indices using Google Earth Engine and CHIRPS rainfall data.

## Features

- **Spatial Visualization**: Explore annual spatial maps of ETCCDI indices using Google Earth Engine
- **Time Series Analysis**: Examine temporal trends and patterns in precipitation indices
- **Correlation Analysis**: Investigate relationships between precipitation extremes and atmospheric circulation patterns (ENSO, IOD, etc.)
- **Modern UI**: Clean, minimalist interface with smooth animations and responsive design

## Technology Stack

### Frontend
- HTML5, CSS3, JavaScript
- TailwindCSS for styling
- Chart.js for data visualization
- Google Earth Engine JavaScript API

### Backend
- Python Flask
- MySQL database
- RESTful API endpoints

## Project Structure

```
.
├── frontend/
│   ├── pages/          # HTML pages
│   ├── components/      # Reusable components
│   ├── styles/          # CSS files
│   └── js/              # JavaScript files
├── backend/
│   ├── routes/          # API routes
│   ├── controllers/     # Business logic
│   ├── models/          # Database models
│   └── scripts/         # Python preprocessing scripts
├── database/
│   └── schema.sql       # Database schema
└── docs/                # Documentation

```

## Setup Instructions

### Prerequisites

- Python 3.8 or higher
- MySQL 5.7 or higher
- Node.js (optional, for development tools)

### 1. Database Setup

1. Create a MySQL database:
```sql
CREATE DATABASE precipitation_db;
```

2. Import the schema:
```bash
mysql -u root -p precipitation_db < database/schema.sql
```

### 2. Backend Setup

1. Install Python dependencies:
```bash
pip install -r requirements.txt
```

2. Create a `.env` file in the `backend/` directory:
```env
DB_HOST=localhost
DB_NAME=precipitation_db
DB_USER=root
DB_PASSWORD=your_password
DB_PORT=3306
```

3. Run the Flask application:
```bash
cd backend
python app.py
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup

The frontend is served statically by Flask. Simply open:
- `http://localhost:5000/` for the home page
- `http://localhost:5000/spatial.html` for spatial visualization
- `http://localhost:5000/timeseries.html` for time series and correlation analysis

### 4. Google Earth Engine Setup

1. Sign up for a Google Earth Engine account at https://earthengine.google.com/
2. Authenticate your account
3. Update the GEE asset IDs in your database with actual asset paths
4. The frontend JavaScript will automatically load GEE maps when data is available

## API Endpoints

### Indices
- `GET /api/indices` - Get all available ETCCDI indices
- `GET /api/years` - Get all available years
- `GET /api/index/<index_code>` - Get detailed information about a specific index

### Map Data
- `GET /api/map?year=<year>&index=<index_code>` - Get map data for a specific year and index

### Time Series
- `GET /api/timeseries?index=<index_code>&from=<year>&to=<year>` - Get time series data

### Correlation
- `GET /api/correlation?index=<index_code>` - Get correlation data for an index

## ETCCDI Indices

The application supports the following extreme precipitation indices:

- **PRCPTOT**: Annual Total Precipitation
- **R95p**: Very Wet Days (95th percentile)
- **R99p**: Extremely Wet Days (99th percentile)
- **CDD**: Consecutive Dry Days
- **CWD**: Consecutive Wet Days
- **SDII**: Simple Daily Intensity Index
- **R10, R20, R30**: Number of Heavy/Very Heavy/Extremely Heavy Precipitation Days
- **RX1day, RX3day, RX5day**: Maximum 1-day, 3-day, 5-day Precipitation

## Data Sources

- **CHIRPS**: Climate Hazards Group InfraRed Precipitation with Station data
- **Atmospheric Indices**: ENSO, IOD, and other circulation patterns
- **Precomputed ETCCDI Results**: Stored in MySQL database

## Development

### Adding New Indices

1. Add the index to `database/schema.sql` in the `meta_index_info` table
2. Import the corresponding data into `indices_data` table
3. The frontend will automatically pick up the new index

### Adding Correlation Data

1. Compute correlation coefficients using your analysis scripts
2. Insert results into `correlation_results` table
3. Include both linear and non-linear relationships as specified

## Performance

- Maps load in under 2 seconds
- Time series and correlation data load in under 1 second
- Efficient database queries with proper indexing

## License

This project is for educational and research purposes.

## Contact

For questions or issues, please refer to the project documentation.

