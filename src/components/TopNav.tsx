import React from 'react';
import { Play, Pause, RotateCcw, Download, Sparkles, Layers, Sliders, BookOpen, GraduationCap, Code } from 'lucide-react';
import { TickerSymbol } from '../types/market';

interface TopNavProps {
  activeTab: 'live' | 'investor' | 'ablation' | 'blueprint' | 'code' | 'viva';
  setActiveTab: (tab: 'live' | 'investor' | 'ablation' | 'blueprint' | 'code' | 'viva') => void;
  selectedTicker: TickerSymbol;
  setSelectedTicker: (ticker: TickerSymbol) => void;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  onReset: () => void;
  speed: number;
  setSpeed: (speed: number) => void;
}

export const TopNav: React.FC<TopNavProps> = ({
  activeTab,
  setActiveTab,
  selectedTicker,
  setSelectedTicker,
  isPlaying,
  setIsPlaying,
  onReset,
  speed,
  setSpeed,
}) => {
  return (
    <header className="border-b border-slate-800 bg-slate-950/90 backdrop-blur sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single Brand Wordmark (No pills, no subtitles) */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white text-base shadow-sm">
            α
          </div>
          <span className="text-lg font-bold tracking-tight text-white whitespace-nowrap">
            AlphaFuse ML
          </span>
        </div>

        {/* Zone 2: Concise Single-Line Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400 shrink-0">
          <button
            onClick={() => setActiveTab('live')}
            className={`transition-colors whitespace-nowrap pb-1 ${
              activeTab === 'live'
                ? 'text-white border-b-2 border-indigo-500 font-semibold'
                : 'hover:text-slate-200'
            }`}
          >
            Terminal & Replay
          </button>
          <button
            onClick={() => setActiveTab('investor')}
            className={`transition-colors whitespace-nowrap pb-1 ${
              activeTab === 'investor'
                ? 'text-white border-b-2 border-indigo-500 font-semibold'
                : 'hover:text-slate-200'
            }`}
          >
            AI Investment Predictor
          </button>
          <button
            onClick={() => setActiveTab('ablation')}
            className={`transition-colors whitespace-nowrap pb-1 ${
              activeTab === 'ablation'
                ? 'text-white border-b-2 border-indigo-500 font-semibold'
                : 'hover:text-slate-200'
            }`}
          >
            Ablation Study
          </button>
          <button
            onClick={() => setActiveTab('blueprint')}
            className={`transition-colors whitespace-nowrap pb-1 ${
              activeTab === 'blueprint'
                ? 'text-white border-b-2 border-indigo-500 font-semibold'
                : 'hover:text-slate-200'
            }`}
          >
            4-Week Blueprint
          </button>
          <button
            onClick={() => setActiveTab('code')}
            className={`transition-colors whitespace-nowrap pb-1 ${
              activeTab === 'code'
                ? 'text-white border-b-2 border-indigo-500 font-semibold'
                : 'hover:text-slate-200'
            }`}
          >
            Python Codebase
          </button>
          <button
            onClick={() => setActiveTab('viva')}
            className={`transition-colors whitespace-nowrap pb-1 ${
              activeTab === 'viva'
                ? 'text-white border-b-2 border-indigo-500 font-semibold'
                : 'hover:text-slate-200'
            }`}
          >
            Viva Defense Coach
          </button>
        </nav>

        {/* Zone 3: Primary Action / Ticker & Replay Quick Controls */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Ticker Selector */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
            {(['NVDA', 'AAPL', 'MSFT', 'TSLA'] as TickerSymbol[]).map((t) => (
              <button
                key={t}
                onClick={() => setSelectedTicker(t)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                  selectedTicker === t
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Quick Play/Pause Replay */}
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0 ${
              isPlaying
                ? 'bg-amber-600 hover:bg-amber-500'
                : 'bg-emerald-600 hover:bg-emerald-500'
            }`}
            title={isPlaying ? 'Pause Replay' : 'Start Replay'}
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Replay'}</span>
          </button>

          {/* Reset button */}
          <button
            onClick={onReset}
            className="p-1.5 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors shrink-0"
            title="Reset to market open"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
