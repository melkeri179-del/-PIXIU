import React from 'react';
import { TechnicalIndicators } from '../types/market';
import { Activity, ArrowUp, ArrowDown, HelpCircle } from 'lucide-react';

interface TechnicalIndicatorsTableProps {
  indicators: TechnicalIndicators;
  price: number;
}

export const TechnicalIndicatorsTable: React.FC<TechnicalIndicatorsTableProps> = ({
  indicators,
  price,
}) => {
  const items = [
    {
      name: 'RSI (14)',
      category: 'Oscillator',
      value: indicators.rsi.toFixed(2),
      status:
        indicators.rsi > 70
          ? 'Overbought'
          : indicators.rsi < 30
          ? 'Oversold'
          : 'Neutral Range',
      statusColor:
        indicators.rsi > 70
          ? 'text-rose-400'
          : indicators.rsi < 30
          ? 'text-emerald-400'
          : 'text-slate-400',
    },
    {
      name: 'MACD (12, 26, 9)',
      category: 'Momentum',
      value: `${indicators.macd.toFixed(3)} (Hist: ${indicators.macdHist.toFixed(3)})`,
      status: indicators.macdHist > 0 ? 'Bullish Expansion' : 'Bearish Divergence',
      statusColor: indicators.macdHist > 0 ? 'text-emerald-400' : 'text-rose-400',
    },
    {
      name: 'Bollinger %B (20, 2)',
      category: 'Volatility',
      value: indicators.bollingerB.toFixed(3),
      status:
        indicators.bollingerB > 0.8
          ? 'Upper Band Ride'
          : indicators.bollingerB < 0.2
          ? 'Lower Band Touch'
          : 'Mean Channel',
      statusColor:
        indicators.bollingerB > 0.8
          ? 'text-emerald-400'
          : indicators.bollingerB < 0.2
          ? 'text-rose-400'
          : 'text-slate-400',
    },
    {
      name: 'ATR (14)',
      category: 'Volatility',
      value: `$${indicators.atr.toFixed(2)}`,
      status: 'Intraday Bar Span',
      statusColor: 'text-slate-400',
    },
    {
      name: 'EMA Ratio (9/21)',
      category: 'Trend',
      value: indicators.emaRatio.toFixed(4),
      status: indicators.emaRatio > 1.0 ? 'Golden Align' : 'Death Cross Align',
      statusColor: indicators.emaRatio > 1.0 ? 'text-emerald-400' : 'text-rose-400',
    },
    {
      name: 'VWAP Distance',
      category: 'Institutional',
      value: `${indicators.vwapDist >= 0 ? '+' : ''}${indicators.vwapDist.toFixed(2)}%`,
      status: indicators.vwapDist > 0 ? 'Above VWAP' : 'Below VWAP',
      statusColor: indicators.vwapDist > 0 ? 'text-emerald-400' : 'text-rose-400',
    },
    {
      name: 'Volume Delta',
      category: 'Flow',
      value: `${indicators.volumeDelta >= 0 ? '+' : ''}${indicators.volumeDelta.toFixed(1)}%`,
      status: indicators.volumeDelta > 25 ? 'High Volume Surge' : 'Baseline Liquidity',
      statusColor: indicators.volumeDelta > 25 ? 'text-indigo-400' : 'text-slate-400',
    },
    {
      name: 'Log Return',
      category: 'Stationarity',
      value: `${(indicators.logReturn * 100).toFixed(3)}%`,
      status: 'Normalized Invariant',
      statusColor: 'text-slate-400',
    },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-indigo-400" />
          <h3 className="text-sm font-semibold text-white">Stream A: 15 Technical Feature Inputs</h3>
        </div>
        <span className="text-xs text-slate-400 font-mono">pandas-ta Pipeline</span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/50">
              <th className="py-2.5 px-4 font-medium">Indicator</th>
              <th className="py-2.5 px-3 font-medium">Category</th>
              <th className="py-2.5 px-4 font-medium text-right">Computed Value</th>
              <th className="py-2.5 px-4 font-medium">Quant Signal State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-sans">
            {items.map((item, idx) => (
              <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                <td className="py-2.5 px-4 font-medium text-slate-200">{item.name}</td>
                <td className="py-2.5 px-3 text-slate-400">{item.category}</td>
                <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-100 font-semibold">
                  {item.value}
                </td>
                <td className="py-2.5 px-4">
                  <span className={`font-medium ${item.statusColor}`}>
                    {item.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
