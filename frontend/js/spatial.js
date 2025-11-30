// Spatial Visualization Page JavaScript
// Handles map loading, index/year selection, and Google Earth Engine integration

const API_BASE = 'http://localhost:5000/api';

let years = [];
let indices = [];
let map = null;
let currentLayer = null;

// Initialize page
document.addEventListener('DOMContentLoaded', async function() {
    await loadYears();
    await loadIndices();
    
    // Set default values
    if (years.length > 0) {
        document.getElementById('yearSelect').value = years[years.length - 1];
    }
    if (indices.length > 0) {
        document.getElementById('indexSelect').value = indices[0].index_code;
        displayIndexDescription(indices[0]);
    }
    
    // Initialize Google Earth Engine
    initializeGEE();
});

// Load available years
async function loadYears() {
    try {
        const response = await fetch(`${API_BASE}/years`);
        const result = await response.json();
        
        if (result.success) {
            years = result.data;
            const select = document.getElementById('yearSelect');
            select.innerHTML = '<option value="">Select Year</option>';
            years.forEach(year => {
                const option = document.createElement('option');
                option.value = year;
                option.textContent = year;
                select.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Error loading years:', error);
        showError('Failed to load years. Please check your connection.');
    }
}

// Load available indices
async function loadIndices() {
    try {
        const response = await fetch(`${API_BASE}/indices`);
        const result = await response.json();
        
        if (result.success) {
            indices = result.data;
            const select = document.getElementById('indexSelect');
            select.innerHTML = '<option value="">Select Index</option>';
            indices.forEach(index => {
                const option = document.createElement('option');
                option.value = index.index_code;
                option.textContent = `${index.index_code} - ${index.index_name}`;
                select.appendChild(option);
            });
            
            // Display first index description
            if (indices.length > 0) {
                select.addEventListener('change', function() {
                    const selectedIndex = indices.find(i => i.index_code === this.value);
                    if (selectedIndex) {
                        displayIndexDescription(selectedIndex);
                    }
                });
            }
        }
    } catch (error) {
        console.error('Error loading indices:', error);
        showError('Failed to load indices. Please check your connection.');
    }
}

// Display index description
function displayIndexDescription(index) {
    const container = document.getElementById('indexDescription');
    const content = document.getElementById('descriptionContent');
    
    content.innerHTML = `
        <div class="space-y-2">
            <p><strong>Index Code:</strong> ${index.index_code}</p>
            <p><strong>Name:</strong> ${index.index_name}</p>
            <p><strong>Description:</strong> ${index.description || 'No description available'}</p>
            <p><strong>Unit:</strong> ${index.unit || 'N/A'}</p>
        </div>
    `;
    
    container.classList.remove('hidden');
}

// Initialize Google Earth Engine
function initializeGEE() {
    // Check if GEE is available
    if (typeof ee === 'undefined') {
        console.warn('Google Earth Engine API not loaded');
        return;
    }
    
    // Initialize GEE
    ee.initialize(null, null, function() {
        console.log('Google Earth Engine initialized');
        
        // Create a simple map (using Leaflet as fallback if GEE Map not available)
        // For production, you would use actual GEE asset IDs from your database
        setupMap();
    }, function(error) {
        console.error('Error initializing GEE:', error);
        setupMap(); // Fallback to basic map
    });
}

// Setup map (fallback implementation)
function setupMap() {
    const mapContainer = document.getElementById('mapContainer');
    
    // For production, integrate with actual GEE assets
    // This is a placeholder that shows the structure
    mapContainer.innerHTML = `
        <div class="flex items-center justify-center h-full bg-gray-100 text-gray-500">
            <div class="text-center">
                <p class="mb-2">Map will be displayed here</p>
                <p class="text-sm">Select year and index, then click "Load Map"</p>
            </div>
        </div>
    `;
}

// Load map data
document.getElementById('loadMapBtn').addEventListener('click', async function() {
    const year = document.getElementById('yearSelect').value;
    const index = document.getElementById('indexSelect').value;
    
    if (!year || !index) {
        showError('Please select both year and index');
        return;
    }
    
    this.disabled = true;
    this.textContent = 'Loading...';
    
    try {
        const response = await fetch(`${API_BASE}/map?year=${year}&index=${index}`);
        const result = await response.json();
        
        if (result.success) {
            displayMap(result.data);
            updateLegend(result.data);
        } else {
            showError(result.error || 'Failed to load map data');
        }
    } catch (error) {
        console.error('Error loading map:', error);
        showError('Failed to load map. Please check your connection.');
    } finally {
        this.disabled = false;
        this.textContent = 'Load Map';
    }
});

// Display map (placeholder - integrate with actual GEE)
function displayMap(data) {
    const mapContainer = document.getElementById('mapContainer');
    
    // In production, this would load the actual GEE asset
    // For now, show a placeholder with data info
    mapContainer.innerHTML = `
        <div class="w-full h-full bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600 flex items-center justify-center text-white">
            <div class="text-center p-8">
                <svg class="w-24 h-24 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"></path>
                </svg>
                <h3 class="text-2xl font-semibold mb-2">Map Visualization</h3>
                <p class="mb-1">Index: ${data.map.index_code}</p>
                <p class="mb-1">Year: ${data.map.year}</p>
                <p class="text-sm opacity-90">GEE Asset ID: ${data.map.gee_asset_id || 'N/A'}</p>
                <p class="text-sm mt-4 opacity-75">In production, this would display the actual GEE map layer</p>
            </div>
        </div>
    `;
}

// Update legend
function updateLegend(data) {
    const legendContainer = document.getElementById('legendContainer');
    const legendContent = document.getElementById('legendContent');
    
    if (data.map.min_value !== null && data.map.max_value !== null) {
        legendContent.innerHTML = `
            <div class="space-y-2">
                <div><strong>Min Value:</strong> ${data.map.min_value.toFixed(2)} ${data.index_info?.unit || ''}</div>
                <div><strong>Max Value:</strong> ${data.map.max_value.toFixed(2)} ${data.index_info?.unit || ''}</div>
                <div><strong>Mean Value:</strong> ${data.map.mean_value ? data.map.mean_value.toFixed(2) : 'N/A'} ${data.index_info?.unit || ''}</div>
            </div>
        `;
        legendContainer.classList.remove('hidden');
    }
}

// Show error message
function showError(message) {
    // Simple error display - can be enhanced with a toast notification
    alert(message);
}

