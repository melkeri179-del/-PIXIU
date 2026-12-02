export type TickerSymbol = 'NVDA' | 'AAPL' | 'MSFT' | 'TSLA';

export type SignalDecision = 'UP' | 'DOWN' | 'HOLD';

export interface FinbertSentiment {
  score: number; // pos - neg, -1.0 to +1.0
  posProb: number;
  negProb: number;
  neutralProb: number;
  rollingScore: number;
  headline?: string;
  source?: string;
  timeAgoMinutes?: number;
}

export interface TechnicalIndicators {
  rsi: number;
  macd: number;
  macdSignal: number;
  macdHist: number;
  bollingerUpper: number;
  bollingerLower: number;
  bollingerB: number; // (close - lower) / (upper - lower)
  atr: number;
  ema9: number;
  ema21: number;
  emaRatio: number; // ema9 / ema21
  vwap: number;
  vwapDist: number; // % distance from VWAP
  volumeDelta: number; // % relative to 20-bar avg
  logReturn: number;
  highLowRange: number;
}

export interface CandleBar {
  index: number;
  time: string; // e.g., "09:30"
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  indicators: TechnicalIndicators;
  sentiment: FinbertSentiment;
  // Predictions:
  pXgb: number;
  pLstm: number;
  pFinal: number;
  decision: SignalDecision;
  confidence: number; // |pFinal - 0.5| * 2
  // Realized outcome (for evaluation):
  nextClose?: number;
  actualReturn?: number;
  actualDirection?: 'UP' | 'DOWN' | 'FLAT';
  isCorrect?: boolean | null;
  tradeReturn?: number; // PnL if signal acted upon
}

export interface TickerSession {
  ticker: TickerSymbol;
  name: string;
  exchange: 'NASDAQ' | 'NYSE';
  date: string;
  previousClose: number;
  bars: CandleBar[];
  headlines: {
    time: string;
    barIndex: number;
    headline: string;
    source: string;
    score: number;
    pos: number;
    neg: number;
    neutral: number;
  }[];
}

export interface BacktestMetrics {
  totalBars: number;
  activeSignals: number;
  abstainBars: number;
  correctPredictions: number;
  winRate: number; // active only
  unfilteredAccuracy: number; // if predicting every bar
  precisionUp: number;
  precisionDown: number;
  simulatedReturnPct: number;
  sharpeRatio: number;
  maxDrawdownPct: number;
  profitFactor: number;
}

export interface EnsembleWeights {
  wXgb: number; // default 0.6
  wLstm: number; // default 0.4
  upperThreshold: number; // default 0.55
  lowerThreshold: number; // default 0.45
  includeSentiment: boolean; // default true
}

export interface AblationRow {
  modelName: string;
  streamDescription: string;
  rocAuc: number;
  precision: number;
  recall: number;
  directionalAccuracy: number;
  tradeSharpe: number;
}
