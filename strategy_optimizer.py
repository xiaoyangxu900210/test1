import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_squared_error
import random
from concurrent.futures import ProcessPoolExecutor

# Set Chinese font support
plt.rcParams["font.family"] = ["SimHei", "WenQuanYi Micro Hei", "Heiti TC"]

class StrategyOptimizer:
    def __init__(self):
        # Initialize parameter ranges
        self.param_ranges = {
            'rsi_overbought': (50, 90),
            'rsi_oversold': (10, 50),
            'macd_fast': (1, 50),
            'macd_slow': (5, 100),
            'macd_signal': (1, 20),
            'bollinger_band': (0.5, 5.0),
            'max_drawdown': (1, 50),
            'max_loss': (10, 10000),
            'capital_allocation': (1, 100)
        }
        # Generate sample historical data
        self.generate_sample_data()
        # Initialize model
        self.model = None

    def generate_sample_data(self, n_samples=1000):
        """Generate sample trading data for model training"""
        data = []
        for _ in range(n_samples):
            params = {
                'rsi_overbought': random.randint(50, 90),
                'rsi_oversold': random.randint(10, 50),
                'macd_fast': random.randint(1, 50),
                'macd_slow': random.randint(5, 100),
                'macd_signal': random.randint(1, 20),
                'bollinger_band': round(random.uniform(0.5, 5.0), 1),
                'max_drawdown': random.randint(1, 50),
                'max_loss': random.randint(10, 10000),
                'capital_allocation': random.randint(1, 100)
            }

            # Simulate strategy performance (should use real trading data for backtesting in production)
            # Using simple formula for simulation, replace with real backtesting logic in production
            profit_ratio = (
                0.1 * (90 - params['rsi_overbought']) +
                0.1 * (params['rsi_oversold'] - 10) +
                0.05 * (params['macd_fast'] / params['macd_slow']) +
                0.1 * (5 - params['bollinger_band']) +
                0.05 * (50 - params['max_drawdown']) +
                0.05 * (100 - params['capital_allocation']) / 100 * 50 +
                random.uniform(-2, 2)
            )

            data.append({**params, 'profit_ratio': round(profit_ratio, 2)})

        self.sample_data = pd.DataFrame(data)

    def train_model(self):
        """Train random forest model to predict strategy performance"""
        X = self.sample_data.drop('profit_ratio', axis=1)
        y = self.sample_data['profit_ratio']

        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

        self.model = RandomForestRegressor(n_estimators=100, random_state=42)
        self.model.fit(X_train, y_train)

        y_pred = self.model.predict(X_test)
        mse = mean_squared_error(y_test, y_pred)
        print(f"Model mean squared error: {mse:.2f}")

        # 特征重要性
        feature_importance = pd.DataFrame({
            'feature': X.columns,
            'importance': self.model.feature_importances_
        }).sort_values('importance', ascending=False)

        print("Feature importance:")
        print(feature_importance)

    def genetic_optimization(self, pop_size=50, generations=100, mutation_rate=0.1):
        """Optimize parameter combination using genetic algorithm"""
        # Initialize population
        population = []
        for _ in range(pop_size):
            individual = {
                param: random.uniform(min_val, max_val) if isinstance(min_val, float) else random.randint(min_val, max_val)
                for param, (min_val, max_val) in self.param_ranges.items()
            }
            population.append(individual)

        # Evolution process
        for generation in range(generations):
            # Evaluate fitness
            fitness = []
            for individual in population:
                # Predict profit using model
                if self.model is None:
                    # If no model, use simple formula with simulated data
                    profit = (
                        0.1 * (90 - individual['rsi_overbought']) +
                        0.1 * (individual['rsi_oversold'] - 10) +
                        0.05 * (individual['macd_fast'] / individual['macd_slow']) +
                        0.1 * (5 - individual['bollinger_band']) +
                        0.05 * (50 - individual['max_drawdown']) +
                        0.05 * (100 - individual['capital_allocation']) / 100 * 50
                    )
                else:
                    # Use trained model for prediction
                    profit = self.model.predict(pd.DataFrame([individual]))[0]
                fitness.append((individual, profit))

            # Sort by fitness
            fitness.sort(key=lambda x: x[1], reverse=True)

            # Elitism: Keep top 10% individuals
            elitism_size = max(1, int(pop_size * 0.1))
            new_population = [individual for individual, _ in fitness[:elitism_size]]

            # Crossover and mutation
            while len(new_population) < pop_size:
                # Select parents
                parent1, _ = random.choice(fitness[:pop_size//2])
                parent2, _ = random.choice(fitness[:pop_size//2])

                # Crossover
                child = {}
                for param in self.param_ranges.keys():
                    if random.random() < 0.5:
                        child[param] = parent1[param]
                    else:
                        child[param] = parent2[param]

                # Mutation
                for param in self.param_ranges.keys():
                    if random.random() < mutation_rate:
                        min_val, max_val = self.param_ranges[param]
                        if isinstance(min_val, float):
                            child[param] = random.uniform(min_val, max_val)
                        else:
                            child[param] = random.randint(min_val, max_val)

                new_population.append(child)

            # Update population
            population = new_population

            # Print current best solution
            if generation % 10 == 0:
                best_individual, best_fitness = fitness[0]
                print(f"Generation {generation}: Best fitness = {best_fitness:.2f}")

        # Return best solution
        best_individual, best_fitness = sorted(fitness, key=lambda x: x[1], reverse=True)[0]
        return best_individual, best_fitness

    def sensitivity_analysis(self, base_params, param_variation=0.2, n_samples=100):
        """Perform parameter sensitivity analysis"""
        results = {param: [] for param in self.param_ranges.keys()}

        for param in self.param_ranges.keys():
            min_val, max_val = self.param_ranges[param]
            base_val = base_params[param]

            # Generate parameter value range
            if isinstance(min_val, float):
                param_values = np.linspace(
                    max(min_val, base_val * (1 - param_variation)),
                    min(max_val, base_val * (1 + param_variation)),
                    n_samples
                )
            else:
                param_values = np.linspace(
                    max(min_val, int(base_val * (1 - param_variation))),
                    min(max_val, int(base_val * (1 + param_variation))),
                    n_samples, dtype=int
                )

            # Evaluate impact of each parameter value
            for val in param_values:
                params = base_params.copy()
                params[param] = val

                if self.model is None:
                    # Use simple formula with simulated data
                    profit = (
                        0.1 * (90 - params['rsi_overbought']) +
                        0.1 * (params['rsi_oversold'] - 10) +
                        0.05 * (params['macd_fast'] / params['macd_slow']) +
                        0.1 * (5 - params['bollinger_band']) +
                        0.05 * (50 - params['max_drawdown']) +
                        0.05 * (100 - params['capital_allocation']) / 100 * 50
                    )
                else:
                    # Use trained model for prediction
                    profit = self.model.predict(pd.DataFrame([params]))[0]

                results[param].append((val, profit))

        # 生成敏感性分析图表
        self._plot_sensitivity(results)
        return results

    def _plot_sensitivity(self, results):
        """Plot parameter sensitivity analysis charts"""
        fig, axes = plt.subplots(3, 3, figsize=(15, 15))
        axes = axes.flatten()

        for i, (param, data) in enumerate(results.items()):
            x, y = zip(*data)
            axes[i].plot(x, y)
            axes[i].set_title(f'{param} Sensitivity Analysis')
            axes[i].set_xlabel(param)
            axes[i].set_ylabel('Return Rate (%)')
            axes[i].grid(True)

        plt.tight_layout()
        plt.savefig('sensitivity_analysis.png')
        print("Sensitivity analysis chart saved as sensitivity_analysis.png")

# 示例用法
if __name__ == '__main__':
    optimizer = StrategyOptimizer()
    optimizer.train_model()

    # 遗传算法优化
    best_params, best_fitness = optimizer.genetic_optimization()
    print("Best parameter combination:")
    print(best_params)
    print(f"Best fitness (return rate): {best_fitness:.2f}%")

    # 参数敏感性分析
    base_params = {
        'rsi_overbought': 70,
        'rsi_oversold': 30,
        'macd_fast': 12,
        'macd_slow': 26,
        'macd_signal': 9,
        'bollinger_band': 2.0,
        'max_drawdown': 10,
        'max_loss': 500,
        'capital_allocation': 20
    }
    optimizer.sensitivity_analysis(base_params)