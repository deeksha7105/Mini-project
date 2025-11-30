# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Endpoints

### 1. Get All Indices
**GET** `/indices`

Returns a list of all available ETCCDI indices.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "index_code": "PRCPTOT",
      "index_name": "Annual Total Precipitation",
      "description": "Total annual precipitation from days with precipitation >= 1mm",
      "unit": "mm"
    },
    ...
  ]
}
```

### 2. Get All Years
**GET** `/years`

Returns a list of all available years.

**Response:**
```json
{
  "success": true,
  "data": [1981, 1982, 1983, ...]
}
```

### 3. Get Index Information
**GET** `/index/<index_code>`

Returns detailed information about a specific index.

**Parameters:**
- `index_code` (path): The code of the index (e.g., "PRCPTOT")

**Response:**
```json
{
  "success": true,
  "data": {
    "index_code": "PRCPTOT",
    "index_name": "Annual Total Precipitation",
    "description": "Total annual precipitation from days with precipitation >= 1mm",
    "unit": "mm",
    "formula": "..."
  }
}
```

### 4. Get Map Data
**GET** `/map?year=<year>&index=<index_code>`

Returns map data for a specific year and index.

**Parameters:**
- `year` (query): The year (e.g., 2020)
- `index` (query): The index code (e.g., "PRCPTOT")

**Response:**
```json
{
  "success": true,
  "data": {
    "map": {
      "year": 2020,
      "index_code": "PRCPTOT",
      "min_value": 1000.5,
      "max_value": 3500.2,
      "mean_value": 2200.8,
      "gee_asset_id": "users/your-project/precipitation_2020",
      "color_scale": {...}
    },
    "index_info": {
      "index_code": "PRCPTOT",
      "index_name": "Annual Total Precipitation",
      "description": "...",
      "unit": "mm"
    }
  }
}
```

### 5. Get Time Series Data
**GET** `/timeseries?index=<index_code>&from=<year>&to=<year>`

Returns time series data for an index within a year range.

**Parameters:**
- `index` (query): The index code
- `from` (query): Start year
- `to` (query): End year

**Response:**
```json
{
  "success": true,
  "data": {
    "timeseries": [
      {
        "year": 1981,
        "mean_value": 2100.5,
        "min_value": 1500.2,
        "max_value": 3200.8,
        "std_value": 250.3
      },
      ...
    ],
    "index_info": {...},
    "statistics": {
      "mean": 2200.5,
      "min": 1500.2,
      "max": 3500.8,
      "trend": "increasing"
    }
  }
}
```

### 6. Get Correlation Data
**GET** `/correlation?index=<index_code>`

Returns correlation data for an index with atmospheric patterns.

**Parameters:**
- `index` (query): The index code

**Response:**
```json
{
  "success": true,
  "data": {
    "correlations": [
      {
        "atmospheric_pattern": "ENSO",
        "correlation_coefficient": 0.45,
        "p_value": 0.001,
        "correlation_type": "linear",
        "interpretation": "Moderate positive correlation with ENSO..."
      },
      ...
    ],
    "index_info": {...}
  }
}
```

## Error Responses

All endpoints may return error responses in the following format:

```json
{
  "success": false,
  "error": "Error message description"
}
```

Common HTTP status codes:
- `400`: Bad Request (missing or invalid parameters)
- `404`: Not Found (resource doesn't exist)
- `500`: Internal Server Error (server-side error)

