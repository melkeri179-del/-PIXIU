import React from 'react';
import { BacktestMetrics } from '../types/market';
import { Award, TrendingUp, ShieldAlert, DollarSign, Percent, BarChart3 } from 'lucide-react';

interface ScorecardAndEquityProps {
  metrics: BacktestMetrics;
  equityCurve: { bar: number; time: string; equity: number }[];
  currentBarIndex: number;
}

export const ScorecardAndEquity: React.FC<ScorecardAndEquityProps> = ({
  metrics,
  equityCurve,
  currentBarIndex,
}) => {
  // Truncate equity curve to current bar
  const visibleCurve = equityCurve.slice(0, currentBarIndex + 2);
  const currentEquity = visibleCurve[visibleCurve.length - 1]?.equity || 10000;
  const initialEquity = 10000;
  const pnlDollar = currentEquity - initialEquity;
  const pnlPercent = (pnlDollar / initialEquity) * 100;

  // SVG mini sparkline / equity curve
  const width = 360;
  const height = 110;
  const pad = { top: 12, right: 12, bottom: 20, left: 12 };

  const equities = visibleCurve.map((c) => c.equity);
  const minEq = Math.min(...equities, 9800);
  const maxEq = Math.max(...equities, 10400);

  const getX = (idx: number) => pad.left + (idx / Math.max(1, visibleCurve.length - 1)) * (width - pad.left - pad.right);
  const getY = (val: number) => pad.top + (height - pad.top - pad.bottom) - ((val - minEq) / (maxEq - minEq || 1)) * (height - pad.top - pad.bottom);

  const pathStr = visibleCurve
    .map((c, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(c.equity).toFixed(1)}`)
    .join(' ');

  const areaStr = `${pathStr} L ${getX(visibleCurve.length - 1)} ${height - pad.bottom} L ${pad.left} ${height - pad.bottom} Z`;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-white">Live Scorecard & Paper Equity ($10k)</h3>
        </div>
        <span className="text-xs text-slate-400 font-mono">SQLite predictions.db</span>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
        {/* Win Rate */}
        <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
          <span className="text-slate-400 block text-[11px]">Active Win Rate</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-lg font-bold font-mono tabular-nums text-emerald-400">
              {metrics.winRate}%
            </span>
            <span className="text-[10px] text-slate-500">(vs {metrics.unfilteredAccuracy}% Naive)</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">
            {metrics.correctPredictions} / {metrics.activeSignals} Correct
          </span>
        </div>

        {/* Filtered Flat Bars */}
        <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
          <span className="text-slate-400 block text-[11px]">Noise Abstentions</span>
          <div className="flex items-baseline gap-1 mt-0.5">
            <span className="text-lg font-bold font-mono tabular-nums text-indigo-400">
              {((metrics.abstainBars / (metrics.totalBars || 1)) * 100).toFixed(0)}%
            </span>
            <span className="text-[10px] text-slate-500 font-mono">({metrics.abstainBars} Bars)</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">
            Flat consolidation skipped
          </span>
        </div>

        {/* Precision UP vs DOWN */}
        <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
          <span className="text-slate-400 block text-[11px]">Directional Precision</span>
          <div className="flex items-baseline gap-2 mt-0.5 font-mono tabular-nums">
            <span className="text-emerald-400 font-semibold">↑ {metrics.precisionUp}%</span>
            <span className="text-rose-400 font-semibold">↓ {metrics.precisionDown}%</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">
            Long vs Short Precision
          </span>
        </div>

        {/* Sharpe & Max DD */}
        <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-lg">
          <span className="text-slate-400 block text-[11px]">Sharpe / Max DD</span>
          <div className="flex items-baseline gap-2 mt-0.5 font-mono tabular-nums">
            <span className="text-white font-bold">{metrics.sharpeRatio}</span>
            <span className="text-slate-400">/ -{metrics.maxDrawdownPct}%</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-1 block">
            Profit Factor: {metrics.profitFactor}
          </span>
        </div>
      </div>

      {/* Simulated Equity Curve Visual */}
      <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-lg">
        <div className="flex items-center justify-between mb-2 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">Simulated Portfolio Equity</span>
            <span className="text-base font-bold font-mono tabular-nums text-white">
              ${currentEquity.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="text-right">
            <span className="text-slate-400 block text-[11px]">Net Return</span>
            <span
              className={`font-mono tabular-nums font-bold text-sm ${
                pnlDollar >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {pnlDollar >= 0 ? '+' : ''}${pnlDollar.toFixed(2)} ({pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%)
            </span>
          </div>
        </div>

        {/* SVG Sparkline */}
        <div className="w-full h-24 overflow-hidden">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full">
            <defs>
              <linearGradient id="eqGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            {/* Zero line */}
            <line
              x1={pad.left}
              y1={getY(10000)}
              x2={width - pad.right}
              y2={getY(10000)}
              stroke="rgba(148, 163, 184, 0.2)"
              strokeDasharray="2 2"
            />
            {/* Area */}
            <path d={areaStr} fill="url(#eqGrad)" />
            {/* Line */}
            <path d={pathStr} fill="none" stroke="#10b981" strokeWidth="2" />
            {/* End dot */}
            {visibleCurve.length > 0 && (
              <circle
                cx={getX(visibleCurve.length - 1)}
                cy={getY(visibleCurve[visibleCurve.length - 1].equity)}
                r="3"
                fill="#34d399"
              />
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};
