# Setup Guide

## Quick Start

### 1. Prerequisites Installation

**Python:**
- Download and install Python 3.8+ from https://www.python.org/downloads/
- Verify installation: `python --version`

**MySQL:**
- Download and install MySQL 5.7+ from https://dev.mysql.com/downloads/mysql/
- Or use XAMPP/WAMP which includes MySQL
- Verify installation: `mysql --version`

### 2. Database Setup

1. **Start MySQL service:**
   ```bash
   # Windows (if using XAMPP, start MySQL from XAMPP Control Panel)
   # Linux/Mac
   sudo systemctl start mysql
   ```

2. **Create database and import schema:**
   ```bash
   mysql -u root -p
   ```
   
   Then in MySQL prompt:
   ```sql
   CREATE DATABASE precipitation_db;
   EXIT;
   ```
   
   Import schema:
   ```bash
   mysql -u root -p precipitation_db < database/schema.sql
   ```

3. **Verify tables were created:**
   ```bash
   mysql -u root -p precipitation_db -e "SHOW TABLES;"
   ```

### 3. Backend Setup

1. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Create environment file:**
   - Copy `.env.example` to `.env` in the project root
   - Edit `.env` with your database credentials:
     ```
     DB_HOST=localhost
     DB_NAME=precipitation_db
     DB_USER=root
     DB_PASSWORD=your_mysql_password
     DB_PORT=3306
     ```

3. **Populate sample data (optional):**
   ```bash
   cd backend
   python scripts/sample_data.py
   ```

### 4. Run the Application

**Option 1: Using run.py (Recommended)**
```bash
python run.py
```

**Option 2: Direct Flask run**
```bash
cd backend
python app.py
```

The server will start at `http://localhost:5000`

### 5. Access the Application

Open your browser and navigate to:
- Home: http://localhost:5000/
- Spatial Visualization: http://localhost:5000/spatial.html
- Time Series: http://localhost:5000/timeseries.html

## Google Earth Engine Setup

### 1. Create GEE Account

1. Go to https://earthengine.google.com/
2. Sign up with your Google account
3. Wait for approval (usually takes 1-2 days)

### 2. Authenticate

1. Install Earth Engine Python API:
   ```bash
   pip install earthengine-api
   ```

2. Authenticate:
   ```bash
   earthengine authenticate
   ```

3. Initialize:
   ```python
   import ee
   ee.Initialize()
   ```

### 3. Upload Assets

For production use, you'll need to:

1. Process CHIRPS data in Google Earth Engine
2. Export processed indices as GEE assets
3. Update `gee_asset_id` in your `indices_data` table

Example GEE asset ID format:
```
users/your-project/precipitation/prcptot_2020
```

### 4. Frontend Integration

The frontend JavaScript (`frontend/js/spatial.js`) includes GEE initialization. For production:

1. Update the `displayMap()` function to load actual GEE assets
2. Use GEE JavaScript API to visualize layers
3. Add proper authentication handling

## Troubleshooting

### Database Connection Issues

**Error: "Access denied for user"**
- Check username and password in `.env`
- Verify MySQL user has proper permissions:
  ```sql
  GRANT ALL PRIVILEGES ON precipitation_db.* TO 'root'@'localhost';
  FLUSH PRIVILEGES;
  ```

**Error: "Can't connect to MySQL server"**
- Ensure MySQL service is running
- Check `DB_HOST` and `DB_PORT` in `.env`

### Flask Server Issues

**Error: "Module not found"**
- Ensure you're in the correct directory
- Install all requirements: `pip install -r requirements.txt`
- Check Python path includes backend directory

**Error: "Port already in use"**
- Change port in `run.py` or `backend/app.py`
- Or stop the process using port 5000

### Frontend Issues

**API calls failing**
- Check backend is running on port 5000
- Verify CORS is enabled (should be automatic)
- Check browser console for errors
- Ensure API_BASE URL in JavaScript matches backend URL

**Maps not loading**
- GEE integration requires proper setup (see above)
- Check browser console for GEE authentication errors
- Verify GEE assets exist and are accessible

## Production Deployment

### Environment Variables

For production, set:
```
FLASK_ENV=production
FLASK_DEBUG=False
```

### Database

- Use a production MySQL server
- Set up proper backups
- Use connection pooling for better performance

### Frontend

- Consider using a CDN for static assets
- Minify JavaScript and CSS
- Enable caching headers

### Security

- Never commit `.env` file
- Use strong database passwords
- Enable HTTPS in production
- Implement rate limiting for API endpoints

## Next Steps

1. **Add Real Data:**
   - Process CHIRPS data using Python scripts
   - Upload to GEE or store locally
   - Import into MySQL database

2. **Enhance GEE Integration:**
   - Implement actual map layer loading
   - Add interactive map controls
   - Include proper legends and color scales

3. **Add Features:**
   - User authentication (if needed)
   - Data export functionality
   - Advanced filtering options
   - Comparison between multiple indices

