import React, { useState, useMemo } from 'react';
import { CandleBar, EnsembleWeights } from '../types/market';
import { TrendingUp, TrendingDown, Minus, Info } from 'lucide-react';

interface CandlestickChartProps {
  bars: CandleBar[];
  currentBarIndex: number;
  onSelectBar: (index: number) => void;
  weights: EnsembleWeights;
  showIndicators: {
    ema: boolean;
    bollinger: boolean;
    volume: boolean;
    signals: boolean;
  };
}

export const CandlestickChart: React.FC<CandlestickChartProps> = ({
  bars,
  currentBarIndex,
  onSelectBar,
  weights,
  showIndicators,
}) => {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  // Active view up to currentBarIndex (or all if user wants)
  const visibleBars = useMemo(() => {
    return bars.slice(0, Math.max(1, currentBarIndex + 1));
  }, [bars, currentBarIndex]);

  // Dimensions
  const svgWidth = 1000;
  const svgHeight = 420;
  const priceHeight = showIndicators.volume ? 320 : 390;
  const volumeHeight = 70;
  const padding = { top: 20, right: 65, bottom: 25, left: 15 };

  const plotWidth = svgWidth - padding.left - padding.right;
  const plotHeight = priceHeight - padding.top - padding.bottom;

  // Compute price bounds
  const { minPrice, maxPrice, maxVol } = useMemo(() => {
    if (visibleBars.length === 0) return { minPrice: 100, maxPrice: 110, maxVol: 1000000 };
    let min = Infinity;
    let max = -Infinity;
    let volMax = 0;

    visibleBars.forEach((b) => {
      if (b.low < min) min = b.low;
      if (b.high > max) max = b.high;
      if (showIndicators.bollinger) {
        if (b.indicators.bollingerLower < min) min = b.indicators.bollingerLower;
        if (b.indicators.bollingerUpper > max) max = b.indicators.bollingerUpper;
      }
      if (b.volume > volMax) volMax = b.volume;
    });

    // Add 1.5% breathing room
    const range = max - min || 1;
    return {
      minPrice: min - range * 0.02,
      maxPrice: max + range * 0.02,
      maxVol: volMax || 1,
    };
  }, [visibleBars, showIndicators.bollinger]);

  // Coordinate scales
  const xScale = (idx: number) => {
    const totalSlots = Math.max(78, visibleBars.length);
    return padding.left + (idx / totalSlots) * plotWidth;
  };

  const yScale = (price: number) => {
    return (
      padding.top +
      plotHeight -
      ((price - minPrice) / (maxPrice - minPrice || 1)) * plotHeight
    );
  };

  const yVolScale = (vol: number) => {
    const top = priceHeight + 10;
    return top + volumeHeight - (vol / (maxVol || 1)) * volumeHeight;
  };

  const candleSlotWidth = plotWidth / Math.max(78, visibleBars.length);
  const candleBodyWidth = Math.max(3, Math.min(10, candleSlotWidth * 0.72));

  // Compute EMA and Bollinger Paths
  const ema9Path = useMemo(() => {
    return visibleBars
      .map((b, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i).toFixed(1)} ${yScale(b.indicators.ema9).toFixed(1)}`)
      .join(' ');
  }, [visibleBars, minPrice, maxPrice]);

  const ema21Path = useMemo(() => {
    return visibleBars
      .map((b, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i).toFixed(1)} ${yScale(b.indicators.ema21).toFixed(1)}`)
      .join(' ');
  }, [visibleBars, minPrice, maxPrice]);

  const bollingerUpperPath = useMemo(() => {
    return visibleBars
      .map((b, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i).toFixed(1)} ${yScale(b.indicators.bollingerUpper).toFixed(1)}`)
      .join(' ');
  }, [visibleBars, minPrice, maxPrice]);

  const bollingerLowerPath = useMemo(() => {
    return visibleBars
      .map((b, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i).toFixed(1)} ${yScale(b.indicators.bollingerLower).toFixed(1)}`)
      .join(' ');
  }, [visibleBars, minPrice, maxPrice]);

  // Selected bar for details
  const activeBar = hoverIndex !== null && visibleBars[hoverIndex]
    ? visibleBars[hoverIndex]
    : visibleBars[visibleBars.length - 1];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
      {/* Chart Top Metrics Strip */}
      <div className="px-4 py-2.5 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
        <div className="flex items-center gap-4 text-slate-300">
          <span className="font-sans font-semibold text-white">
            Time: <span className="font-mono text-indigo-400">{activeBar?.time || '09:30'} EST</span>
          </span>
          <span>
            O: <span className="tabular-nums font-semibold">${activeBar?.open?.toFixed(2)}</span>
          </span>
          <span>
            H: <span className="tabular-nums font-semibold">${activeBar?.high?.toFixed(2)}</span>
          </span>
          <span>
            L: <span className="tabular-nums font-semibold">${activeBar?.low?.toFixed(2)}</span>
          </span>
          <span>
            C:{' '}
            <span
              className={`tabular-nums font-semibold ${
                activeBar?.close >= activeBar?.open ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              ${activeBar?.close?.toFixed(2)}
            </span>
          </span>
          <span>
            Vol: <span className="tabular-nums text-slate-400">{activeBar?.volume?.toLocaleString()}</span>
          </span>
        </div>

        {/* Indicator legend / values */}
        <div className="flex items-center gap-3 text-slate-400">
          {showIndicators.ema && (
            <>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-blue-400 inline-block"></span> EMA9: ${activeBar?.indicators?.ema9?.toFixed(2)}
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-0.5 bg-amber-400 inline-block"></span> EMA21: ${activeBar?.indicators?.ema21?.toFixed(2)}
              </span>
            </>
          )}
          <span>RSI: <span className="text-white font-semibold">{activeBar?.indicators?.rsi?.toFixed(1)}</span></span>
          <span>
            Signal:{' '}
            <span
              className={`font-sans font-bold px-1.5 py-0.5 rounded text-xs ${
                activeBar?.decision === 'UP'
                  ? 'text-emerald-400 bg-emerald-950/60'
                  : activeBar?.decision === 'DOWN'
                  ? 'text-rose-400 bg-rose-950/60'
                  : 'text-slate-400 bg-slate-800'
              }`}
            >
              {activeBar?.decision}
            </span>
          </span>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="relative w-full overflow-x-auto bg-slate-950">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full h-auto min-w-[700px] select-none block"
          onMouseLeave={() => setHoverIndex(null)}
        >
          <defs>
            {/* Bollinger Band Cloud gradient */}
            <linearGradient id="bbGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#818cf8" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Grid lines and Price Labels */}
          {[0, 0.25, 0.5, 0.75, 1.0].map((frac, idx) => {
            const p = minPrice + (maxPrice - minPrice) * (1 - frac);
            const y = padding.top + plotHeight * frac;
            return (
              <g key={idx}>
                <line
                  x1={padding.left}
                  y1={y}
                  x2={svgWidth - padding.right}
                  y2={y}
                  stroke="rgba(51, 65, 85, 0.3)"
                  strokeDasharray="3 3"
                />
                <text
                  x={svgWidth - padding.right + 6}
                  y={y + 4}
                  fill="#94a3b8"
                  fontSize="10"
                  fontFamily="monospace"
                  className="tabular-nums"
                >
                  ${p.toFixed(2)}
                </text>
              </g>
            );
          })}

          {/* Bollinger Band Cloud & Lines */}
          {showIndicators.bollinger && (
            <g>
              <path
                d={bollingerUpperPath}
                fill="none"
                stroke="rgba(129, 140, 248, 0.4)"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              <path
                d={bollingerLowerPath}
                fill="none"
                stroke="rgba(129, 140, 248, 0.4)"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
            </g>
          )}

          {/* Moving Averages */}
          {showIndicators.ema && (
            <g>
              <path d={ema9Path} fill="none" stroke="#60a5fa" strokeWidth="1.5" />
              <path d={ema21Path} fill="none" stroke="#fbbf24" strokeWidth="1.5" />
            </g>
          )}

          {/* Candlesticks */}
          {visibleBars.map((bar, i) => {
            const x = xScale(i);
            const isGreen = bar.close >= bar.open;
            const openY = yScale(bar.open);
            const closeY = yScale(bar.close);
            const highY = yScale(bar.high);
            const lowY = yScale(bar.low);

            const bodyTop = Math.min(openY, closeY);
            const bodyHeight = Math.max(1.5, Math.abs(closeY - openY));
            const color = isGreen ? '#10b981' : '#f43f5e';

            // Signal trigger marker
            const hasSignal = showIndicators.signals && bar.decision !== 'HOLD';

            return (
              <g
                key={bar.index}
                className="cursor-pointer"
                onMouseEnter={() => setHoverIndex(i)}
                onClick={() => onSelectBar(i)}
              >
                {/* Wick */}
                <line
                  x1={x}
                  y1={highY}
                  x2={x}
                  y2={lowY}
                  stroke={color}
                  strokeWidth="1.2"
                />

                {/* Candle Body */}
                <rect
                  x={x - candleBodyWidth / 2}
                  y={bodyTop}
                  width={candleBodyWidth}
                  height={bodyHeight}
                  fill={isGreen ? '#10b981' : '#f43f5e'}
                  rx="1"
                />

                {/* Multimodal Signal Marker */}
                {hasSignal && (
                  <g>
                    {bar.decision === 'UP' ? (
                      <g transform={`translate(${x}, ${lowY + 12})`}>
                        <polygon
                          points="-4,4 0,-4 4,4"
                          fill="#10b981"
                        />
                        <circle cx="0" cy="8" r="2" fill="#34d399" />
                      </g>
                    ) : (
                      <g transform={`translate(${x}, ${highY - 12})`}>
                        <polygon
                          points="-4,-4 0,4 4,-4"
                          fill="#f43f5e"
                        />
                        <circle cx="0" cy="-8" r="2" fill="#fb7185" />
                      </g>
                    )}
                  </g>
                )}

                {/* News Headline Marker */}
                {bar.sentiment.headline && (
                  <circle
                    cx={x}
                    cy={highY - 20}
                    r="3.5"
                    fill={bar.sentiment.score > 0 ? '#38bdf8' : '#e879f9'}
                    stroke="#0f172a"
                    strokeWidth="1"
                  />
                )}

                {/* Volume bar */}
                {showIndicators.volume && (
                  <rect
                    x={x - candleBodyWidth / 2}
                    y={yVolScale(bar.volume)}
                    width={candleBodyWidth}
                    height={svgHeight - padding.bottom - yVolScale(bar.volume)}
                    fill={isGreen ? 'rgba(16, 185, 129, 0.35)' : 'rgba(244, 63, 94, 0.35)'}
                  />
                )}
              </g>
            );
          })}

          {/* Current Replay Head Marker */}
          {visibleBars.length > 0 && (
            <line
              x1={xScale(visibleBars.length - 1)}
              y1={padding.top}
              x2={xScale(visibleBars.length - 1)}
              y2={svgHeight - padding.bottom}
              stroke="#6366f1"
              strokeWidth="1.5"
              strokeDasharray="4 2"
            />
          )}

          {/* Hover Crosshair */}
          {hoverIndex !== null && visibleBars[hoverIndex] && (
            <g>
              <line
                x1={xScale(hoverIndex)}
                y1={padding.top}
                x2={xScale(hoverIndex)}
                y2={svgHeight - padding.bottom}
                stroke="rgba(255, 255, 255, 0.6)"
                strokeDasharray="2 2"
              />
              <line
                x1={padding.left}
                y1={yScale(visibleBars[hoverIndex].close)}
                x2={svgWidth - padding.right}
                y2={yScale(visibleBars[hoverIndex].close)}
                stroke="rgba(255, 255, 255, 0.6)"
                strokeDasharray="2 2"
              />
            </g>
          )}

          {/* Time axis ticks */}
          {[0, 15, 30, 45, 60, 75].map((idx) => {
            if (idx >= bars.length) return null;
            return (
              <text
                key={idx}
                x={xScale(idx)}
                y={svgHeight - 8}
                textAnchor="middle"
                fill="#64748b"
                fontSize="10"
                fontFamily="monospace"
              >
                {bars[idx].time}
              </text>
            );
          })}
        </svg>
      </div>

      {/* Interactive Candle Scrubber Slider */}
      <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-4">
        <span className="text-xs text-slate-400 font-mono whitespace-nowrap">
          Bar {currentBarIndex + 1} / {bars.length} ({bars[currentBarIndex]?.time || '09:30'})
        </span>
        <input
          type="range"
          min={0}
          max={bars.length - 1}
          value={currentBarIndex}
          onChange={(e) => onSelectBar(parseInt(e.target.value, 10))}
          className="flex-1 accent-indigo-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
        />
        <div className="flex items-center gap-2 text-xs text-slate-400 font-sans">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span> UP Signal
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-500"></span> DOWN Signal
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-sky-400"></span> Breaking News
          </span>
        </div>
      </div>
    </div>
  );
};
