# Google Earth Engine Integration Guide

## Overview

This application uses Google Earth Engine (GEE) to visualize spatial precipitation data. The integration allows users to view annual spatial maps of extreme precipitation indices.

## Architecture

### Backend
- Stores GEE asset IDs in MySQL database (`indices_data.gee_asset_id`)
- API endpoint `/api/map` returns asset information

### Frontend
- Uses GEE JavaScript API to load and display map layers
- Initializes GEE on page load
- Loads assets dynamically based on user selection

## Setup Steps

### 1. GEE Account Setup

1. **Sign up:** https://earthengine.google.com/
2. **Wait for approval** (typically 1-2 business days)
3. **Verify access:** Log into GEE Code Editor

### 2. Data Processing

Process CHIRPS data in GEE to create annual index layers:

```javascript
// Example GEE script for processing PRCPTOT
var chirps = ee.ImageCollection('UCSB-CHG/CHIRPS/DAILY');
var startDate = '2020-01-01';
var endDate = '2020-12-31';

var filtered = chirps.filterDate(startDate, endDate);
var annual = filtered.sum();

// Export as asset
Export.image.toAsset({
  image: annual,
  description: 'PRCPTOT_2020',
  assetId: 'users/your-project/precipitation/prcptot_2020',
  region: geometry, // Define your region of interest
  scale: 5000,
  maxPixels: 1e13
});
```

### 3. Update Database

After exporting assets, update your database:

```sql
UPDATE indices_data 
SET gee_asset_id = 'users/your-project/precipitation/prcptot_2020'
WHERE year = 2020 AND index_code = 'PRCPTOT';
```

### 4. Frontend Implementation

The current implementation in `frontend/js/spatial.js` includes a placeholder. For production, update the `displayMap()` function:

```javascript
function displayMap(data) {
    // Initialize GEE Map
    if (typeof ee === 'undefined') {
        console.error('GEE not loaded');
        return;
    }
    
    // Load the asset
    var assetId = data.map.gee_asset_id;
    var image = ee.Image(assetId);
    
    // Define visualization parameters
    var visParams = {
        min: data.map.min_value,
        max: data.map.max_value,
        palette: ['blue', 'cyan', 'yellow', 'red']
    };
    
    // Create map
    var map = new ee.Map('mapContainer');
    map.addLayer(image, visParams, data.index_info.index_name);
    map.setCenter(74.5, 13.5, 7); // Coastal Karnataka coordinates
}
```

## Authentication

### For Development

GEE JavaScript API requires authentication. Users need to:

1. Sign in with Google account
2. Authorize the application
3. Access GEE resources

### For Production

Consider implementing:
- Server-side GEE authentication
- Proxy endpoints to serve map tiles
- Service account authentication

## Asset Naming Convention

Recommended structure:
```
users/your-project/precipitation/{index_code}/{index_code}_{year}
```

Example:
- `users/your-project/precipitation/prcptot/prcptot_2020`
- `users/your-project/precipitation/r95p/r95p_2020`

## Color Scales

Define color scales in your database or configuration:

```json
{
  "palette": ["#000080", "#0000FF", "#00FFFF", "#FFFF00", "#FF0000"],
  "min": 1000,
  "max": 4000
}
```

## Performance Optimization

1. **Pre-compute assets:** Process all years and indices in advance
2. **Use appropriate scale:** Balance detail vs. performance (5000m recommended)
3. **Cache tiles:** GEE automatically caches, but consider additional caching
4. **Limit region:** Define specific region of interest (Coastal Karnataka)

## Troubleshooting

### "GEE not initialized"
- Check if GEE JavaScript API is loaded
- Verify authentication status
- Check browser console for errors

### "Asset not found"
- Verify asset ID in database matches actual GEE asset
- Check asset permissions (should be readable)
- Verify asset exists in your GEE account

### "Map not displaying"
- Check map container element exists
- Verify GEE Map API is available
- Check for JavaScript errors in console

## Alternative: Static Map Tiles

If GEE integration is complex, consider:

1. Export GEE maps as static images
2. Store as files or in cloud storage
3. Display using Leaflet or similar library
4. Update `displayMap()` to load static images

## Resources

- [GEE JavaScript API Docs](https://developers.google.com/earth-engine/guides)
- [GEE Code Editor](https://code.earthengine.google.com/)
- [CHIRPS Dataset](https://developers.google.com/earth-engine/datasets/catalog/UCSB-CHG_CHIRPS_DAILY)

