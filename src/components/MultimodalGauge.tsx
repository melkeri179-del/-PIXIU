import React, { useState } from 'react';
import { CandleBar, EnsembleWeights } from '../types/market';
import { Sparkles, Sliders, ArrowUpRight, ArrowDownRight, PauseCircle, ChevronRight, CheckCircle2 } from 'lucide-react';

interface MultimodalGaugeProps {
  currentBar: CandleBar;
  weights: EnsembleWeights;
  setWeights: React.Dispatch<React.SetStateAction<EnsembleWeights>>;
  ticker: string;
}

export const MultimodalGauge: React.FC<MultimodalGaugeProps> = ({
  currentBar,
  weights,
  setWeights,
  ticker,
}) => {
  const [showConfig, setShowConfig] = useState(false);
  const [explaining, setExplaining] = useState(false);
  const [aiExplanation, setAiExplanation] = useState<{
    thesis: string;
    keyDrivers: string[];
  } | null>(null);

  const { pFinal, pXgb, pLstm, decision, confidence } = currentBar;

  // Arc Gauge Geometry (180 degree semi-circle)
  const radius = 85;
  const strokeWidth = 14;
  const center = 100;
  // pFinal goes 0 to 1 -> angle goes -180 deg to 0 deg
  const angle = -180 + pFinal * 180;
  const needleLen = 65;
  const rad = (angle * Math.PI) / 180;
  const needleX = center + needleLen * Math.cos(rad);
  const needleY = center + needleLen * Math.sin(rad);

  // Request institutional signal explanation from server-side Gemini
  const handleExplainSignal = async () => {
    try {
      setExplaining(true);
      const res = await fetch('/api/ai/explain-prediction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticker,
          price: currentBar.close,
          pFinal,
          pXgb,
          pLstm,
          decision,
          indicators: currentBar.indicators,
          headline: currentBar.sentiment.headline,
          sentimentScore: currentBar.sentiment.rollingScore,
        }),
      });
      const data = await res.json();
      setAiExplanation(data);
    } catch (e) {
      console.error(e);
    } finally {
      setExplaining(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
      {/* Header & Mode Badges */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-white tracking-tight">
            Late-Fusion Meta-Combiner
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-0.5">
            P_final = {weights.wXgb.toFixed(2)}·P_xgb + {weights.wLstm.toFixed(2)}·P_lstm
          </p>
        </div>

        <button
          onClick={() => setShowConfig(!showConfig)}
          className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Tuning</span>
        </button>
      </div>

      {/* Interactive Weight / Threshold Config Drawer */}
      {showConfig && (
        <div className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-lg space-y-3 text-xs">
          <div className="flex items-center justify-between text-slate-300">
            <span>Stream A (XGBoost) Weight: {(weights.wXgb * 100).toFixed(0)}%</span>
            <span>Stream B (LSTM) Weight: {(weights.wLstm * 100).toFixed(0)}%</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={0.9}
            step={0.05}
            value={weights.wXgb}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              setWeights((prev) => ({
                ...prev,
                wXgb: +val.toFixed(2),
                wLstm: +(1 - val).toFixed(2),
              }));
            }}
            className="w-full accent-indigo-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
          />

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <span className="text-slate-400">UP Threshold: &gt;{(weights.upperThreshold * 100).toFixed(0)}%</span>
              <input
                type="range"
                min={0.51}
                max={0.65}
                step={0.01}
                value={weights.upperThreshold}
                onChange={(e) =>
                  setWeights((prev) => ({ ...prev, upperThreshold: parseFloat(e.target.value) }))
                }
                className="w-full accent-emerald-500 h-1 bg-slate-800 rounded-lg cursor-pointer mt-1"
              />
            </div>
            <div>
              <span className="text-slate-400">DOWN Threshold: &lt;{(weights.lowerThreshold * 100).toFixed(0)}%</span>
              <input
                type="range"
                min={0.35}
                max={0.49}
                step={0.01}
                value={weights.lowerThreshold}
                onChange={(e) =>
                  setWeights((prev) => ({ ...prev, lowerThreshold: parseFloat(e.target.value) }))
                }
                className="w-full accent-rose-500 h-1 bg-slate-800 rounded-lg cursor-pointer mt-1"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
            <span className="text-slate-300">Include FinBERT in Stream A:</span>
            <button
              onClick={() =>
                setWeights((prev) => ({ ...prev, includeSentiment: !prev.includeSentiment }))
              }
              className={`px-2.5 py-1 rounded text-xs font-semibold ${
                weights.includeSentiment
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-400'
              }`}
            >
              {weights.includeSentiment ? 'ENABLED' : 'DISABLED (Ablation)'}
            </button>
          </div>
        </div>
      )}

      {/* Main Gauge Visual & Decision Banner */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-6 py-2">
        {/* Semi-circle Gauge */}
        <div className="relative flex flex-col items-center">
          <svg viewBox="0 0 200 120" className="w-48 h-28 overflow-visible">
            {/* Background Arc: DOWN (0-45%), HOLD (45-55%), UP (55-100%) */}
            {/* Down Arc: -180 deg to -99 deg (0.45) */}
            <path
              d="M 15 100 A 85 85 0 0 1 73 23"
              fill="none"
              stroke="#f43f5e"
              strokeWidth={strokeWidth}
              strokeOpacity="0.45"
            />
            {/* Hold Arc: -99 deg to -81 deg (0.45 to 0.55) */}
            <path
              d="M 73 23 A 85 85 0 0 1 127 23"
              fill="none"
              stroke="#94a3b8"
              strokeWidth={strokeWidth}
              strokeOpacity="0.35"
            />
            {/* Up Arc: -81 deg to 0 deg (0.55 to 1.0) */}
            <path
              d="M 127 23 A 85 85 0 0 1 185 100"
              fill="none"
              stroke="#10b981"
              strokeWidth={strokeWidth}
              strokeOpacity="0.45"
            />

            {/* Threshold tick marks */}
            <line x1="73" y1="23" x2="68" y2="12" stroke="#e2e8f0" strokeWidth="1.5" />
            <line x1="127" y1="23" x2="132" y2="12" stroke="#e2e8f0" strokeWidth="1.5" />

            {/* Center Pivot & Needle */}
            <circle cx={center} cy={center} r="6" fill="#f8fafc" />
            <line
              x1={center}
              y1={center}
              x2={needleX}
              y2={needleY}
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>

          <div className="text-center -mt-4">
            <span className="text-2xl font-bold font-mono tabular-nums text-white">
              {(pFinal * 100).toFixed(1)}%
            </span>
            <span className="block text-[11px] text-slate-400 font-sans">
              Ensemble Probability P(Up)
            </span>
          </div>
        </div>

        {/* Decision Output Card */}
        <div className="flex-1 w-full flex flex-col justify-center">
          <div
            className={`p-4 rounded-xl border flex items-center justify-between ${
              decision === 'UP'
                ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400'
                : decision === 'DOWN'
                ? 'bg-rose-950/40 border-rose-500/30 text-rose-400'
                : 'bg-slate-800/60 border-slate-700/50 text-slate-300'
            }`}
          >
            <div>
              <div className="text-xs uppercase tracking-wider font-semibold opacity-80">
                Directional Decision
              </div>
              <div className="text-2xl font-black tracking-tight mt-0.5 flex items-center gap-1.5">
                {decision === 'UP' && <ArrowUpRight className="w-6 h-6 text-emerald-400" />}
                {decision === 'DOWN' && <ArrowDownRight className="w-6 h-6 text-rose-400" />}
                {decision === 'HOLD' && <PauseCircle className="w-6 h-6 text-slate-400" />}
                <span>{decision === 'HOLD' ? 'HOLD / ABSTAIN' : `${decision} (5-Min)`}</span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-xs text-slate-400 block">Signal Confidence</span>
              <span className="text-lg font-bold font-mono tabular-nums text-white">
                {(confidence * 100).toFixed(0)}%
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-2">
            {decision === 'HOLD'
              ? 'Noise Filter active: Signal is inside the flat consolidation band (45% - 55%). Trading abstained to preserve capital.'
              : decision === 'UP'
              ? `High conviction upward momentum detected: P_final > ${(weights.upperThreshold * 100).toFixed(0)}%. Long bias active.`
              : `Distribution pressure detected: P_final < ${(weights.lowerThreshold * 100).toFixed(0)}%. Short bias active.`}
          </p>
        </div>
      </div>

      {/* Stream A vs Stream B Breakdown */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        {/* Stream A: XGBoost */}
        <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-lg">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-white">Stream A: XGBoost</span>
            <span className="text-slate-400 font-mono">{(weights.wXgb * 100).toFixed(0)}% Weight</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-bold font-mono tabular-nums text-indigo-400">
              P(Up) = {(pXgb * 100).toFixed(1)}%
            </span>
            <span className="text-xs text-slate-400">
              {weights.includeSentiment ? '+ FinBERT' : 'Tech Only'}
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
            <div
              className="bg-indigo-500 h-full transition-all"
              style={{ width: `${Math.min(100, pXgb * 100)}%` }}
            ></div>
          </div>
          <div className="text-[11px] text-slate-400 mt-2 space-y-0.5">
            <div>RSI(14): <span className="font-mono text-white">{currentBar.indicators.rsi.toFixed(1)}</span> · MACD: <span className="font-mono text-white">{currentBar.indicators.macdHist.toFixed(2)}</span></div>
            <div>FinBERT 1-hr: <span className="font-mono text-white">{currentBar.sentiment.rollingScore >= 0 ? '+' : ''}{currentBar.sentiment.rollingScore.toFixed(2)}</span></div>
          </div>
        </div>

        {/* Stream B: LSTM */}
        <div className="p-3.5 bg-slate-950/60 border border-slate-800 rounded-lg">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-semibold text-white">Stream B: 2-Layer LSTM</span>
            <span className="text-slate-400 font-mono">{(weights.wLstm * 100).toFixed(0)}% Weight</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-lg font-bold font-mono tabular-nums text-purple-400">
              P(Up) = {(pLstm * 100).toFixed(1)}%
            </span>
            <span className="text-xs text-slate-400">30-Candle Window</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
            <div
              className="bg-purple-500 h-full transition-all"
              style={{ width: `${Math.min(100, pLstm * 100)}%` }}
            ></div>
          </div>
          <div className="text-[11px] text-slate-400 mt-2 space-y-0.5">
            <div>Sequence: <span className="font-mono text-white">30 × 3 [Returns, Range, Vol]</span></div>
            <div>Temporal Drift: <span className="font-mono text-white">{pLstm > 0.5 ? 'Positive Drift' : 'Negative Drift'}</span></div>
          </div>
        </div>
      </div>

      {/* AI Signal Explainer Callout */}
      <div className="border-t border-slate-800/80 pt-3">
        {!aiExplanation ? (
          <button
            onClick={handleExplainSignal}
            disabled={explaining}
            className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-xs font-medium text-indigo-300 rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{explaining ? 'Synthesizing Signal Thesis...' : 'Explain Current Signal Thesis (AI)'}</span>
          </button>
        ) : (
          <div className="p-3 bg-slate-950/80 border border-indigo-500/30 rounded-lg space-y-2 text-xs">
            <div className="flex items-center justify-between text-indigo-300 font-semibold">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                Institutional Signal Thesis
              </span>
              <button
                onClick={() => setAiExplanation(null)}
                className="text-slate-400 hover:text-slate-200 text-[11px]"
              >
                Close
              </button>
            </div>
            <p className="text-slate-300 leading-relaxed">{aiExplanation.thesis}</p>
            {aiExplanation.keyDrivers && aiExplanation.keyDrivers.length > 0 && (
              <div className="space-y-1 pt-1 border-t border-slate-800">
                {aiExplanation.keyDrivers.map((d, i) => (
                  <div key={i} className="flex items-start gap-1.5 text-slate-400">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400 mt-0.5 shrink-0" />
                    <span>{d}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
