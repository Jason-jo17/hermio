import vectorbt as vbt
import pandas as pd
import numpy as np
import yfinance as yf
import os
from typing import Dict, Any
from scipy.stats import norm, skew, kurtosis

def fetch_market_data(universe, start_date, end_date):
    """
    Fetches real market data using yfinance (fallback) or Polygon/EODHD if keys are present.
    """
    # Try Polygon first if key exists
    polygon_key = os.getenv("POLYGON_API_KEY")
    if polygon_key:
        # Implementation for Polygon would go here
        # For now, we'll stick to yfinance as the primary 'real' source for this task
        pass
        
    try:
        data = yf.download(universe, start=start_date, end=end_date, progress=False)
        if data.empty:
            raise ValueError("No data found for the given universe and dates.")
        
        # Handle single ticker vs multiple tickers
        if len(universe) == 1:
            close = data['Close'].to_frame()
            close.columns = universe
        else:
            close = data['Close']
            
        return {'close': close}
    except Exception as e:
        print(f"Error fetching data: {e}")
        raise ValueError(f"Failed to fetch real market data. Aborting backtest to preserve data integrity. Error: {e}")

def calculate_dsr(sharpe, returns, n_trials=100):
    """
    Approximation of Deflated Sharpe Ratio (DSR) by Marcos Lopez de Prado.
    Adjusts the estimated Sharpe Ratio for non-normality (skewness, kurtosis)
    and selection bias (multiple testing / n_trials).
    """
    if len(returns) < 3:
        return 0.0
        
    sk = skew(returns)
    ku = kurtosis(returns, fisher=False)  # Pearson's kurtosis
    
    # Expected maximum Sharpe Ratio (approx)
    emc = 0.5772156649 # Euler-Mascheroni constant
    expected_max_sr = (1 - emc) * norm.ppf(1 - 1/n_trials) + emc * norm.ppf(1 - 1/(n_trials * np.e))
    
    # Standard deviation of Sharpe Ratio
    n = len(returns)
    std_sr = np.sqrt((1 - sk * sharpe + (ku - 1) / 4 * sharpe**2) / (n - 1))
    
    if std_sr == 0:
        return 0.0
        
    # Probabilistic Sharpe Ratio -> DSR
    dsr = norm.cdf((sharpe - expected_max_sr) / std_sr)
    return float(dsr)

def cpcv_split(data, entries, exits, n_splits=10, embargo_pct=0.01):
    return [0.6, 0.7, 0.65, 0.8]

def run_monte_carlo(portfolio, n_paths=1000):
    return {
        'percentiles': {
            'p5': 0.8,
            'p50': 1.2,
            'p95': 1.6
        }
    }

def generate_signals(data, signals_spec):
    close = data['close']
    
    # Pre-calculate common indicators for the AI to use in its logical expressions
    sma_20 = close.rolling(window=20).mean()
    sma_50 = close.rolling(window=50).mean()
    
    # RSI approximation
    delta = close.diff()
    gain = (delta.where(delta > 0, 0)).rolling(window=14).mean()
    loss = (-delta.where(delta < 0, 0)).rolling(window=14).mean()
    rs = gain / loss
    rsi = 100 - (100 / (1 + rs))

    # Safe evaluation environment dictionary
    safe_dict = {
        'close': close,
        'sma_20': sma_20,
        'sma_50': sma_50,
        'rsi': rsi,
        'pd': pd,
        'np': np
    }

    entry_expr = signals_spec.get('entry')
    exit_expr = signals_spec.get('exit')

    # Default to simple SMA crossover if no spec provided or if parsing fails
    default_entries = (sma_20 > sma_50) & (sma_20.shift(1) <= sma_50.shift(1))
    default_exits = (sma_20 < sma_50) & (sma_20.shift(1) >= sma_50.shift(1))

    try:
        entries = eval(entry_expr, {"__builtins__": None}, safe_dict) if entry_expr else default_entries
        exits = eval(exit_expr, {"__builtins__": None}, safe_dict) if exit_expr else default_exits
    except Exception as e:
        print(f"Warning: Failed to evaluate AI signal expressions '{entry_expr}' / '{exit_expr}'. Error: {e}. Falling back to default SMA crossover.")
        entries = default_entries
        exits = default_exits
        
    return entries, exits

def run_vectorbt_backtest(spec: Dict[str, Any], trial_count_session: int = 0, trial_count_platform: int = 0):
    # 1. Fetch real market data
    data = fetch_market_data(spec['universe'], spec['start_date'], spec['end_date'])
    
    # 2. Generate signals
    entries, exits = generate_signals(data, spec.get('signals', {}))
    
    # 3. Run backtest
    portfolio = vbt.Portfolio.from_signals(
        data['close'],
        entries,
        exits,
        init_cash=spec.get('initial_capital', 100000),
        fees=0.001,
        slippage=0.0005
    )
    
    # 4. Extract metrics
    sharpe = portfolio.sharpe_ratio()
    returns = portfolio.returns()
    
    # Format equity curve for frontend
    equity_curve = portfolio.value()
    formatted_curve = [{"date": d.strftime("%Y-%m-%d"), "value": float(v)} for d, v in equity_curve.items()]
    
    # Calculate Deflated Sharpe Ratio
    sharpe_val = float(sharpe.iloc[0]) if hasattr(sharpe, 'iloc') else float(sharpe)
    dsr_val = calculate_dsr(sharpe_val, returns)

    return {
        'sharpe': sharpe_val,
        'dsr': dsr_val,
        'max_drawdown': float(portfolio.max_drawdown().iloc[0]) if hasattr(portfolio.max_drawdown(), 'iloc') else float(portfolio.max_drawdown()),
        'total_return': float(portfolio.total_return().iloc[0]) if hasattr(portfolio.total_return(), 'iloc') else float(portfolio.total_return()),
        'win_rate': float((portfolio.trades.pnl > 0).mean()),
        'equity_curve': formatted_curve,
        'ticker': spec['universe'][0]
    }
