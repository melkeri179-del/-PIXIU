import React, { useState, useEffect, useMemo, useRef } from 'react';
import { TICKER_SESSIONS } from './data/mockMarketData';
import { TickerSymbol, EnsembleWeights, CandleBar } from './types/market';
import {
  combinePrediction,
  computeXGBoostProb,
  calculateBacktestMetrics,
} from './utils/quantEngine';
import { TopNav } from './components/TopNav';
import { CandlestickChart } from './components/CandlestickChart';
import { MultimodalGauge } from './components/MultimodalGauge';
import { TechnicalIndicatorsTable } from './components/TechnicalIndicatorsTable';
import { FinbertNewsStream } from './components/FinbertNewsStream';
import { ScorecardAndEquity } from './components/ScorecardAndEquity';
import { AblationStudyView } from './components/AblationStudyView';
import { BlueprintRoadmapView } from './components/BlueprintRoadmapView';
import { VivaCoachView } from './components/VivaCoachView';
import { CodeExplorerModal } from './components/CodeExplorerModal';
import { CompanyInvestmentPredictorView } from './components/CompanyInvestmentPredictorView';
import { CompanyVerdictCard } from './components/CompanyVerdictCard';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  RotateCcw,
  Sparkles,
  Layers,
  Activity,
  Sliders,
  TrendingUp,
  Cpu,
  Clock,
  ExternalLink,
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'live' | 'investor' | 'ablation' | 'blueprint' | 'code' | 'viva'>('live');
  const [selectedTicker, setSelectedTicker] = useState<TickerSymbol>('NVDA');
  const [currentBarIndex, setCurrentBarIndex] = useState<number>(14); // Start mid-morning with active indicators
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(2000); // 2s per 5-min candle

  const [weights, setWeights] = useState<EnsembleWeights>({
    wXgb: 0.6,
    wLstm: 0.4,
    upperThreshold: 0.55,
    lowerThreshold: 0.45,
    includeSentiment: true,
  });

  const [showIndicators, setShowIndicators] = useState({
    ema: true,
    bollinger: true,
    volume: true,
    signals: true,
  });

  // Base raw session for ticker
  const rawSession = TICKER_SESSIONS[selectedTicker];

  // Dynamically recompute predictions across all bars when weights or includeSentiment changes
  const computedBars: CandleBar[] = useMemo(() => {
    return rawSession.bars.map((bar) => {
      // Recompute Stream A if sentiment inclusion toggled
      const pXgb = +computeXGBoostProb(
        bar.indicators,
        bar.sentiment.rollingScore,
        weights.includeSentiment
      ).toFixed(4);

      const { pFinal, decision, confidence } = combinePrediction(pXgb, bar.pLstm, weights);

      let isCorrect = null;
      let tradeReturn = 0;
      if (bar.actualDirection && bar.actualReturn !== undefined) {
        if (decision === 'UP') {
          isCorrect = bar.actualDirection === 'UP';
          tradeReturn = bar.actualReturn;
        } else if (decision === 'DOWN') {
          isCorrect = bar.actualDirection === 'DOWN';
          tradeReturn = -bar.actualReturn;
        }
      }

      return {
        ...bar,
        pXgb,
        pFinal,
        decision,
        confidence,
        isCorrect,
        tradeReturn,
      };
    });
  }, [rawSession, weights]);

  // Compute backtest metrics and equity curve dynamically
  const { metrics, equityCurve } = useMemo(() => {
    return calculateBacktestMetrics(computedBars, weights, 10000);
  }, [computedBars, weights]);

  // Active bar at current replay point
  const currentBar = computedBars[currentBarIndex] || computedBars[0];

  // Market Replay Timer
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentBarIndex((prev) => {
          if (prev >= computedBars.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, speed, computedBars.length]);

  // Custom sentiment injection handler
  const handleCustomSentimentApply = (score: number, headline: string) => {
    // Inject at current bar index
    rawSession.bars[currentBarIndex].sentiment.score = score;
    rawSession.bars[currentBarIndex].sentiment.headline = headline;
    rawSession.bars[currentBarIndex].sentiment.rollingScore = score;
    // Force re-render
    setCurrentBarIndex((prev) => prev);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Universal 3-Zone Top Bar */}
      <TopNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedTicker={selectedTicker}
        setSelectedTicker={(t) => {
          setSelectedTicker(t);
          setCurrentBarIndex(14);
        }}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        onReset={() => {
          setIsPlaying(false);
          setCurrentBarIndex(0);
        }}
        speed={speed}
        setSpeed={setSpeed}
      />

      {/* Main View Area */}
      <main className="flex-1">
        {activeTab === 'live' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
            {/* Ticker Kicker & Replay Status Banner */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-slate-900 border border-slate-800 rounded-xl">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-white tracking-tight">
                    {selectedTicker} · {rawSession.name}
                  </span>
                  <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                    {rawSession.exchange}
                  </span>
                  <span className="text-xs text-slate-400">· 5-Min Bars</span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Intraday Multimodal Momentum Pipeline: <strong className="text-slate-200">XGBoost (Tech + FinBERT)</strong> + <strong className="text-slate-200">PyTorch LSTM (30-bar sequence)</strong>
                </p>
              </div>

              {/* Replay Controls & Speed Segmented Buttons */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-1">
                  <button
                    onClick={() => setCurrentBarIndex((p) => Math.max(0, p - 1))}
                    disabled={currentBarIndex === 0}
                    className="p-1 text-slate-400 hover:text-white disabled:opacity-30 rounded transition-colors"
                    title="Previous Candle (-5m)"
                  >
                    <SkipBack className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="px-2.5 py-1 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded transition-colors flex items-center gap-1.5 mx-1"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Pause' : 'Replay'}</span>
                  </button>

                  <button
                    onClick={() =>
                      setCurrentBarIndex((p) => Math.min(computedBars.length - 1, p + 1))
                    }
                    disabled={currentBarIndex >= computedBars.length - 1}
                    className="p-1 text-slate-400 hover:text-white disabled:opacity-30 rounded transition-colors"
                    title="Next Candle (+5m)"
                  >
                    <SkipForward className="w-4 h-4" />
                  </button>
                </div>

                {/* Speed selector */}
                <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-0.5 text-xs font-mono">
                  {[
                    { label: '1x (2s)', val: 2000 },
                    { label: '2x (1s)', val: 1000 },
                    { label: '5x (0.4s)', val: 400 },
                  ].map((s) => (
                    <button
                      key={s.val}
                      onClick={() => setSpeed(s.val)}
                      className={`px-2 py-1 rounded transition-colors ${
                        speed === s.val
                          ? 'bg-slate-800 text-white font-semibold'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                {/* Overlays toggle */}
                <div className="hidden lg:flex items-center gap-2 text-xs font-mono text-slate-400 pl-2 border-l border-slate-800">
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showIndicators.ema}
                      onChange={(e) =>
                        setShowIndicators((p) => ({ ...p, ema: e.target.checked }))
                      }
                      className="accent-indigo-500 rounded"
                    />
                    <span>EMA 9/21</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={showIndicators.bollinger}
                      onChange={(e) =>
                        setShowIndicators((p) => ({ ...p, bollinger: e.target.checked }))
                      }
                      className="accent-indigo-500 rounded"
                    />
                    <span>BBands</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Grid Layout: Chart (Left 8 cols) + Multimodal Gauge & Scorecard (Right 4 cols) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Candlestick Chart + Technical Table */}
              <div className="lg:col-span-8 space-y-6">
                <CandlestickChart
                  bars={computedBars}
                  currentBarIndex={currentBarIndex}
                  onSelectBar={(idx) => setCurrentBarIndex(idx)}
                  weights={weights}
                  showIndicators={showIndicators}
                />

                <TechnicalIndicatorsTable
                  indicators={currentBar.indicators}
                  price={currentBar.close}
                />
              </div>

              {/* Right Column: Company Verdict Card + Multimodal Gauge + Live Scorecard + FinBERT Stream */}
              <div className="lg:col-span-4 space-y-6">
                <CompanyVerdictCard
                  ticker={selectedTicker}
                  currentPrice={currentBar.close}
                  onOpenFullView={() => setActiveTab('investor')}
                />

                <MultimodalGauge
                  currentBar={currentBar}
                  weights={weights}
                  setWeights={setWeights}
                  ticker={selectedTicker}
                />

                <ScorecardAndEquity
                  metrics={metrics}
                  equityCurve={equityCurve}
                  currentBarIndex={currentBarIndex}
                />

                <FinbertNewsStream
                  sentiment={currentBar.sentiment}
                  ticker={selectedTicker}
                  onCustomSentimentApply={handleCustomSentimentApply}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'investor' && (
          <CompanyInvestmentPredictorView
            initialTicker={selectedTicker}
            onNavigateToTerminal={(t) => {
              setSelectedTicker(t);
              setActiveTab('live');
            }}
          />
        )}

        {activeTab === 'ablation' && <AblationStudyView />}

        {activeTab === 'blueprint' && <BlueprintRoadmapView />}

        {activeTab === 'code' && <CodeExplorerModal />}

        {activeTab === 'viva' && <VivaCoachView />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-slate-950 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-300">AlphaFuse ML</span>
            <span>·</span>
            <span>Real-Time AI Multimodal & Investment Predictor</span>
            <span>·</span>
            <span className="font-mono">XGBoost · PyTorch LSTM · FinBERT · Gemini 4</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <button
              onClick={() => setActiveTab('investor')}
              className="hover:text-slate-200 transition-colors"
            >
              AI Investment Predictor
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className="hover:text-slate-200 transition-colors"
            >
              Python Codebase
            </button>
            <button
              onClick={() => setActiveTab('viva')}
              className="hover:text-slate-200 transition-colors"
            >
              Viva Defense
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
