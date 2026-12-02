import { TickerSession, TickerSymbol, CandleBar } from '../types/market';
import {
  calculateTechnicalIndicators,
  computeXGBoostProb,
  computeLSTMProb,
  combinePrediction,
} from '../utils/quantEngine';

// Generates an intraday 78-bar session (9:30 AM to 4:00 PM EST, 5-min intervals)
function generateSession(
  ticker: TickerSymbol,
  name: string,
  exchange: 'NASDAQ' | 'NYSE',
  date: string,
  basePrice: number,
  volatility: number,
  drift: number,
  headlines: {
    time: string;
    barIndex: number;
    headline: string;
    source: string;
    score: number;
    pos: number;
    neg: number;
    neutral: number;
  }[]
): TickerSession {
  const bars: CandleBar[] = [];
  const rawBars: { open: number; high: number; low: number; close: number; volume: number }[] = [];

  let currentPrice = basePrice;
  let rollingSentiment = 0;
  const decayAlpha = 0.94; // ~45 minute half life for 5-min bars

  // Generate 78 bars (9:30 to 16:00)
  for (let i = 0; i < 78; i++) {
    const totalMinutes = 9 * 60 + 30 + i * 5;
    const hour = Math.floor(totalMinutes / 60);
    const minute = totalMinutes % 60;
    const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;

    // Check for headline arrival at this bar
    const event = headlines.find((h) => h.barIndex === i);
    let barSentimentScore = 0;
    let posProb = 0.25;
    let negProb = 0.25;
    let neutralProb = 0.5;

    if (event) {
      barSentimentScore = event.score;
      posProb = event.pos;
      negProb = event.neg;
      neutralProb = event.neutral;
      rollingSentiment = rollingSentiment * 0.5 + barSentimentScore;
    } else {
      rollingSentiment = rollingSentiment * decayAlpha;
    }

    // Realistic intraday path: opening volatility high, mid-day lull, afternoon push
    const timeFactor = i < 12 ? 1.8 : i > 60 ? 1.4 : 0.8;
    // Market shock if headline
    const shock = event ? event.score * 0.008 : 0;
    // Intraday wave cycle
    const wave = Math.sin(i / 8) * 0.0015;
    // Random brownian return
    const rand = (Math.random() - 0.485 + drift) * volatility * timeFactor;
    const barReturn = rand + shock + wave;

    const barOpen = currentPrice;
    const barClose = +(barOpen * (1 + barReturn)).toFixed(2);
    const spread = Math.abs(barClose - barOpen) + barOpen * 0.0018 * Math.random();
    const barHigh = +(Math.max(barOpen, barClose) + spread * (0.3 + Math.random() * 0.5)).toFixed(2);
    const barLow = +(Math.min(barOpen, barClose) - spread * (0.3 + Math.random() * 0.5)).toFixed(2);

    // Volume profile: U-shaped (heavy at 9:30 and 15:30)
    const baseVol = 850000;
    const volMultiplier = i < 10 ? 3.2 - i * 0.15 : i > 65 ? 2.2 + (i - 65) * 0.1 : 1.0;
    const barVolume = Math.round(
      (baseVol * volMultiplier * (0.8 + Math.random() * 0.5) * (event ? 2.5 : 1))
    );

    currentPrice = barClose;
    rawBars.push({
      open: barOpen,
      high: barHigh,
      low: barLow,
      close: barClose,
      volume: barVolume,
    });

    const indicators = calculateTechnicalIndicators(rawBars, i);

    // Sentiment payload
    const sentiment = {
      score: +barSentimentScore.toFixed(3),
      posProb: +posProb.toFixed(3),
      negProb: +negProb.toFixed(3),
      neutralProb: +neutralProb.toFixed(3),
      rollingScore: +rollingSentiment.toFixed(3),
      headline: event?.headline,
      source: event?.source,
      timeAgoMinutes: 0,
    };

    const pXgb = +computeXGBoostProb(indicators, rollingSentiment, true).toFixed(4);
    // Temporary placeholder for pLstm until history is loaded
    const tempBar: CandleBar = {
      index: i,
      time: timeStr,
      timestamp: Date.parse(`${date}T${timeStr}:00Z`) || Date.now() + i * 300000,
      open: barOpen,
      high: barHigh,
      low: barLow,
      close: barClose,
      volume: barVolume,
      indicators,
      sentiment,
      pXgb,
      pLstm: 0.5,
      pFinal: 0.5,
      decision: 'HOLD',
      confidence: 0,
    };
    bars.push(tempBar);
  }

  // Second pass: compute LSTM sequence probability and realized outcomes
  for (let i = 0; i < bars.length; i++) {
    const pLstm = +computeLSTMProb(bars, i).toFixed(4);
    bars[i].pLstm = pLstm;

    const { pFinal, decision, confidence } = combinePrediction(bars[i].pXgb, pLstm, {
      wXgb: 0.6,
      wLstm: 0.4,
      upperThreshold: 0.55,
      lowerThreshold: 0.45,
      includeSentiment: true,
    });
    bars[i].pFinal = pFinal;
    bars[i].decision = decision;
    bars[i].confidence = +confidence.toFixed(3);

    // Outcome for evaluation (next candle close vs current close)
    if (i < bars.length - 1) {
      const nextBar = bars[i + 1];
      bars[i].nextClose = nextBar.close;
      const actualRet = (nextBar.close - bars[i].close) / bars[i].close;
      bars[i].actualReturn = +actualRet.toFixed(5);
      bars[i].actualDirection =
        actualRet > 0.0002 ? 'UP' : actualRet < -0.0002 ? 'DOWN' : 'FLAT';

      if (decision === 'UP') {
        bars[i].isCorrect = bars[i].actualDirection === 'UP';
        bars[i].tradeReturn = actualRet;
      } else if (decision === 'DOWN') {
        bars[i].isCorrect = bars[i].actualDirection === 'DOWN';
        bars[i].tradeReturn = -actualRet;
      } else {
        bars[i].isCorrect = null;
        bars[i].tradeReturn = 0;
      }
    } else {
      bars[i].nextClose = bars[i].close;
      bars[i].actualReturn = 0;
      bars[i].actualDirection = 'FLAT';
      bars[i].isCorrect = null;
      bars[i].tradeReturn = 0;
    }
  }

  return {
    ticker,
    name,
    exchange,
    date,
    previousClose: +(basePrice * 0.992).toFixed(2),
    bars,
    headlines,
  };
}

export const TICKER_SESSIONS: Record<TickerSymbol, TickerSession> = {
  NVDA: generateSession(
    'NVDA',
    'NVIDIA Corporation',
    'NASDAQ',
    '2026-11-20',
    132.4,
    0.0042,
    0.00045,
    [
      {
        time: '09:45',
        barIndex: 3,
        headline: 'Taiwan Semiconductor raises Q4 wafer allotment for NVIDIA B200 accelerators',
        source: 'Finnhub Live / DigiTimes',
        score: 0.72,
        pos: 0.82,
        neg: 0.05,
        neutral: 0.13,
      },
      {
        time: '11:15',
        barIndex: 21,
        headline: 'Major Tier-1 cloud provider announces $8.4B multi-year cluster expansion powered by NVDA',
        source: 'Reuters Financial',
        score: 0.85,
        pos: 0.91,
        neg: 0.03,
        neutral: 0.06,
      },
      {
        time: '13:40',
        barIndex: 50,
        headline: 'DOJ antitrust inquiry surfaces minor document review request on AI interconnects',
        source: 'Bloomberg News',
        score: -0.48,
        pos: 0.12,
        neg: 0.65,
        neutral: 0.23,
      },
      {
        time: '15:10',
        barIndex: 68,
        headline: 'Institutional dark-pool buying volume intensifies ahead of closing cross for semiconductor ETF rebalancing',
        source: 'Finnhub Tape',
        score: 0.61,
        pos: 0.74,
        neg: 0.08,
        neutral: 0.18,
      },
    ]
  ),

  AAPL: generateSession(
    'AAPL',
    'Apple Inc.',
    'NASDAQ',
    '2026-11-20',
    234.8,
    0.0028,
    0.0002,
    [
      {
        time: '10:00',
        barIndex: 6,
        headline: 'Morgan Stanley raises Apple Services gross margin projection following App Store developer monetization data',
        source: 'Finnhub / Morgan Stanley',
        score: 0.58,
        pos: 0.71,
        neg: 0.06,
        neutral: 0.23,
      },
      {
        time: '12:20',
        barIndex: 34,
        headline: 'Foxconn Zhengzhou factory reports 100% capacity ramp for flagship iPhone production runs',
        source: 'Nikkei Asian Review',
        score: 0.44,
        pos: 0.58,
        neg: 0.09,
        neutral: 0.33,
      },
      {
        time: '14:30',
        barIndex: 60,
        headline: 'EU Digital Markets Act compliance fine clarified as non-material for annual guidance',
        source: 'Dow Jones Wires',
        score: 0.35,
        pos: 0.48,
        neg: 0.12,
        neutral: 0.4,
      },
    ]
  ),

  MSFT: generateSession(
    'MSFT',
    'Microsoft Corporation',
    'NASDAQ',
    '2026-11-20',
    428.1,
    0.0029,
    0.00025,
    [
      {
        time: '09:50',
        barIndex: 4,
        headline: 'Microsoft and OpenAI deploy GPT-5 reasoning clusters across 14 new Azure global enterprise regions',
        source: 'Finnhub / PR Newswire',
        score: 0.78,
        pos: 0.86,
        neg: 0.04,
        neutral: 0.1,
      },
      {
        time: '11:45',
        barIndex: 27,
        headline: 'Enterprise CIO survey ranks Microsoft 365 Copilot renewal rate at record 88%',
        source: 'Gartner Research',
        score: 0.62,
        pos: 0.73,
        neg: 0.07,
        neutral: 0.2,
      },
      {
        time: '14:05',
        barIndex: 55,
        headline: 'Cloud capital expenditure guidance reiterated with expected free cash flow expansion',
        source: 'Bloomberg Terminal',
        score: 0.51,
        pos: 0.64,
        neg: 0.1,
        neutral: 0.26,
      },
    ]
  ),

  TSLA: generateSession(
    'TSLA',
    'Tesla, Inc.',
    'NASDAQ',
    '2026-11-20',
    258.6,
    0.0062,
    0.0003,
    [
      {
        time: '09:35',
        barIndex: 1,
        headline: 'California DMV issues final commercial permit framework for autonomous Cybercab commercial fleet trials',
        source: 'Finnhub Live',
        score: 0.82,
        pos: 0.89,
        neg: 0.03,
        neutral: 0.08,
      },
      {
        time: '11:30',
        barIndex: 24,
        headline: 'European safety agency opens technical review on driver assist software patch',
        source: 'Reuters Auto',
        score: -0.62,
        pos: 0.08,
        neg: 0.74,
        neutral: 0.18,
      },
      {
        time: '13:15',
        barIndex: 45,
        headline: 'Megapack battery energy storage orders hit 12 GWh quarterly milestone in Texas and Australia',
        source: 'Electrek / PR',
        score: 0.69,
        pos: 0.81,
        neg: 0.06,
        neutral: 0.13,
      },
    ]
  ),
};
