import React, { useState, useEffect } from 'react';
import {
  CompanyInvestmentVerdict,
  InvestmentVerdictType,
  TickerSymbol,
} from '../types/market';
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  ShieldAlert,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  Target,
  DollarSign,
  BarChart3,
  Activity,
  Award,
  Layers,
  Clock,
  Download,
  CheckCircle2,
  AlertOctagon,
  HelpCircle,
  RefreshCw,
} from 'lucide-react';

interface CompanyInvestmentPredictorViewProps {
  initialTicker?: string;
  onNavigateToTerminal?: (ticker: TickerSymbol) => void;
}

export const CompanyInvestmentPredictorView: React.FC<CompanyInvestmentPredictorViewProps> = ({
  initialTicker = 'NVDA',
  onNavigateToTerminal,
}) => {
  const [searchInput, setSearchInput] = useState(initialTicker);
  const [customScenario, setCustomScenario] = useState('');
  const [loading, setLoading] = useState(false);
  const [verdictData, setVerdictData] = useState<CompanyInvestmentVerdict | null>(null);

  const popularTickers = [
    { symbol: 'NVDA', name: 'NVIDIA' },
    { symbol: 'AAPL', name: 'Apple' },
    { symbol: 'MSFT', name: 'Microsoft' },
    { symbol: 'TSLA', name: 'Tesla' },
    { symbol: 'AMZN', name: 'Amazon' },
    { symbol: 'GOOGL', name: 'Alphabet' },
    { symbol: 'META', name: 'Meta' },
    { symbol: 'AMD', name: 'AMD' },
    { symbol: 'PLTR', name: 'Palantir' },
    { symbol: 'TSM', name: 'TSMC' },
  ];

  const fetchVerdict = async (tickerOrName: string, notes?: string) => {
    try {
      setLoading(true);
      const res = await fetch('/api/ai/company-investment-verdict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          companyOrTicker: tickerOrName,
          customNotes: notes || customScenario,
        }),
      });
      const data = await res.json();
      setVerdictData(data);
    } catch (err) {
      console.error('Failed to fetch investment verdict:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVerdict(initialTicker);
  }, [initialTicker]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      fetchVerdict(searchInput.trim());
    }
  };

  const downloadMemo = () => {
    if (!verdictData) return;
    const memo = `# Real-Time AI Investment Memorandum: ${verdictData.companyName} (${verdictData.ticker})
Date: ${new Date().toISOString().split('T')[0]}
Current Price: $${verdictData.currentPrice}

## 1. Recommendation Summary
- Verdict: ${verdictData.verdict}
- Conviction Score: ${verdictData.convictionScore}%
- Risk Profile: ${verdictData.riskProfile}
- 12-Month Target Price: $${verdictData.targetPrice12M} (+${verdictData.potentialReturnPct}%)
- Stop-Loss Level: $${verdictData.stopLossPrice} (-${verdictData.maxDrawdownRiskPct}%)

## 2. Executive Thesis
${verdictData.executiveThesis}

## 3. Past Fundamentals & Track Record
- Revenue Growth YoY: ${verdictData.pastFundamentals.revenueGrowthYoY}
- Operating Margin: ${verdictData.pastFundamentals.operatingMargin}
- P/E Multiple: ${verdictData.pastFundamentals.peRatio}
- Free Cash Flow: ${verdictData.pastFundamentals.freeCashFlow}
- Debt / Equity: ${verdictData.pastFundamentals.debtToEquity}
- Return on Equity (ROE): ${verdictData.pastFundamentals.roe}
- 3-5 Year Historical Trend: ${verdictData.pastFundamentals.historicalTrendSummary}

## 4. Current Live Scenario
- Macro Regime: ${verdictData.currentScenario.macroRegime}
- Intraday Momentum: ${verdictData.currentScenario.intradayMomentum}
- News Sentiment: ${verdictData.currentScenario.newsSentiment}
- Competitive Moat: ${verdictData.currentScenario.competitiveMoat}

Immediate Catalysts:
${verdictData.currentScenario.immediateCatalysts.map((c) => `- ${c}`).join('\n')}

Immediate Risks:
${verdictData.currentScenario.immediateRisks.map((r) => `- ${r}`).join('\n')}

## 5. Scenario Simulation
- Bull Case (${verdictData.scenarioSimulation.bullCase.probabilityPct}% prob): $${verdictData.scenarioSimulation.bullCase.targetPrice} - ${verdictData.scenarioSimulation.bullCase.narrative}
- Base Case (${verdictData.scenarioSimulation.baseCase.probabilityPct}% prob): $${verdictData.scenarioSimulation.baseCase.targetPrice} - ${verdictData.scenarioSimulation.baseCase.narrative}
- Bear Case (${verdictData.scenarioSimulation.bearCase.probabilityPct}% prob): $${verdictData.scenarioSimulation.bearCase.targetPrice} - ${verdictData.scenarioSimulation.bearCase.narrative}

## 6. Action Guidance
${verdictData.actionGuidance}
`;

    const blob = new Blob([memo], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${verdictData.ticker}_AI_Investment_Memo.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const getVerdictStyle = (v?: InvestmentVerdictType) => {
    switch (v) {
      case 'STRONG_BUY':
        return {
          bg: 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300',
          badge: 'bg-emerald-500 text-slate-950',
          accent: 'text-emerald-400',
          border: 'border-emerald-500/40',
        };
      case 'BUY':
        return {
          bg: 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300',
          badge: 'bg-emerald-600 text-white',
          accent: 'text-emerald-400',
          border: 'border-emerald-500/30',
        };
      case 'HOLD':
        return {
          bg: 'bg-amber-950/40 border-amber-500/40 text-amber-300',
          badge: 'bg-amber-600 text-white',
          accent: 'text-amber-400',
          border: 'border-amber-500/30',
        };
      case 'TRIM':
        return {
          bg: 'bg-rose-950/40 border-rose-500/40 text-rose-300',
          badge: 'bg-rose-600 text-white',
          accent: 'text-rose-400',
          border: 'border-rose-500/30',
        };
      case 'AVOID':
      default:
        return {
          bg: 'bg-rose-950/60 border-rose-500/60 text-rose-300',
          badge: 'bg-rose-700 text-white',
          accent: 'text-rose-400',
          border: 'border-rose-500/40',
        };
    }
  };

  const verdictStyle = getVerdictStyle(verdictData?.verdict);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Hero: Search & Context Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-indigo-400">
              Real-Time AI Investment Recommender
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Company Investment Predictor & Synthesis
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            Synthesizes past financial fundamentals, balance sheet durability, and historical multiples
            with current live scenario dynamics (market regime, price momentum, news sentiment, and catalysts).
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full md:w-auto shrink-0">
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search Ticker (e.g. NVDA, PLTR, Apple)..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-sans"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>{loading ? 'Evaluating...' : 'Predict'}</span>
          </button>
        </form>
      </div>

      {/* Preset Quick Badges */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-slate-500 shrink-0 font-mono">Popular Equities:</span>
        {popularTickers.map((t) => (
          <button
            key={t.symbol}
            onClick={() => {
              setSearchInput(t.symbol);
              fetchVerdict(t.symbol);
            }}
            className={`px-2.5 py-1 rounded-md border font-mono transition-colors shrink-0 ${
              verdictData?.ticker === t.symbol
                ? 'bg-indigo-600 border-indigo-500 text-white font-bold'
                : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
            }`}
          >
            {t.symbol}
          </button>
        ))}
      </div>

      {/* Loading Skeleton */}
      {loading && !verdictData && (
        <div className="p-12 text-center bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
          <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mx-auto" />
          <h3 className="text-base font-semibold text-white">Synthesizing Fundamental & Live Scenario Data...</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Evaluating historical cash flow CAGR, operating margins, debt safety, current intraday momentum,
            and FinBERT news sentiment.
          </p>
        </div>
      )}

      {/* Main Analysis Display */}
      {verdictData && (
        <div className="space-y-6">
          {/* Primary Recommendation Banner */}
          <div className={`p-6 rounded-2xl border ${verdictStyle.bg} flex flex-col lg:flex-row lg:items-center justify-between gap-6`}>
            {/* Left: Verdict & Conviction */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-2xl font-black tracking-tight text-white">
                  {verdictData.companyName} ({verdictData.ticker})
                </span>
                <span className="text-xs font-mono text-slate-300 bg-slate-900/80 px-2.5 py-0.5 rounded border border-slate-700">
                  {verdictData.sector}
                </span>
              </div>

              <div className="flex items-center gap-4 flex-wrap pt-1">
                {/* Big Verdict Pill */}
                <div className="flex items-center gap-2">
                  <span className="text-xs uppercase font-mono text-slate-400">AI Recommendation:</span>
                  <span className={`px-3 py-1 rounded-lg font-black text-sm uppercase tracking-wide ${verdictStyle.badge}`}>
                    {verdictData.verdict.replace('_', ' ')}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">Conviction:</span>
                  <span className="font-mono font-bold text-white text-base">
                    {verdictData.convictionScore}%
                  </span>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-400">Risk Profile:</span>
                  <span
                    className={`font-mono font-semibold px-2 py-0.5 rounded ${
                      verdictData.riskProfile === 'LOW'
                        ? 'text-emerald-400 bg-emerald-950/60'
                        : verdictData.riskProfile === 'MODERATE'
                        ? 'text-indigo-400 bg-indigo-950/60'
                        : 'text-amber-400 bg-amber-950/60'
                    }`}
                  >
                    {verdictData.riskProfile} RISK
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-200 max-w-3xl leading-relaxed pt-1">
                {verdictData.executiveThesis}
              </p>
            </div>

            {/* Right: Key Price Targets Strip */}
            <div className="grid grid-cols-3 gap-3 p-4 bg-slate-950/80 rounded-xl border border-slate-800/80 text-xs shrink-0 font-mono">
              <div>
                <span className="text-slate-400 block text-[11px] font-sans">Current Price</span>
                <span className="text-lg font-bold text-white tabular-nums">
                  ${verdictData.currentPrice.toFixed(2)}
                </span>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px] font-sans">12M Target</span>
                <div className="text-lg font-bold text-emerald-400 tabular-nums">
                  ${verdictData.targetPrice12M.toFixed(2)}
                  <span className="text-[11px] block text-emerald-400/80 font-sans font-medium">
                    +{verdictData.potentialReturnPct}%
                  </span>
                </div>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px] font-sans">Stop Loss</span>
                <div className="text-lg font-bold text-rose-400 tabular-nums">
                  ${verdictData.stopLossPrice.toFixed(2)}
                  <span className="text-[11px] block text-rose-400/80 font-sans font-medium">
                    -{verdictData.maxDrawdownRiskPct}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Two-Column Deep Dive: Past Fundamentals vs. Current Live Scenario */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Column 1: Past Track Record & Fundamentals */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-indigo-400" />
                    <h2 className="text-base font-semibold text-white">
                      1. Past Track Record & Fundamental Health
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">SEC / Financials</span>
                </div>

                {/* Fundamental KPI Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs mb-4">
                  <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
                    <span className="text-slate-400 text-[11px] block">Revenue Growth</span>
                    <span className="font-mono tabular-nums font-bold text-emerald-400 text-sm">
                      {verdictData.pastFundamentals.revenueGrowthYoY}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
                    <span className="text-slate-400 text-[11px] block">Operating Margin</span>
                    <span className="font-mono tabular-nums font-bold text-white text-sm">
                      {verdictData.pastFundamentals.operatingMargin}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
                    <span className="text-slate-400 text-[11px] block">P/E Valuation</span>
                    <span className="font-mono tabular-nums font-bold text-white text-sm">
                      {verdictData.pastFundamentals.peRatio}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
                    <span className="text-slate-400 text-[11px] block">Free Cash Flow</span>
                    <span className="font-mono tabular-nums font-bold text-emerald-400 text-sm">
                      {verdictData.pastFundamentals.freeCashFlow}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
                    <span className="text-slate-400 text-[11px] block">Debt to Equity</span>
                    <span className="font-mono tabular-nums font-bold text-white text-sm">
                      {verdictData.pastFundamentals.debtToEquity}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
                    <span className="text-slate-400 text-[11px] block">Return on Equity</span>
                    <span className="font-mono tabular-nums font-bold text-indigo-400 text-sm">
                      {verdictData.pastFundamentals.roe}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-lg text-xs space-y-1">
                  <span className="font-semibold text-slate-300">Historical 3-5 Year Financial Trajectory:</span>
                  <p className="text-slate-400 leading-relaxed">
                    {verdictData.pastFundamentals.historicalTrendSummary}
                  </p>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 font-mono pt-2 border-t border-slate-800/80">
                Data sources: Audited 10-K / 10-Q SEC Filings, FactSet, S&P Capital IQ Consensus.
              </div>
            </div>

            {/* Column 2: Current Scenario & Live Catalysts */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <Activity className="w-5 h-5 text-emerald-400" />
                    <h2 className="text-base font-semibold text-white">
                      2. Current Scenario & Live Catalysts
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400 font-mono">Live Market Dynamics</span>
                </div>

                <div className="space-y-3 text-xs mb-4">
                  <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
                    <span className="text-slate-400 block text-[11px] font-semibold">Macroeconomic & Rate Regime</span>
                    <p className="text-slate-200 mt-0.5">{verdictData.currentScenario.macroRegime}</p>
                  </div>

                  <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
                    <span className="text-slate-400 block text-[11px] font-semibold">Intraday & Weekly Technical Momentum</span>
                    <p className="text-slate-200 mt-0.5">{verdictData.currentScenario.intradayMomentum}</p>
                  </div>

                  <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
                    <span className="text-slate-400 block text-[11px] font-semibold">FinBERT Real-Time News Sentiment</span>
                    <p className="text-slate-200 mt-0.5">{verdictData.currentScenario.newsSentiment}</p>
                  </div>
                </div>

                {/* Immediate Catalysts vs Risks */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-lg">
                    <span className="font-semibold text-emerald-400 block mb-1">Immediate Catalysts</span>
                    <div className="space-y-1 text-slate-300">
                      {verdictData.currentScenario.immediateCatalysts.map((c, i) => (
                        <div key={i} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400 mt-0.5 shrink-0" />
                          <span>{c}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-3 bg-rose-950/20 border border-rose-500/20 rounded-lg">
                    <span className="font-semibold text-rose-400 block mb-1">Downside Risks to Monitor</span>
                    <div className="space-y-1 text-slate-300">
                      {verdictData.currentScenario.immediateRisks.map((r, i) => (
                        <div key={i} className="flex items-start gap-1.5">
                          <AlertOctagon className="w-3 h-3 text-rose-400 mt-0.5 shrink-0" />
                          <span>{r}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 font-mono pt-2 border-t border-slate-800/80">
                Competitive Moat: {verdictData.currentScenario.competitiveMoat}
              </div>
            </div>
          </div>

          {/* Multi-Horizon Strategy Outlook */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-semibold text-white">
                  Multi-Horizon Tactical & Strategic Outlook
                </h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">Time Horizon Decomposition</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {/* Intraday */}
              <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Intraday (1–4 Hours)</span>
                  <span
                    className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                      verdictData.horizonOutlook.intraday.signal === 'BULLISH'
                        ? 'text-emerald-400 bg-emerald-950'
                        : verdictData.horizonOutlook.intraday.signal === 'BEARISH'
                        ? 'text-rose-400 bg-rose-950'
                        : 'text-slate-300 bg-slate-800'
                    }`}
                  >
                    {verdictData.horizonOutlook.intraday.signal}
                  </span>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  {verdictData.horizonOutlook.intraday.note}
                </p>
              </div>

              {/* Tactical Swing */}
              <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Tactical Swing (1–4 Weeks)</span>
                  <span
                    className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                      verdictData.horizonOutlook.tacticalSwing.signal === 'BULLISH'
                        ? 'text-emerald-400 bg-emerald-950'
                        : verdictData.horizonOutlook.tacticalSwing.signal === 'BEARISH'
                        ? 'text-rose-400 bg-rose-950'
                        : 'text-slate-300 bg-slate-800'
                    }`}
                  >
                    {verdictData.horizonOutlook.tacticalSwing.signal}
                  </span>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  {verdictData.horizonOutlook.tacticalSwing.note}
                </p>
              </div>

              {/* Long-Term Strategic */}
              <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Strategic (6–12 Months)</span>
                  <span
                    className={`font-mono font-bold px-2 py-0.5 rounded text-[11px] ${
                      verdictData.horizonOutlook.longTermStrategic.signal === 'BULLISH'
                        ? 'text-emerald-400 bg-emerald-950'
                        : verdictData.horizonOutlook.longTermStrategic.signal === 'BEARISH'
                        ? 'text-rose-400 bg-rose-950'
                        : 'text-slate-300 bg-slate-800'
                    }`}
                  >
                    {verdictData.horizonOutlook.longTermStrategic.signal}
                  </span>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  {verdictData.horizonOutlook.longTermStrategic.note}
                </p>
              </div>
            </div>
          </div>

          {/* Scenario Simulation: Bull / Base / Bear Stress Testing */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-400" />
                <h3 className="text-base font-semibold text-white">
                  Scenario Simulation & Stress Testing
                </h3>
              </div>
              <span className="text-xs text-slate-400 font-mono">Monte Carlo Probability Weighting</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              {/* Bull Case */}
              <div className="p-4 bg-slate-950/80 border border-emerald-500/30 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-400">Bull Case ({verdictData.scenarioSimulation.bullCase.probabilityPct}% Prob)</span>
                  <span className="font-mono font-bold text-white text-sm">
                    ${verdictData.scenarioSimulation.bullCase.targetPrice.toFixed(2)}
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  {verdictData.scenarioSimulation.bullCase.narrative}
                </p>
              </div>

              {/* Base Case */}
              <div className="p-4 bg-slate-950/80 border border-indigo-500/30 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-indigo-300">Base Case ({verdictData.scenarioSimulation.baseCase.probabilityPct}% Prob)</span>
                  <span className="font-mono font-bold text-white text-sm">
                    ${verdictData.scenarioSimulation.baseCase.targetPrice.toFixed(2)}
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  {verdictData.scenarioSimulation.baseCase.narrative}
                </p>
              </div>

              {/* Bear Case */}
              <div className="p-4 bg-slate-950/80 border border-rose-500/30 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-rose-400">Bear Case ({verdictData.scenarioSimulation.bearCase.probabilityPct}% Prob)</span>
                  <span className="font-mono font-bold text-white text-sm">
                    ${verdictData.scenarioSimulation.bearCase.targetPrice.toFixed(2)}
                  </span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  {verdictData.scenarioSimulation.bearCase.narrative}
                </p>
              </div>
            </div>
          </div>

          {/* Action Guidance & Footer Bar */}
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              <div>
                <span className="font-semibold text-white block">Execution & Capital Allocation Rule:</span>
                <span className="text-slate-300">{verdictData.actionGuidance}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onNavigateToTerminal && (['NVDA', 'AAPL', 'MSFT', 'TSLA'] as string[]).includes(verdictData.ticker) && (
                <button
                  onClick={() => onNavigateToTerminal(verdictData.ticker as TickerSymbol)}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg font-medium transition-colors flex items-center gap-1.5"
                >
                  <Activity className="w-3.5 h-3.5" />
                  <span>View Intraday Replay</span>
                </button>
              )}

              <button
                onClick={downloadMemo}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-semibold transition-colors flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Memo (.md)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
