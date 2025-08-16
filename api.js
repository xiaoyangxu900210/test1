// Crypto API module to fetch real-time cryptocurrency data

// API base URLs
const API_BASE_URLS = {
    COINGECKO: 'https://api.coingecko.com/api/v3',
    CRYPTOCOMPARE: 'https://min-api.cryptocompare.com/data'
};

/**
 * Fetch current price for a cryptocurrency
 * @param {string} coinId - CoinGecko coin ID (e.g., 'bitcoin', 'ethereum')
 * @param {string} currency - Fiat currency (e.g., 'usd', 'eur')
 * @returns {Promise<number>} - Current price
 */
export async function fetchCryptoPrice(coinId, currency = 'usd') {
    try {
        const response = await fetch(`${API_BASE_URLS.COINGECKO}/simple/price?ids=${coinId}&vs_currencies=${currency}`);
        const data = await response.json();
        return data[coinId][currency];
    } catch (error) {
        console.error('Error fetching crypto price:', error);
        return null;
    }
}

/**
 * Fetch historical price data for a cryptocurrency
 * @param {string} coinId - CoinGecko coin ID
 * @param {string} currency - Fiat currency
 * @param {number} days - Number of days of historical data to fetch
 * @returns {Promise<Array>} - Array of historical price data points
 */
export async function fetchHistoricalPrices(coinId, currency = 'usd', days = 7) {
    try {
        const response = await fetch(`${API_BASE_URLS.COINGECKO}/coins/${coinId}/market_chart?vs_currency=${currency}&days=${days}`);
        const data = await response.json();
        
        // Format data for Chart.js
        return data.prices.map(item => ({
            date: new Date(item[0]).toLocaleDateString(),
            price: item[1]
        }));
    } catch (error) {
        console.error('Error fetching historical prices:', error);
        return [];
    }
}

/**
 * Fetch market data for multiple cryptocurrencies
 * @param {Array} coinIds - Array of CoinGecko coin IDs
 * @param {string} currency - Fiat currency
 * @returns {Promise<Array>} - Array of market data
 */
export async function fetchMarketData(coinIds, currency = 'usd') {
    try {
        const ids = coinIds.join(',');
        const response = await fetch(`${API_BASE_URLS.COINGECKO}/coins/markets?vs_currency=${currency}&ids=${ids}&order=market_cap_desc&per_page=100&page=1&sparkline=false`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching market data:', error);
        return [];
    }
}

/**
 * Get exchange information
 * @param {string} exchangeId - Exchange ID
 * @returns {Promise<Object>} - Exchange information
 */
export async function fetchExchangeInfo(exchangeId) {
    try {
        const response = await fetch(`${API_BASE_URLS.COINGECKO}/exchanges/${exchangeId}`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching exchange info:', error);
        return null;
    }
}

/**
 * Get supported coins list
 * @returns {Promise<Array>} - List of supported coins
 */
export async function fetchSupportedCoins() {
    try {
        const response = await fetch(`${API_BASE_URLS.COINGECKO}/coins/list`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching supported coins:', error);
        return [];
    }
}

/**
 * Get coin IDs mapping (symbol to CoinGecko ID)
 * @returns {Promise<Object>} - Mapping from symbol to ID
 */
export async function getCoinIdsMapping() {
    const coins = await fetchSupportedCoins();
    const mapping = {};
    coins.forEach(coin => {
        mapping[coin.symbol.toUpperCase()] = coin.id;
    });
    return mapping;
}

// Export base URLs for direct access
export { API_BASE_URLS };