// Import API functions
import { fetchCryptoPrice, fetchHistoricalPrices, getCoinIdsMapping } from './api.js';

// Currency name mapping
function getCurrencyName(currency) {
    const names = {
        'BTC': 'Bitcoin',
        'ETH': 'Ethereum',
        'SOL': 'Solana',
        'ADA': 'Cardano',
        'DOT': 'Polkadot'
    };
    return names[currency] || currency;
}

// Currency price data (in USDT)
let currencyPrices = {
    'BTC': 42000,
    'ETH': 2200,
    'SOL': 90,
    'ADA': 0.5,
    'DOT': 7
};

// Symbol to CoinGecko ID mapping
let coinIdsMapping = {
    'BTC': 'bitcoin',
    'ETH': 'ethereum',
    'SOL': 'solana',
    'ADA': 'cardano',
    'DOT': 'polkadot'
};

// Initialize price chart
let priceChart;

/**
 * Update currency prices from API
 */
async function updateCurrencyPrices() {
    try {
        // Get updated mapping
        const updatedMapping = await getCoinIdsMapping();
        if (Object.keys(updatedMapping).length > 0) {
            coinIdsMapping = { ...coinIdsMapping, ...updatedMapping };
        }
        
        // Fetch prices for each currency
        const pricePromises = Object.entries(coinIdsMapping).map(async ([symbol, id]) => {
            try {
                const price = await fetchCryptoPrice(id, 'usd');
                if (price) {
                    currencyPrices[symbol] = price;
                }
            } catch (error) {
                console.warn(`Failed to fetch price for ${symbol}:`, error);
            }
        });
        
        await Promise.all(pricePromises);
        console.log('Updated currency prices:', currencyPrices);
        
        // Update UI with new prices
        updatePricesInUI();
        
        return true;
    } catch (error) {
        console.error('Error updating currency prices:', error);
        return false;
    }
}

/**
 * Update prices displayed in the UI
 */
function updatePricesInUI() {
    // Update price elements in the UI
    // This is a placeholder - actual implementation depends on your UI structure
    document.querySelectorAll('[data-currency]').forEach(element => {
        const currency = element.getAttribute('data-currency');
        if (currencyPrices[currency]) {
            element.textContent = currencyPrices[currency].toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });
        }
    });
}

/**
 * Initialize price chart
 */
async function initChart() {
    const ctx = document.getElementById('priceChart').getContext('2d');
    
    try {
        // Fetch historical data
        const historicalData = await fetchHistoricalPrices('bitcoin', 'usd', 7);
        
        if (historicalData.length > 0) {
            // Use API data if available
            priceChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: historicalData.map(item => item.date),
                    datasets: [{
                        label: 'Bitcoin Price (USDT)',
                        data: historicalData.map(item => item.price),
                        borderColor: '#f7931a',
                        backgroundColor: 'rgba(247, 147, 26, 0.1)',
                        tension: 0.3,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'top',
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: false
                        }
                    }
                }
            });
        } else {
            // Fallback to static data if API fails
            console.log('Using fallback static data for chart');
            priceChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6'],
                    datasets: [{
                        label: 'Bitcoin Price (USDT)',
                        data: [41000, 41500, 42000, 41800, 42200, 42500],
                        borderColor: '#f7931a',
                        backgroundColor: 'rgba(247, 147, 26, 0.1)',
                        tension: 0.3,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'top',
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: false
                        }
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error initializing chart:', error);
        // Fallback to static data
        priceChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6'],
                datasets: [{
                    label: 'Bitcoin Price (USDT)',
                    data: [41000, 41500, 42000, 41800, 42200, 42500],
                    borderColor: '#f7931a',
                    backgroundColor: 'rgba(247, 147, 26, 0.1)',
                    tension: 0.3,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'top',
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false
                    }
                }
            }
        });
    }
}

/**
 * Update chart with new data
 */
async function updateChart(currency = 'BTC') {
    if (!priceChart) return;
    
    try {
        const coinId = coinIdsMapping[currency] || 'bitcoin';
        const historicalData = await fetchHistoricalPrices(coinId, 'usd', 7);
        
        if (historicalData.length > 0) {
            priceChart.data.labels = historicalData.map(item => item.date);
            priceChart.data.datasets[0].data = historicalData.map(item => item.price);
            priceChart.data.datasets[0].label = `${getCurrencyName(currency)} Price (USDT)`;
            priceChart.update();
        }
    } catch (error) {
        console.error('Error updating chart:', error);
    }
}

// Export functions for use in other modules
export { currencyPrices, updateCurrencyPrices, updateChart };

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', async function() {
    // Mobile menu toggle functionality
    const menuToggle = document.getElementById('menu-toggle');
    if (menuToggle) {
        menuToggle.addEventListener('click', function() {
            const mobileMenu = document.getElementById('mobile-menu');
            mobileMenu.classList.toggle('hidden');
        });
    }

    // Load initial data and initialize chart
    try {
        // First update currency prices
        await updateCurrencyPrices();
        
        // Then initialize the chart with updated data
        await initChart();
        
        // Set initial strategy overview
        if (typeof updateStrategyOverview === 'function') {
            updateStrategyOverview('okx', 'BTC', 5, 'limit', 70, 30, 12, 26, 2, 10, 500, 20);
        }
        
        // Set up periodic price updates (every 5 minutes)
        setInterval(async () => {
            await updateCurrencyPrices();
            // Optionally update the chart as well
            // await updateChart();
        }, 5 * 60 * 1000);
        
    } catch (error) {
        console.error('Initialization error:', error);
        // Try to initialize chart with static data even if API fails
        if (!priceChart) {
            await initChart();
        }
    }

    // Add event listeners for currency selection change
    const currencySelectors = document.querySelectorAll('select[name="currency"], select[name="trading-pair"]');
    currencySelectors.forEach(selector => {
        selector.addEventListener('change', function() {
            const selectedCurrency = this.value;
            if (selectedCurrency) {
                updateChart(selectedCurrency);
            }
        });
    });
});