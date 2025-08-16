// 全局变量存储图表实例
let equityCurveChart, drawdownChart, winLossChart, indicatorsChart, strategyMiniChart;

// Import language loader
import langLoader from './lang-loader.js';

// Import API functions from fixes.js
import { currencyPrices, updateCurrencyPrices, updateChart } from './fixes.js';

// Initialize after DOM is loaded
window.addEventListener('DOMContentLoaded', async function() {
    // Load language files
    await langLoader.loadLanguages();

    // Initialize parameter group collapsible function
    initParamCollapsible();

    // Initialize language switchers
    initLanguageSwitchers();

    // Fix generate button position
    fixGenerateButton();

    // Unify input control styles
    unifyInputStyles();

    // Add icons for parameter groups
    addParamGroupIcons();

    // Initialize result card buttons
    initCardButtons();

    // Add generate strategy button click event
    document.getElementById('generate-btn')?.addEventListener('click', generateStrategy);

    // Lazy load charts
    setTimeout(lazyLoadCharts, 1000);
});

// Get current language
function getCurrentLang() {
    return langLoader.getCurrentLang();
}

// 参数组折叠功能
function initParamCollapsible() {
    const paramGroups = document.querySelectorAll('.param-group');
    paramGroups.forEach(group => {
        const header = group.querySelector('.param-group-header');
        const content = group.querySelector('.param-group-content');
        const icon = group.querySelector('.param-group-icon');
        
        if (header && content && icon) {
            header.addEventListener('click', () => {
                content.classList.toggle('hidden');
                icon.classList.toggle('rotate-180');
            });
        }
    });
}

// 固定生成按钮位置
function fixGenerateButton() {
    const generateBtn = document.getElementById('generate-btn');
    if (!generateBtn) return;
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 300) {
            generateBtn.classList.add('fixed', 'bottom-6', 'right-6', 'z-50', 'shadow-lg');
            generateBtn.classList.remove('mt-6');
        } else {
            generateBtn.classList.remove('fixed', 'bottom-6', 'right-6', 'z-50', 'shadow-lg');
            generateBtn.classList.add('mt-6');
        }
    });
}

// 统一输入控件样式
function unifyInputStyles() {
    const inputs = document.querySelectorAll('input[type="range"], input[type="number"], select');
    inputs.forEach(input => {
        input.classList.add('form-control');
        
        // Add real-time value display for sliders
        if (input.type === 'range') {
            const valueDisplay = document.createElement('span');
            valueDisplay.classList.add('range-value');
            valueDisplay.textContent = input.value;
            input.parentNode.appendChild(valueDisplay);
            
            input.addEventListener('input', () => {
                valueDisplay.textContent = input.value;
            });
        }
    });
}

// 为参数组添加图标
function addParamGroupIcons() {
    const paramGroups = document.querySelectorAll('.param-group-header');
    paramGroups.forEach((header, index) => {
        const icons = [
            '📊', '🛡️', '⚙️', '📈', '💹', '🔄'
        ];
        
        const iconSpan = document.createElement('span');
        iconSpan.classList.add('param-group-icon');
        iconSpan.textContent = icons[index % icons.length];
        iconSpan.style.marginRight = '8px';
        
        header.prepend(iconSpan);
    });
}

// 初始化语言切换器
function initLanguageSwitchers() {
    // Add callback for language change
        langLoader.onLanguageChange((currentLang, translations) => {
            // Update all elements with data-i18n attribute
            document.querySelectorAll('[data-i18n]').forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (translations[key]) {
                    // Handle translations with placeholders
                    if (key === 'strategy-score' && el.textContent.includes('/100')) {
                        const score = el.textContent.match(/\d+/)[0];
                        el.textContent = translations['strategy-score'].replace('{score}', score);
                    } else if (key === 'risk-level' && el.textContent.includes('风险')) {
                        const levelText = el.textContent.includes('中等') ? translations['risk-level-medium'] : '';
                        el.textContent = translations['risk-level'].replace('{level}', levelText);
                    } else {
                        el.textContent = translations[key];
                    }
                }
            });

            // Update chart labels
            updateChartLabels(translations);
        });

    
    const langZh = document.getElementById('lang-zh');
    const langEn = document.getElementById('lang-en');
    const mobileLangZh = document.getElementById('mobile-lang-zh');
    const mobileLangEn = document.getElementById('mobile-lang-en');
    
    // 为语言切换按钮添加事件监听器（如果元素存在）
    if (langZh) {
        langZh.addEventListener('click', () => langLoader.switchLanguage('zh'));
    }
    
    if (langEn) {
        langEn.addEventListener('click', () => langLoader.switchLanguage('en'));
    }
    
    if (mobileLangZh) {
        mobileLangZh.addEventListener('click', () => langLoader.switchLanguage('zh'));
    }
    
    if (mobileLangEn) {
        mobileLangEn.addEventListener('click', () => langLoader.switchLanguage('en'));
    }

    // 初始化语言按钮状态
    updateLanguageButtonStates(langLoader.getCurrentLang());
}

// Update language switch button states
function updateLanguageButtonStates(lang) {
    // Desktop buttons
    const langZh = document.getElementById('lang-zh');
    const langEn = document.getElementById('lang-en');
    
    if (langZh && langEn) {
        if (lang === 'zh') {
            langZh.classList.add('bg-accent-green');
            langZh.classList.remove('bg-gray-700');
            langEn.classList.add('bg-gray-700');
            langEn.classList.remove('bg-accent-green');
        } else {
            langEn.classList.add('bg-accent-green');
            langEn.classList.remove('bg-gray-700');
            langZh.classList.add('bg-gray-700');
            langZh.classList.remove('bg-accent-green');
        }
    }
    
    // Mobile buttons
    const mobileLangZh = document.getElementById('mobile-lang-zh');
    const mobileLangEn = document.getElementById('mobile-lang-en');
    
    if (mobileLangZh && mobileLangEn) {
        if (lang === 'zh') {
            mobileLangZh.classList.add('bg-accent-green');
            mobileLangZh.classList.remove('bg-gray-700');
            mobileLangEn.classList.add('bg-gray-700');
            mobileLangEn.classList.remove('bg-accent-green');
        } else {
            mobileLangEn.classList.add('bg-accent-green');
            mobileLangEn.classList.remove('bg-gray-700');
            mobileLangZh.classList.add('bg-gray-700');
            mobileLangZh.classList.remove('bg-accent-green');
        }
    }
}

// Update chart labels
function updateChartLabels(currentTranslations = langLoader.translations[langLoader.getCurrentLang()]) {
    // Update price chart
    if (priceChart) {
        priceChart.data.datasets[0].label = currentTranslations['bitcoin-price'];
        priceChart.update();
    }
    
    // Update equity curve chart
    if (equityCurveChart) {
        equityCurveChart.data.datasets[0].label = currentTranslations['strategy-equity'];
        equityCurveChart.update();
    }
    
    // Update drawdown chart
    if (drawdownChart) {
        drawdownChart.data.datasets[0].label = currentTranslations['max-drawdown-percent'];
        drawdownChart.update();
    }
    
    // Update win/loss chart
    if (winLossChart) {
        winLossChart.data.labels = [currentTranslations['profit'], currentTranslations['loss']];
        winLossChart.update();
    }
    
    // Update technical indicators chart
    if (indicatorsChart) {
        // Keep indicator names as English abbreviations
        indicatorsChart.update();
    }
    
    // Update strategy mini chart
    if (strategyMiniChart) {
        strategyMiniChart.data.datasets[0].label = currentTranslations['strategy-performance-label'];
        strategyMiniChart.update();
    }
}

// 延迟加载图表
function lazyLoadCharts() {
    // Initialize price chart
    const priceCtx = document.getElementById('priceChart');
    if (priceCtx) {
        priceChart = new Chart(priceCtx, {
            type: 'line',
            data: {
                labels: ['1月', '2月', '3月', '4月', '5月', '6月'],
                datasets: [{
                    label: langLoader.t('bitcoin-price'),
                    data: [42000, 38000, 45000, 52000, 48000, 55000],
                    backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 2,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: false
                    }
                }
            }
        });
    }
    
    // Initialize other charts (simplified implementation)
    initEquityCurveChart();
    initDrawdownChart();
    initWinLossChart();
    initIndicatorsChart();
    initStrategyMiniChart();
}

// Initialize equity curve chart
function initEquityCurveChart() {
    const ctx = document.getElementById('equityCurve');
    if (ctx) {
        equityCurveChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: Array.from({length: 30}, (_, i) => i + 1),
                datasets: [{
                    label: langLoader.t('strategy-equity'),
                    data: Array.from({length: 30}, () => 1), // 初始化为1
                    backgroundColor: 'rgba(16, 185, 129, 0.2)',
                    borderColor: 'rgba(16, 185, 129, 1)',
                    borderWidth: 2,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: false,
                        ticks: {
                            callback: function(value) {
                                return value.toFixed(2);
                            }
                        }
                    }
                }
            }
        });
    }
}

// Initialize drawdown chart
function initDrawdownChart() {
    const ctx = document.getElementById('drawdownChart');
    if (ctx) {
        drawdownChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: Array.from({length: 12}, (_, i) => i + 1 + '月'),
                datasets: [{
                    label: langLoader.t('max-drawdown-percent'),
                    data: Array.from({length: 12}, () => 0), // 初始化为0
                    backgroundColor: 'rgba(239, 68, 68, 0.5)',
                    borderColor: 'rgba(239, 68, 68, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }
}

// Initialize win/loss chart
function initWinLossChart() {
    const ctx = document.getElementById('winLossChart');
    if (ctx) {
        winLossChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: [langLoader.t('profit'), langLoader.t('loss')],
                datasets: [{
                    data: [0, 0], // 初始化为0
                    backgroundColor: [
                        'rgba(16, 185, 129, 0.7)',
                        'rgba(239, 68, 68, 0.7)'
                    ],
                    borderColor: [
                        'rgba(16, 185, 129, 1)',
                        'rgba(239, 68, 68, 1)'
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }
}

// Initialize technical indicators chart
function initIndicatorsChart() {
    const ctx = document.getElementById('indicatorsChart');
    if (ctx) {
        indicatorsChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: Array.from({length: 30}, (_, i) => i + 1),
                datasets: [{
                    label: 'RSI',
                    data: Array.from({length: 30}, () => 50), // 初始化为50
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 2,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        min: 0,
                        max: 100,
                        ticks: {
                            stepSize: 20
                        }
                    }
                }
            }
        });
    }
}

// Initialize strategy mini chart
function initStrategyMiniChart() {
    const ctx = document.getElementById('strategyMiniChart');
    if (ctx) {
        strategyMiniChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: Array.from({length: 14}, (_, i) => i + 1),
                datasets: [{
                    label: langLoader.t('strategy-performance-label'),
                    data: Array.from({length: 14}, () => 100), // 初始化为100
                    backgroundColor: 'rgba(139, 92, 246, 0.2)',
                    borderColor: 'rgba(139, 92, 246, 1)',
                    borderWidth: 2,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        display: false
                    },
                    y: {
                        display: false
                    }
                }
            }
        });
    }
}

// 初始化结果卡片按钮
function initCardButtons() {
    // Save card buttons
    const saveButtons = document.querySelectorAll('[id^="save-card-"]');
    saveButtons.forEach(button => {
        button.addEventListener('click', function() {
            const cardId = this.id.split('-')[2];
            saveCard(cardId);
        });
    });
    
    // Share card buttons
    const shareButtons = document.querySelectorAll('[id^="share-card-"]');
    shareButtons.forEach(button => {
        button.addEventListener('click', function() {
            const cardId = this.id.split('-')[2];
            shareCard(cardId);
        });
    });
    
    // Technical indicator toggle buttons
    const indicatorButtons = document.querySelectorAll('.indicator-btn');
    indicatorButtons.forEach(button => {
        button.addEventListener('click', function() {
            // 移除所有按钮的active状态
            indicatorButtons.forEach(btn => btn.classList.remove('active', 'bg-blue-100', 'text-blue-700'));
            indicatorButtons.forEach(btn => btn.classList.add('bg-gray-100', 'text-gray-700'));
            
            // 为当前按钮添加active状态
            this.classList.remove('bg-gray-100', 'text-gray-700');
            this.classList.add('active', 'bg-blue-100', 'text-blue-700');
            
            const indicator = this.getAttribute('data-indicator');
            updateIndicatorChart(indicator);
        });
    });
}

// Save card
function saveCard(cardId) {
    // 简化实现
    alert(langLoader.t('card-saved').replace('{id}', cardId));
}

// Share card
function shareCard(cardId) {
    // 简化实现
    alert(langLoader.t('card-shared').replace('{id}', cardId));
}

// Update technical indicator chart
function updateIndicatorChart(indicator) {
    if (!indicatorsChart) return;
    
    // 生成随机数据模拟不同指标
    let data, color;
    
    switch(indicator) {
        case 'rsi':
            data = Array.from({length: 30}, () => Math.floor(Math.random() * 40) + 30); // 30-70
            color = 'rgba(59, 130, 246, 1)';
            break;
        case 'macd':
            data = Array.from({length: 30}, () => (Math.random() * 10) - 5); // -5-5
            color = 'rgba(236, 72, 153, 1)';
            break;
        case 'bollinger':
            data = Array.from({length: 30}, () => Math.floor(Math.random() * 20) + 40); // 40-60
            color = 'rgba(16, 185, 129, 1)';
            break;
        default:
            data = Array.from({length: 30}, () => 50);
            color = 'rgba(59, 130, 246, 1)';
    }
    
    indicatorsChart.data.datasets[0].data = data;
    indicatorsChart.data.datasets[0].borderColor = color;
    indicatorsChart.data.datasets[0].label = indicator.toUpperCase();
    indicatorsChart.update();
    
    // 更新指标值显示
    const indicatorValue = document.getElementById('indicator-value');
    if (indicatorValue) {
        indicatorValue.textContent = `${indicator.toUpperCase()}: ${data[data.length - 1]}`;
    }
}

// Generate strategy
function generateStrategy() {
    // Show loading animation
    showLoadingAnimation();
    
    // Validate parameters
    if (!validateParameters()) {
        hideLoadingAnimation();
        return;
    }
    
    try {
        // 获取当前选择的加密货币
        const selectedCurrency = document.getElementById('currency')?.value || 'BTC';
        
        // 获取策略参数
        const strategyParams = getCurrentStrategyParams();
        
        // 获取最新价格数据（非阻塞方式）
        updateCurrencyPrices().then(() => {
            // 更新图表以显示最新数据
            updateChart(selectedCurrency);
        }).catch(error => {
            console.warn('Failed to update prices, using cached data:', error);
        });
        
        // 模拟策略生成，基于真实价格数据
        // 在实际应用中，这里会包含复杂的计算和回测
        setTimeout(() => {
            try {
                // 根据当前市场情况和策略参数生成更合理的评分
                // 高波动性市场可能导致评分略低
                const strategyScore = calculateStrategyScore(strategyParams);
                
                // Determine risk level based on score and market conditions
                const riskLevel = getRiskLevel(strategyScore);
                
                // 根据策略参数计算预期收益率
                const expectedReturn = calculateExpectedReturn(strategyParams);
                
                // Update strategy score and risk level
                updateStrategyScoreAndRisk(strategyScore, riskLevel, expectedReturn);
                
                // Update charts with more realistic data based on strategy and market
                updateEquityCurveWithStrategy(strategyParams);
                updateDrawdownChart();
                updateWinLossChart();
                updateIndicatorsChart();
                updateStrategyMiniChart();
                
                // Update result cards
                updateResultCards();
                
                // Update profit calculation with real prices
                updateProfitCalculation();
                
                // Generate trade signal timeline with realistic timing
                generateTradeTimeline();
            } catch (error) {
                console.error('Error generating strategy results:', error);
                showError(langLoader.t('strategy-generate-error'));
            } finally {
                // Hide loading animation
                hideLoadingAnimation();
                
                // Show strategy result area
                document.getElementById('no-strategy')?.classList.add('hidden');
                document.getElementById('strategy-result')?.classList.remove('hidden');
            }
        }, 2000);
    } catch (error) {
        console.error('Error in strategy generation:', error);
        showError(langLoader.t('strategy-generate-error'));
        hideLoadingAnimation();
    }
}

// 根据策略参数和市场情况计算策略评分
function calculateStrategyScore(params) {
    // 基础分数
    let baseScore = 80;
    
    // 根据杠杆调整分数
    // 高杠杆通常增加风险，降低评分
    if (params.leverage > 10) {
        baseScore -= 5;
    } else if (params.leverage <= 3) {
        baseScore += 3;
    }
    
    // 根据风险收益比调整分数
    const riskRewardRatio = params.takeProfit / params.stopLoss;
    if (riskRewardRatio >= 3) {
        baseScore += 5;
    } else if (riskRewardRatio < 1.5) {
        baseScore -= 5;
    }
    
    // 添加一些随机因素来模拟市场不确定性
    baseScore += (Math.random() - 0.5) * 10;
    
    // 确保分数在合理范围内
    return Math.max(70, Math.min(95, Math.floor(baseScore)));
}

// 使用策略参数更新净值曲线
function updateEquityCurveWithStrategy(params) {
    if (!equityCurveChart) return;
    
    // 基础数据点
    let data = [1];
    
    // 根据策略参数确定趋势强度
    let trendStrength = 0.005; // 基础趋势强度
    
    // 杠杆影响（简化模型）
    const leverageFactor = params.leverage / 5;
    
    // 风险收益比影响
    const riskRewardRatio = params.takeProfit / params.stopLoss;
    
    // 综合调整趋势强度
    const adjustedTrend = trendStrength * leverageFactor * (riskRewardRatio / 2);
    
    // 生成基于策略的净值曲线
    for (let i = 1; i < 30; i++) {
        // 基础趋势
        let change = adjustedTrend;
        
        // 添加市场波动
        const volatility = (Math.random() - 0.5) * 0.02;
        change += volatility;
        
        // 极端情况保护
        change = Math.max(-0.05, Math.min(0.05, change));
        
        data.push(data[i-1] * (1 + change));
    }
    
    equityCurveChart.data.datasets[0].data = data;
    equityCurveChart.update();
}

// Show loading animation
function showLoadingAnimation() {
    const generateBtn = document.getElementById('generate-btn');
    if (generateBtn) {
        generateBtn.disabled = true;
        generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> ' + langLoader.t('generating');
    }
}

// Hide loading animation
function hideLoadingAnimation() {
    const generateBtn = document.getElementById('generate-btn');
    if (generateBtn) {
        generateBtn.disabled = false;
        generateBtn.innerHTML = langLoader.t('generate');
    }
}

// Validate parameters
function validateParameters() {
    const investment = document.getElementById('investment-amount');
    if (investment && (isNaN(investment.value) || investment.value <= 0)) {
        showError(langLoader.t('valid-investment'));
        return false;
    }
    
    // 其他参数验证...
    return true;
}

// Show error message
function showError(message) {
    // 简化实现
    alert(message);
}

// Get risk level
function getRiskLevel(score) {
    if (score >= 85) return langLoader.t('risk.low');
    if (score >= 70) return langLoader.t('risk.medium');
    return langLoader.t('risk.high');
}

// Update strategy score and risk level
function updateStrategyScoreAndRisk(score, riskLevel, expectedReturn) {
    const strategyScore = document.getElementById('strategy-score');
    const riskLevelEl = document.getElementById('risk-level');
    const expectedReturnEl = document.getElementById('expected-return');
    
    if (strategyScore) strategyScore.textContent = score;
    if (riskLevelEl) riskLevelEl.textContent = riskLevel;
    if (expectedReturnEl) expectedReturnEl.textContent = `${expectedReturn}%`;
}

// Update equity curve
function updateEquityCurve() {
    if (!equityCurveChart) return;
    
    // 生成随机净值数据
    let data = [1];
    for (let i = 1; i < 30; i++) {
        const change = (Math.random() - 0.48) * 0.02; // 轻微上涨趋势
        data.push(data[i-1] * (1 + change));
    }
    
    equityCurveChart.data.datasets[0].data = data;
    equityCurveChart.update();
}

// Update drawdown chart
function updateDrawdownChart() {
    if (!drawdownChart) return;
    
    // 生成随机回撤数据
    const data = Array.from({length: 12}, () => (Math.random() * 8 + 2).toFixed(1));
    
    drawdownChart.data.datasets[0].data = data;
    drawdownChart.update();
}

// Update win/loss chart
function updateWinLossChart() {
    if (!winLossChart) return;
    
    // 生成随机盈亏比例
    const winRate = Math.floor(Math.random() * 20) + 50; // 50-70%
    const lossRate = 100 - winRate;
    
    winLossChart.data.datasets[0].data = [winRate, lossRate];
    winLossChart.update();
}

// Update technical indicators chart
function updateIndicatorsChart() {
    // 随机选择一个指标更新
    const indicators = ['rsi', 'macd', 'bollinger'];
    const randomIndicator = indicators[Math.floor(Math.random() * indicators.length)];
    updateIndicatorChart(randomIndicator);
}

// Update strategy mini chart
function updateStrategyMiniChart() {
    if (!strategyMiniChart) return;
    
    // 生成随机策略表现数据
    let data = [100];
    for (let i = 1; i < 14; i++) {
        const change = (Math.random() - 0.45) * 0.03; // 中等上涨趋势
        data.push(data[i-1] * (1 + change));
    }
    
    strategyMiniChart.data.datasets[0].data = data;
    strategyMiniChart.update();
}

// Update result cards
function updateResultCards() {
    // 更新卡片1数据
    const card1Return = document.getElementById('card1-return');
    const card1Drawdown = document.getElementById('card1-drawdown');
    const card1Risk = document.getElementById('card1-risk');
    const card1PerformanceBar = document.getElementById('card1-performance-bar');
    const card1PerformanceText = document.getElementById('card1-performance-text');
    
    if (card1Return) card1Return.textContent = `${(Math.random() * 30 + 10).toFixed(1)}%`;
    if (card1Drawdown) card1Drawdown.textContent = `${(Math.random() * 8 + 2).toFixed(1)}%`;
    if (card1Risk) card1Risk.textContent = getRiskLevel(Math.floor(Math.random() * 20) + 70);
    
    const performance = Math.floor(Math.random() * 40) + 60; // 60-100
    if (card1PerformanceBar) card1PerformanceBar.style.width = `${performance}%`;
    if (card1PerformanceText) {
        card1PerformanceText.textContent = `${langLoader.t('strategy-performance')}: ${performance}/100`;
    }
}

// Update profit calculation
function updateProfitCalculation() {
    const currentPrice = document.getElementById('current-price');
    const displayInvestment = document.getElementById('display-investment');
    const potentialProfit = document.getElementById('potential-profit');
    const profitRatio = document.getElementById('profit-ratio');
    
    // 获取投资金额
    const investment = document.getElementById('investment-amount')?.value || 1000;
    
    // 获取从API或fixes.js中获取的真实价格
    let price = currencyPrices['BTC'] || 42000; // 默认使用BTC价格，如果没有则使用42000
    price = price.toFixed(2);
    
    // 根据策略参数生成更合理的收益率预测
    const strategyParams = getCurrentStrategyParams();
    const returnRate = calculateExpectedReturn(strategyParams).toFixed(1);
    
    // 计算潜在收益
    const profit = (investment * returnRate / 100).toFixed(2);
    
    if (currentPrice) currentPrice.textContent = `$${price}`;
    if (displayInvestment) displayInvestment.textContent = `$${investment}`;
    if (potentialProfit) potentialProfit.textContent = `$${profit}`;
    if (profitRatio) profitRatio.textContent = `${returnRate}%`;
}

// 获取当前策略参数
function getCurrentStrategyParams() {
    const exchange = document.getElementById('exchange')?.value || 'okx';
    const currency = document.getElementById('currency')?.value || 'BTC';
    const leverage = document.getElementById('leverage')?.value || 5;
    const orderType = document.getElementById('order-type')?.value || 'limit';
    const takeProfit = document.getElementById('take-profit')?.value || 70;
    const stopLoss = document.getElementById('stop-loss')?.value || 30;
    
    return {
        exchange,
        currency,
        leverage,
        orderType,
        takeProfit,
        stopLoss,
        // 可以添加更多参数...
    };
}

// 根据策略参数计算预期收益率
function calculateExpectedReturn(params) {
    // 基础收益率预测（可以根据历史数据和回测结果进行调整）
    let baseReturn = 15; // 默认15%
    
    // 根据杠杆调整收益率（简化模型）
    const leverageFactor = Math.min(params.leverage / 5, 3); // 杠杆倍数，最多3倍
    
    // 根据止盈止损比例调整
    const riskRewardRatio = params.takeProfit / params.stopLoss;
    const riskAdjustment = Math.min(riskRewardRatio * 5, 10); // 风险调整因子
    
    // 综合计算预期收益率
    let expectedReturn = baseReturn * leverageFactor + riskAdjustment;
    
    // 添加随机波动，但保持在合理范围内
    expectedReturn += (Math.random() - 0.5) * 5;
    expectedReturn = Math.max(5, Math.min(45, expectedReturn)); // 限制在5-45%之间
    
    return expectedReturn;
}

// Generate trade signal timeline
function generateTradeTimeline() {
    const timelineContainer = document.getElementById('timeline-container');
    if (!timelineContainer) return;
    
    // 清空现有内容
    timelineContainer.innerHTML = '';
    
    // 获取当前选择的加密货币和策略参数
    const selectedCurrency = document.getElementById('currency')?.value || 'BTC';
    const strategyParams = getCurrentStrategyParams();
    
    // 获取当前货币的价格数据
    const currentPrice = currencyPrices[selectedCurrency] || 0;
    
    // 生成基于价格趋势和策略参数的交易信号
    const signals = generateSignalsBasedOnPriceTrend(selectedCurrency, strategyParams);
    
    // 添加到时间线
    signals.forEach(signal => {
        const signalEl = document.createElement('div');
        signalEl.classList.add('flex', 'items-start', 'p-3', 'rounded-lg', 'bg-gray-50');
        
        const iconEl = document.createElement('div');
        iconEl.classList.add('p-2', 'rounded-full', signal.type === 'buy' ? 'bg-green-100' : 'bg-red-100', 'mr-3');
        iconEl.innerHTML = signal.type === 'buy' ? 
            '<svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>' : 
            '<svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>';
        
        const contentEl = document.createElement('div');
        contentEl.classList.add('flex-1');
        contentEl.innerHTML = `
            <div class="flex justify-between items-center mb-1">
                <span class="font-medium ${signal.type === 'buy' ? 'text-green-600' : 'text-red-600'}">${signal.type === 'buy' ? langLoader.t('buy') : langLoader.t('sell')}</span>
                <span class="text-sm text-gray-500">${signal.date}</span>
            </div>
            <div class="text-sm text-gray-600 mb-1">${langLoader.t('price')}${signal.price}</div>
            <div class="text-sm text-gray-600">${langLoader.t('amount')}${signal.amount}</div>
            <div class="text-sm text-gray-600 mt-1">${langLoader.t('confidence')}${signal.confidence}%</div>
        `;
        
        signalEl.appendChild(iconEl);
        signalEl.appendChild(contentEl);
        timelineContainer.appendChild(signalEl);
    });
}

// 基于价格趋势和策略参数生成交易信号
function generateSignalsBasedOnPriceTrend(currency, params) {
    const signals = [];
    const signalCount = 5;
    const currentDate = new Date();
    
    // 模拟价格历史数据（在实际应用中，这里应该使用API获取的历史数据）
    const priceHistory = generateSimulatedPriceHistory(currency, signalCount * 2);
    
    // 基础买入和卖出的条件阈值
    const buyThreshold = 1 - (params.stopLoss / 100);
    const sellThreshold = 1 + (params.takeProfit / 100);
    
    // 遍历价格历史，生成交易信号
    for (let i = 1; i < priceHistory.length - 1; i += 2) {
        const prevPrice = priceHistory[i-1];
        const currentPrice = priceHistory[i];
        const nextPrice = priceHistory[i+1];
        
        // 时间戳（从过去到现在）
        const timestamp = new Date();
        timestamp.setDate(currentDate.getDate() - (signalCount * 2 - i));
        const formattedDate = timestamp.toLocaleDateString();
        
        // 计算价格变化百分比
        const priceChange = ((currentPrice - prevPrice) / prevPrice) * 100;
        
        let signalType = '';
        let strength = 1;
        let confidence = 70;
        let amount = (Math.random() * 0.5 + 0.1).toFixed(3);
        
        // 基于策略参数和价格趋势生成买入信号
        if (currentPrice < prevPrice * buyThreshold && nextPrice > currentPrice) {
            signalType = 'buy';
            // 基于价格跌幅和策略参数调整信号强度和置信度
            strength = Math.min(5, Math.max(1, Math.floor(Math.abs(priceChange) / 2)));
            confidence = Math.min(95, 70 + (Math.abs(priceChange) * 2));
        }
        // 基于策略参数和价格趋势生成卖出信号
        else if (currentPrice > prevPrice * sellThreshold && nextPrice < currentPrice) {
            signalType = 'sell';
            // 基于价格涨幅和策略参数调整信号强度和置信度
            strength = Math.min(5, Math.max(1, Math.floor(priceChange / 2)));
            confidence = Math.min(95, 70 + (priceChange * 2));
        }
        
        // 添加信号
        if (signalType) {
            signals.push({
                date: formattedDate,
                type: signalType,
                price: currentPrice.toFixed(2),
                amount: amount,
                confidence: Math.floor(confidence),
                strength: strength,
                timestamp: timestamp
            });
        }
    }
    
    // 确保有足够的信号
    while (signals.length < signalCount) {
        const timestamp = new Date();
        timestamp.setDate(currentDate.getDate() - Math.floor(Math.random() * signalCount));
        const formattedDate = timestamp.toLocaleDateString();
        const basePrice = currencyPrices[currency] || 10000;
        const randomPrice = (basePrice * (1 + (Math.random() - 0.5) * 0.1)).toFixed(2);
        
        signals.push({
            date: formattedDate,
            type: Math.random() > 0.5 ? 'buy' : 'sell',
            price: randomPrice,
            amount: (Math.random() * 0.5 + 0.1).toFixed(3),
            confidence: Math.floor(Math.random() * 20) + 75, // 75-95
            strength: Math.floor(Math.random() * 3) + 2, // 2-4
            timestamp: timestamp
        });
    }
    
    // 按日期排序
    signals.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    return signals;
}

// 生成模拟的价格历史数据
function generateSimulatedPriceHistory(currency, days) {
    const prices = [];
    // 使用当前价格作为基准
    let currentPrice = currencyPrices[currency] || 10000;
    
    // 生成历史价格数据，模拟真实市场波动
    for (let i = 0; i < days; i++) {
        // 基础趋势（略微上涨）
        const trend = 0.001; // 0.1% daily trend
        // 随机波动
        const volatility = (Math.random() - 0.5) * 0.03; // -1.5% to 1.5%
        // 综合变化
        const change = trend + volatility;
        
        currentPrice *= (1 + change);
        prices.push(currentPrice);
    }
    
    return prices;
}

// Strategy card toggle function
function toggleStrategyCard() {
    const content = document.getElementById('strategy-card-content');
    const icon = document.getElementById('strategy-card-icon');
    if (content && icon) {
        content.classList.toggle('hidden');
        icon.classList.toggle('rotate-180');
    }
}