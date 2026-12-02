import React, { useState, useEffect } from 'react';
import { CompanyInvestmentVerdict, TickerSymbol } from '../types/market';
import { Sparkles, ArrowUpRight, ArrowDownRight, ShieldCheck, Target, ChevronRight, RefreshCw } from 'lucide-react';

interface CompanyVerdictCardProps {
  ticker: TickerSymbol;
  currentPrice: number;
  onOpenFullView: () => void;
}

export const CompanyVerdictCard: React.FC<CompanyVerdictCardProps> = ({
  ticker,
  currentPrice,
  onOpenFullView,
}) => {
  const [data, setData] = useState<CompanyInvestmentVerdict | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchVerdict = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/ai/company-investment-verdict', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ companyOrTicker: ticker, currentPrice }),
        });
        const json = await res.json();
        if (isMounted) setData(json);
      } catch (e) {
        console.error(e);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchVerdict();
    return () => {
      isMounted = false;
    };
  }, [ticker]);

  if (!data && loading) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-center gap-2 text-xs text-slate-400">
        <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
        <span>Evaluating Investment Scenarios for {ticker}...</span>
      </div>
    );
  }

  if (!data) return null;

  const isBuy = data.verdict === 'STRONG_BUY' || data.verdict === 'BUY';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-white">
            Real-Time AI Investment Verdict ({ticker})
          </h3>
        </div>
        <button
          onClick={onOpenFullView}
          className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-0.5 transition-colors"
        >
          <span>Full Analysis</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Verdict Strip */}
      <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-lg flex items-center justify-between">
        <div>
          <span className="text-[11px] text-slate-400 block font-mono">Investment Call</span>
          <div className="flex items-center gap-2 mt-0.5">
            <span
              className={`font-black text-sm uppercase px-2.5 py-0.5 rounded tracking-wide ${
                isBuy
                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                  : 'bg-amber-950 text-amber-400 border border-amber-500/30'
              }`}
            >
              {data.verdict.replace('_', ' ')}
            </span>
            <span className="text-xs font-mono font-semibold text-slate-300">
              {data.convictionScore}% Conviction
            </span>
          </div>
        </div>

        <div className="text-right font-mono text-xs">
          <span className="text-slate-400 block text-[11px]">12M Target</span>
          <span className="font-bold text-emerald-400 text-sm tabular-nums">
            ${data.targetPrice12M.toFixed(2)} (+{data.potentialReturnPct}%)
          </span>
        </div>
      </div>

      {/* Quick Fundamentals vs Live Scenario comparison */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div className="p-2.5 bg-slate-950/60 rounded border border-slate-800">
          <span className="text-slate-400 block text-[10px] uppercase font-mono">Past Fundamentals</span>
          <div className="font-mono text-slate-200 mt-0.5 text-[11px]">
            {data.pastFundamentals.revenueGrowthYoY} · P/E {data.pastFundamentals.peRatio}
          </div>
          <span className="text-[10px] text-slate-500 block truncate mt-0.5">
            FCF: {data.pastFundamentals.freeCashFlow}
          </span>
        </div>

        <div className="p-2.5 bg-slate-950/60 rounded border border-slate-800">
          <span className="text-slate-400 block text-[10px] uppercase font-mono">Current Live Scenario</span>
          <div className="font-mono text-emerald-400 mt-0.5 text-[11px]">
            {data.currentScenario.newsSentiment.slice(0, 24)}...
          </div>
          <span className="text-[10px] text-slate-500 block truncate mt-0.5">
            Moat: {data.currentScenario.competitiveMoat}
          </span>
        </div>
      </div>

      {/* Executive One-Liner */}
      <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
        {data.executiveThesis}
      </p>
    </div>
  );
};
