import React, { useState } from 'react';
import { FinbertSentiment } from '../types/market';
import { Newspaper, Send, Sparkles, TrendingUp, TrendingDown, Clock, ArrowRight } from 'lucide-react';

interface FinbertNewsStreamProps {
  sentiment: FinbertSentiment;
  ticker: string;
  onCustomSentimentApply?: (score: number, headline: string) => void;
}

export const FinbertNewsStream: React.FC<FinbertNewsStreamProps> = ({
  sentiment,
  ticker,
  onCustomSentimentApply,
}) => {
  const [customHeadline, setCustomHeadline] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [customResult, setCustomResult] = useState<{
    score: number;
    pos_prob: number;
    neg_prob: number;
    neutral_prob: number;
    classification: string;
    impact_summary: string;
  } | null>(null);

  const sampleHeadlines = [
    `${ticker} signs multi-billion dollar enterprise cloud capacity expansion deal`,
    `Regulatory commission issues formal request regarding ${ticker} market practices`,
    `${ticker} Q4 gross margins beat Wall Street consensus by 240 basis points`,
  ];

  const handleAnalyzeCustom = async (textToAnalyze?: string) => {
    const text = textToAnalyze || customHeadline;
    if (!text.trim()) return;

    try {
      setAnalyzing(true);
      const res = await fetch('/api/ai/analyze-headline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ headline: text, ticker }),
      });
      const data = await res.json();
      setCustomResult(data);
      if (onCustomSentimentApply && typeof data.score === 'number') {
        onCustomSentimentApply(data.score, text);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Newspaper className="w-4 h-4 text-sky-400" />
          <h3 className="text-sm font-semibold text-white">
            FinBERT Live News Sentiment (ProsusAI/finbert)
          </h3>
        </div>
        <span className="text-xs text-slate-400 font-mono">Finnhub API Stream</span>
      </div>

      {/* Active Headline Card */}
      <div className="p-3.5 bg-slate-950/70 border border-slate-800 rounded-lg">
        <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-500" />
            <span>Latest Wire Tape</span>
          </span>
          <span className="text-sky-400 font-mono">{sentiment.source || 'Finnhub Tape'}</span>
        </div>

        <p className="text-xs font-medium text-slate-200 leading-snug">
          {sentiment.headline || `No high-impact breaking headline in this 5-min candle for ${ticker}. Forward-fill exponential decay active.`}
        </p>

        {/* Sentiment Score Bar */}
        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
          <div className="p-2 bg-slate-900 rounded border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Positive Prob</span>
            <span className="font-mono tabular-nums font-semibold text-emerald-400">
              {(sentiment.posProb * 100).toFixed(1)}%
            </span>
          </div>
          <div className="p-2 bg-slate-900 rounded border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Neutral Prob</span>
            <span className="font-mono tabular-nums font-semibold text-slate-400">
              {(sentiment.neutralProb * 100).toFixed(1)}%
            </span>
          </div>
          <div className="p-2 bg-slate-900 rounded border border-slate-800">
            <span className="text-slate-400 block text-[10px]">Negative Prob</span>
            <span className="font-mono tabular-nums font-semibold text-rose-400">
              {(sentiment.negProb * 100).toFixed(1)}%
            </span>
          </div>
        </div>

        {/* Rolling 1-hr Sentiment & Decay Indicator */}
        <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-xs">
          <span className="text-slate-400">
            Rolling 1-Hr Sentiment (S_t):
          </span>
          <div className="flex items-center gap-2">
            <span
              className={`font-mono tabular-nums font-bold ${
                sentiment.rollingScore > 0.1
                  ? 'text-emerald-400'
                  : sentiment.rollingScore < -0.1
                  ? 'text-rose-400'
                  : 'text-slate-300'
              }`}
            >
              {sentiment.rollingScore >= 0 ? '+' : ''}
              {sentiment.rollingScore.toFixed(3)}
            </span>
            <span className="text-[10px] text-slate-500 font-mono">(Half-life: 45 min)</span>
          </div>
        </div>
      </div>

      {/* Interactive Custom Breaking News Simulator */}
      <div className="pt-2 border-t border-slate-800/80">
        <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          <span>Test Custom Breaking News Headline</span>
        </label>

        <div className="flex gap-2">
          <input
            type="text"
            value={customHeadline}
            onChange={(e) => setCustomHeadline(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAnalyzeCustom()}
            placeholder={`Enter headline for ${ticker}...`}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            onClick={() => handleAnalyzeCustom()}
            disabled={analyzing || !customHeadline.trim()}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-medium flex items-center gap-1 transition-colors shrink-0"
          >
            <Send className="w-3 h-3" />
            <span>{analyzing ? 'Scoring...' : 'Score'}</span>
          </button>
        </div>

        {/* Presets */}
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="text-[10px] text-slate-500 py-0.5">Quick Presets:</span>
          {sampleHeadlines.map((sh, idx) => (
            <button
              key={idx}
              onClick={() => {
                setCustomHeadline(sh);
                handleAnalyzeCustom(sh);
              }}
              className="text-[11px] text-slate-400 hover:text-indigo-300 bg-slate-950 border border-slate-800 rounded px-2 py-0.5 truncate max-w-xs transition-colors"
            >
              {sh}
            </button>
          ))}
        </div>

        {/* Custom scoring result */}
        {customResult && (
          <div className="mt-3 p-3 bg-slate-950/80 border border-indigo-500/30 rounded-lg text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">FinBERT Classification</span>
              <span
                className={`font-bold font-mono px-2 py-0.5 rounded text-[11px] ${
                  customResult.score > 0.15
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                    : customResult.score < -0.15
                    ? 'bg-rose-950 text-rose-400 border border-rose-500/30'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                {customResult.classification} (Score: {customResult.score >= 0 ? '+' : ''}{customResult.score.toFixed(2)})
              </span>
            </div>
            <p className="text-slate-300 text-[11px]">{customResult.impact_summary}</p>
          </div>
        )}
      </div>
    </div>
  );
};
