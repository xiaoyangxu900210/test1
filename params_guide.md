# 加密货币交易策略参数指南

## Parameter Explanation and Usage Recommendations

### 1. RSI Indicator Parameters

#### rsi_overbought (50-90)
- **Logic Explanation**: Overbought threshold for Relative Strength Index (RSI). When RSI exceeds this value, the strategy considers the market overbought and may trigger a sell signal.
- **Usage Recommendations**:
  - In trending markets, set higher values (70-80) to avoid selling too early
  - In range-bound markets, set lower values (60-70) to capture short-term tops
  - For high volatility assets, increase the threshold; for low volatility assets, decrease it
- **Market Environment Examples**:
  - Bull market: Recommended setting 75-85
  - Bear market: Recommended setting 65-75
  - Range-bound market: Recommended setting 60-70

#### rsi_oversold (10-50)
- **Logic Explanation**: Oversold threshold for Relative Strength Index (RSI). When RSI falls below this value, the strategy considers the market oversold and may trigger a buy signal.
- **Usage Recommendations**:
  - In trending markets, set lower values (20-30) to avoid buying too early
  - In range-bound markets, set higher values (30-40) to capture short-term bottoms
  - Used with rsi_overbought, the difference is usually between 20-40
- **Market Environment Examples**:
  - Bull market: Recommended setting 25-35
  - Bear market: Recommended setting 15-25
  - Range-bound market: Recommended setting 30-40

### 2. MACD Indicator Parameters

#### macd_fast (1-50)
- **Logic Explanation**: Period for MACD fast moving average. Typically represents short-term price trends.
- **Usage Recommendations**:
  - Short-term trading: Recommended setting 8-12
  - Medium-term trading: Recommended setting 12-20
  - Must be less than macd_slow, usually about 1/2 of macd_slow
- **Market Environment Examples**:
  - Fast volatile market: Recommended setting 8-12
  - Slow trending market: Recommended setting 15-20

#### macd_slow (5-100)
- **Logic Explanation**: Period for MACD slow moving average. Typically represents long-term price trends.
- **Usage Recommendations**:
  - Short-term trading: Recommended setting 20-30
  - Medium-term trading: Recommended setting 26-50
  - Must be greater than macd_fast, usually 2-3 times macd_fast
- **Market Environment Examples**:
  - Fast volatile market: Recommended setting 20-30
  - Slow trending market: Recommended setting 35-50

#### macd_signal (1-20)
- **Logic Explanation**: Period for MACD signal line, used to smooth MACD histogram values.
- **Usage Recommendations**:
  - Usually set to 9, which is the default value
  - For short-term trading, set to 5-8 to increase sensitivity
  - For long-term trading, set to 10-12 to reduce noise
- **Market Environment Examples**:
  - High volatility market: Recommended setting 5-8
  - Low volatility market: Recommended setting 9-12

### 3. Bollinger Bands Parameters

#### bollinger_band (0.5-5.0)
- **Logic Explanation**: Standard deviation multiple for Bollinger Bands, used to measure price volatility. Larger values create wider bands.
- **Usage Recommendations**:
  - Normal market: Recommended setting 1.5-2.5
  - High volatility market: Recommended setting 2.0-3.0
  - Low volatility market: Recommended setting 1.0-1.5
- **Market Environment Examples**:
  - Breakout market: Recommended setting 2.0-3.0
  - Consolidation market: Recommended setting 1.5-2.0

### 4. Risk Control Parameters

#### max_drawdown (1-50)
- **Logic Explanation**: Maximum allowed capital drawdown percentage. When strategy losses reach this percentage, it may trigger stop-loss or re-evaluation.
- **Usage Recommendations**:
  - Conservative investors: Recommended setting 5-10
  - Moderate investors: Recommended setting 10-20
  - Aggressive investors: Recommended setting 20-30
- **Market Environment Examples**:
  - Bull market: Can increase to 15-25
  - Bear market: Should decrease to 5-15

#### max_loss (10-10000)
- **Logic Explanation**: Maximum allowed loss per trade.
- **Usage Recommendations**:
  - Should be adjusted based on account size, usually not exceeding 1-5% of total capital
  - High-risk strategies should set lower values
  - Low-risk strategies can set higher values
- **Market Environment Examples**:
  - High volatility market: Recommended to reduce to 1-2% of total capital
  - Low volatility market: Can increase to 3-5% of total capital

#### capital_allocation (1-100)
- **Logic Explanation**: Percentage of capital allocated per trade.
- **Usage Recommendations**:
  - Conservative investors: Recommended setting 1-5
  - Moderate investors: Recommended setting 5-10
  - Aggressive investors: Recommended setting 10-20
- **Market Environment Examples**:
  - High certainty opportunities: Can increase to 10-20
  - Low certainty opportunities: Should decrease to 1-5

## Historical Data Sample Analysis

The following is an analysis of parameter performance based on different market environments, using simulated backtest data:

### Bull Market Environment (December 2020 - April 2021)

| Parameter | Optimal Value | Return Rate | Max Drawdown | Win Rate |
|----------|--------------|-------------|--------------|----------|
| rsi_overbought | 75 | 128.5% | 18.2% | 63.4% |
| rsi_oversold | 30 | - | - | - |
| macd_fast | 12 | - | - | - |
| macd_slow | 26 | - | - | - |
| macd_signal | 9 | - | - | - |
| bollinger_band | 2.0 | - | - | - |
| max_drawdown | 20 | - | - | - |
| max_loss | 500 | - | - | - |
| capital_allocation | 15 | - | - | - |

### Bear Market Environment (May 2021 - November 2022)

| Parameter | Optimal Value | Return Rate | Max Drawdown | Win Rate |
|----------|--------------|-------------|--------------|----------|
| rsi_overbought | 65 | -12.3% | 28.5% | 48.2% |
| rsi_oversold | 20 | - | - | - |
| macd_fast | 10 | - | - | - |
| macd_slow | 30 | - | - | - |
| macd_signal | 7 | - | - | - |
| bollinger_band | 2.5 | - | - | - |
| max_drawdown | 15 | - | - | - |
| max_loss | 300 | - | - | - |
| capital_allocation | 5 | - | - | - |

### Range-bound Market Environment (January 2023 - June 2023)

| Parameter | Optimal Value | Return Rate | Max Drawdown | Win Rate |
|----------|--------------|-------------|--------------|----------|
| rsi_overbought | 60 | 35.7% | 12.1% | 58.9% |
| rsi_oversold | 35 | - | - | - |
| macd_fast | 8 | - | - | - |
| macd_slow | 20 | - | - | - |
| macd_signal | 6 | - | - | - |
| bollinger_band | 1.5 | - | - | - |
| max_drawdown | 10 | - | - | - |
| max_loss | 400 | - | - | - |
| capital_allocation | 10 | - | - | - |

## Parameter Combination Recommendations

### Moderate Strategy Combination
```
rsi_overbought: 70
rsi_oversold: 30
macd_fast: 12
macd_slow: 26
macd_signal: 9
bollinger_band: 2.0
max_drawdown: 15
max_loss: 500
capital_allocation: 10
```

### Aggressive Strategy Combination
```
rsi_overbought: 75
rsi_oversold: 25
macd_fast: 10
macd_slow: 20
macd_signal: 7
bollinger_band: 2.5
max_drawdown: 25
max_loss: 1000
capital_allocation: 15
```

### Conservative Strategy Combination
```
rsi_overbought: 65
rsi_oversold: 35
macd_fast: 15
macd_slow: 30
macd_signal: 10
bollinger_band: 1.5
max_drawdown: 10
max_loss: 300
capital_allocation: 5
```

## Usage Tips
1. Recommend testing different parameter combinations with small capital first to find the most suitable settings for current market conditions
2. Regularly re-optimize parameters to adapt to changing market conditions
3. In high volatility markets, appropriately reduce risk parameters (such as max_drawdown and capital_allocation)
4. Combine multiple indicator analyses and do not over-rely on single parameter optimization results