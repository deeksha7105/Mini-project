// Time Series and Correlation Analysis Page JavaScript
// Handles time series charts and correlation visualizations

const API_BASE = 'http://localhost:5000/api';

let indices = [];
let timeseriesChart = null;
let correlationChart = null;

// Initialize page
document.addEventListener('DOMContentLoaded', async function() {
    await loadIndices();
    
    // Set default year range
    document.getElementById('yearFrom').value = 1981;
    document.getElementById('yearTo').value = 2020;
    
    // Initialize charts
    initializeCharts();
});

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
            
            // Display description when index changes
            select.addEventListener('change', async function() {
                if (this.value) {
                    await loadIndexInfo(this.value);
                }
            });
        }
    } catch (error) {
        console.error('Error loading indices:', error);
        showError('Failed to load indices. Please check your connection.');
    }
}

// Load index information
async function loadIndexInfo(indexCode) {
    try {
        const response = await fetch(`${API_BASE}/index/${indexCode}`);
        const result = await response.json();
        
        if (result.success) {
            displayIndexDescription(result.data);
        }
    } catch (error) {
        console.error('Error loading index info:', error);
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

// Initialize charts
function initializeCharts() {
    // Time series chart
    const tsCtx = document.getElementById('timeseriesChart').getContext('2d');
    timeseriesChart = new Chart(tsCtx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Mean Value',
                data: [],
                borderColor: 'rgb(59, 130, 246)',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Time Series Analysis'
                },
                legend: {
                    display: true
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    title: {
                        display: true,
                        text: 'Value'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Year'
                    }
                }
            }
        }
    });
    
    // Correlation chart
    const corrCtx = document.getElementById('correlationChart').getContext('2d');
    correlationChart = new Chart(corrCtx, {
        type: 'bar',
        data: {
            labels: [],
            datasets: [{
                label: 'Correlation Coefficient',
                data: [],
                backgroundColor: function(context) {
                    const value = context.parsed.y;
                    if (value > 0) {
                        return 'rgba(34, 197, 94, 0.7)'; // Green for positive
                    } else {
                        return 'rgba(239, 68, 68, 0.7)'; // Red for negative
                    }
                },
                borderColor: function(context) {
                    const value = context.parsed.y;
                    if (value > 0) {
                        return 'rgb(34, 197, 94)';
                    } else {
                        return 'rgb(239, 68, 68)';
                    }
                },
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Correlation with Atmospheric Patterns'
                },
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    min: -1,
                    max: 1,
                    title: {
                        display: true,
                        text: 'Correlation Coefficient'
                    }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Atmospheric Pattern'
                    }
                }
            }
        }
    });
}

// Load analysis data
document.getElementById('loadDataBtn').addEventListener('click', async function() {
    const index = document.getElementById('indexSelect').value;
    const yearFrom = parseInt(document.getElementById('yearFrom').value);
    const yearTo = parseInt(document.getElementById('yearTo').value);
    
    if (!index) {
        showError('Please select an index');
        return;
    }
    
    if (!yearFrom || !yearTo) {
        showError('Please enter both start and end years');
        return;
    }
    
    if (yearFrom > yearTo) {
        showError('Start year must be less than or equal to end year');
        return;
    }
    
    this.disabled = true;
    this.textContent = 'Loading...';
    
    try {
        // Load time series data
        const tsResponse = await fetch(`${API_BASE}/timeseries?index=${index}&from=${yearFrom}&to=${yearTo}`);
        const tsResult = await tsResponse.json();
        
        // Load correlation data
        const corrResponse = await fetch(`${API_BASE}/correlation?index=${index}`);
        const corrResult = await corrResponse.json();
        
        if (tsResult.success) {
            updateTimeSeriesChart(tsResult.data);
        }
        
        if (corrResult.success) {
            updateCorrelationChart(corrResult.data);
        }
        
    } catch (error) {
        console.error('Error loading data:', error);
        showError('Failed to load data. Please check your connection.');
    } finally {
        this.disabled = false;
        this.textContent = 'Load Analysis';
    }
});

// Update time series chart
function updateTimeSeriesChart(data) {
    const years = data.timeseries.map(d => d.year);
    const values = data.timeseries.map(d => d.mean_value);
    
    timeseriesChart.data.labels = years;
    timeseriesChart.data.datasets[0].data = values;
    timeseriesChart.data.datasets[0].label = `${data.index_info.index_code} (${data.index_info.unit || ''})`;
    timeseriesChart.update();
    
    // Update statistics
    if (data.statistics) {
        const statsContainer = document.getElementById('timeseriesStats');
        document.getElementById('statMean').textContent = data.statistics.mean ? data.statistics.mean.toFixed(2) : 'N/A';
        document.getElementById('statMin').textContent = data.statistics.min ? data.statistics.min.toFixed(2) : 'N/A';
        document.getElementById('statMax').textContent = data.statistics.max ? data.statistics.max.toFixed(2) : 'N/A';
        statsContainer.classList.remove('hidden');
        
        // Update interpretation
        const interpretationBox = document.getElementById('interpretationBox');
        const interpretationContent = document.getElementById('interpretationContent');
        
        const trend = data.statistics.trend;
        const trendText = trend === 'increasing' ? 'increasing' : trend === 'decreasing' ? 'decreasing' : 'relatively stable';
        
        interpretationContent.innerHTML = `
            <p class="mb-2">The time series shows a <strong>${trendText}</strong> trend over the selected period.</p>
            <p class="mb-2">Mean value: <strong>${data.statistics.mean ? data.statistics.mean.toFixed(2) : 'N/A'}</strong> ${data.index_info.unit || ''}</p>
            <p>This analysis helps identify long-term patterns and variability in extreme precipitation events.</p>
        `;
        
        interpretationBox.classList.remove('hidden');
    }
}

// Update correlation chart
function updateCorrelationChart(data) {
    const patterns = data.correlations.map(c => c.atmospheric_pattern);
    const coefficients = data.correlations.map(c => parseFloat(c.correlation_coefficient));
    
    correlationChart.data.labels = patterns;
    correlationChart.data.datasets[0].data = coefficients;
    correlationChart.update();
    
    // Display correlation details
    const detailsContainer = document.getElementById('correlationDetails');
    detailsContainer.innerHTML = '';
    
    data.correlations.forEach(corr => {
        const card = document.createElement('div');
        card.className = 'bg-gray-50 rounded-lg p-4';
        
        const strength = Math.abs(parseFloat(corr.correlation_coefficient));
        let strengthText = '';
        if (strength > 0.7) strengthText = 'Very Strong';
        else if (strength > 0.5) strengthText = 'Strong';
        else if (strength > 0.3) strengthText = 'Moderate';
        else strengthText = 'Weak';
        
        const direction = parseFloat(corr.correlation_coefficient) > 0 ? 'positive' : 'negative';
        const typeBadge = corr.correlation_type === 'non-linear' 
            ? '<span class="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded">Non-linear</span>'
            : '<span class="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">Linear</span>';
        
        card.innerHTML = `
            <div class="flex justify-between items-start mb-2">
                <h3 class="font-semibold text-gray-800">${corr.atmospheric_pattern}</h3>
                ${typeBadge}
            </div>
            <div class="text-sm text-gray-600 space-y-1">
                <p><strong>Correlation:</strong> ${parseFloat(corr.correlation_coefficient).toFixed(3)} (${strengthText}, ${direction})</p>
                ${corr.p_value ? `<p><strong>P-value:</strong> ${parseFloat(corr.p_value).toFixed(4)}</p>` : ''}
                ${corr.interpretation ? `<p class="mt-2 italic">${corr.interpretation}</p>` : ''}
            </div>
        `;
        
        detailsContainer.appendChild(card);
    });
}

// Show error message
function showError(message) {
    alert(message);
}

