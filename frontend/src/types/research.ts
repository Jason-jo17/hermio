// types/research.ts

export type Status = 'pending' | 'running' | 'completed' | 'failed';

export interface ResearchReport {
  id: string;
  ticker: string;
  exchange: string;
  jurisdiction: 'US' | 'India' | 'EU';
  question: string;
  thesisStatus: Status;
  thesisText?: string;
  thesisJson?: any;
  backtestStatus: Status;
  backtestResults?: any;
  simulationStatus: Status;
  simulationResults?: any;
  complianceStatus: 'pending' | 'passed' | 'warned' | 'blocked';
  createdAt: Date;
  updatedAt: Date;
}

export interface ThesisJSON {
  summary: string;
  catalysts: string[];
  risks: string[];
  valuation: string;
  action: 'BUY' | 'HOLD' | 'SELL';
  price_target: number | null;
  timeframe: 'short' | 'medium' | 'long';
  backtest_spec: {
    universe: string[];
    signals: { entry: string; exit: string };
    weights: 'equal' | 'market_cap' | 'risk_parity';
    rebalance: 'monthly' | 'quarterly';
    risk_limits: { max_position: number; stop_loss: number };
  };
}
