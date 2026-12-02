import React, { useState } from 'react';
import { Calendar, CheckCircle, Clock, ExternalLink, Zap, Terminal, Shield, Award } from 'lucide-react';

export const BlueprintRoadmapView: React.FC = () => {
  const [completedTasks, setCompletedTasks] = useState<Record<string, boolean>>({
    'w1-1': true,
    'w1-2': true,
    'w1-3': true,
    'w2-1': true,
    'w2-2': true,
    'w3-1': true,
    'w3-2': true,
    'w4-1': true,
  });

  const toggleTask = (id: string) => {
    setCompletedTasks((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const freeApis = [
    {
      component: 'Historical & Near-Live Bars',
      tool: 'yfinance + Alpaca Markets (Free Paper API)',
      reason:
        'yfinance provides 60 days of 5-min historical bars for training; Alpaca provides free real-time IEX WebSocket/REST bars during US trading hours.',
      cost: '$0 (Free Tier)',
    },
    {
      component: 'Live US Financial News',
      tool: 'Finnhub Free API',
      reason:
        'Finnhub offers 60 requests/minute on their generous free tier for company-specific US news headlines (AAPL, NVDA, TSLA, MSFT).',
      cost: '$0 (Free Tier)',
    },
    {
      component: 'NLP Sentiment Transformer',
      tool: 'ProsusAI/finbert (Hugging Face)',
      reason:
        'Pre-trained on financial text; runs fast on CPU or free Google Colab T4 GPU without fine-tuning.',
      cost: '$0 (Open Source)',
    },
    {
      component: 'Tabular & Sequence ML',
      tool: 'xgboost + pytorch + pandas-ta',
      reason:
        'XGBoost handles tabular indicators + FinBERT scores; PyTorch handles 2-layer LSTM on 30-candle sliding windows.',
      cost: '$0 (Open Source)',
    },
    {
      component: 'Storage & Live Dashboard',
      tool: 'SQLite + Streamlit + Plotly',
      reason:
        'SQLite logs live predictions locally to compute rolling accuracy; Streamlit delivers an interactive web dashboard in pure Python.',
      cost: '$0 (Open Source)',
    },
  ];

  const weeks = [
    {
      weekNum: 1,
      title: 'Data Pipeline & Feature Engineering',
      days: 'Days 1–7',
      focus: 'Set up Alpaca & Finnhub free keys, download 60 days of 5-min data via yfinance, build pandas-ta features.py, and map FinBERT sentiment with exponential decay.',
      deliverables: ['features.py', 'FinBERT sentiment mapper', 'data_5min_features.parquet'],
      tasks: [
        { id: 'w1-1', title: 'Register free API keys for Alpaca Paper Trading and Finnhub Developer portal' },
        { id: 'w1-2', title: 'Download 60 days of 5-min OHLCV bars for NVDA, AAPL, MSFT, TSLA using yfinance' },
        { id: 'w1-3', title: 'Build 15 technical indicators in features.py (RSI, MACD, %B, ATR, EMA ratio, VWAP, Volume Delta)' },
        { id: 'w1-4', title: 'Implement FinBERT headline scoring and forward-fill exponential decay (half-life 45 mins)' },
        { id: 'w1-5', title: 'Construct binary target column: 1 if Close(t+1) > Close(t), else 0' },
      ],
    },
    {
      weekNum: 2,
      title: 'Model Training & Walk-Forward Validation',
      days: 'Days 8–14',
      focus: 'Train XGBoost with TimeSeriesSplit (5 folds). Build PyTorch 2-layer LSTM on 30-step rolling sequences. Log Precision, Recall, and ROC-AUC.',
      deliverables: ['train_xgb.py', 'lstm_model.py', 'xgb_model.json', 'lstm_model.pt', 'scaler.pkl'],
      tasks: [
        { id: 'w2-1', title: 'Implement 5-fold TimeSeriesSplit walk-forward validation (strictly no future data leakage)' },
        { id: 'w2-2', title: 'Train XGBoost classifier on tabular indicators + FinBERT scores; log feature importances' },
        { id: 'w2-3', title: 'Construct PyTorch CandleSequenceDataset with (batch, 30, 3) sliding window tensors' },
        { id: 'w2-4', title: 'Train 2-Layer LSTM with dropout=0.25 and Adam optimizer on normalized log returns' },
        { id: 'w2-5', title: 'Export trained model artifacts: xgb_model.json, lstm_model.pt, scaler.pkl' },
      ],
    },
    {
      weekNum: 3,
      title: 'Live Inference Worker & Market Replay Mode',
      days: 'Days 15–21',
      focus: 'Build live_worker.py polling daemon. Implement Market Replay mode to solve the Indian timezone constraint (US market opens 7:00 PM IST / closed weekends).',
      deliverables: ['live_worker.py', 'predictions.db SQLite schema', 'Market Replay Engine'],
      tasks: [
        { id: 'w3-1', title: 'Build live_worker.py daemon polling Alpaca 5-min candles and Finnhub headlines' },
        { id: 'w3-2', title: 'Implement Meta-Combiner Late Fusion: P_final = 0.6·P_xgb + 0.4·P_lstm with >0.55/<0.45 gates' },
        { id: 'w3-3', title: 'Create SQLite predictions.db table to log live predictions and actual realized outcomes' },
        { id: 'w3-4', title: 'Build Market Replay Mode: 5-second candle playback ensuring live viva demo works anytime' },
      ],
    },
    {
      weekNum: 4,
      title: 'Streamlit Dashboard, Evaluation Prep & Polish',
      days: 'Days 22–28',
      focus: 'Build Streamlit app.py with Plotly candlestick chart, FinBERT gauge, rolling scorecard, ablation table, and simulated paper-trading equity curve.',
      deliverables: ['app.py', 'README.md with architecture diagram', 'Viva Defense slides'],
      tasks: [
        { id: 'w4-1', title: 'Build Plotly Candlestick chart with UP (green) and DOWN (red) signal annotations' },
        { id: 'w4-2', title: 'Render arc gauge showing current ensemble probability + breakdown (XGB vs LSTM vs FinBERT)' },
        { id: 'w4-3', title: 'Build live rolling scorecard comparing predicted vs actual next-candle directions' },
        { id: 'w4-4', title: 'Write README.md with ASCII late-fusion diagram, ablation study, and setup instructions' },
        { id: 'w4-5', title: 'Rehearse Viva / evaluation defense questions on confidence filtering and lookahead bias' },
      ],
    },
  ];

  const totalTasks = weeks.reduce((acc, w) => acc + w.tasks.length, 0);
  const doneTasks = Object.values(completedTasks).filter(Boolean).length;
  const progressPct = Math.round((doneTasks / totalTasks) * 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            4-Week Engineering Blueprint
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-3xl">
            Tailored student execution plan for building the US Stock Multimodal Live Direction Predictor
            at $0 cost using free-tier APIs and open-source models.
          </p>
        </div>

        {/* Overall Progress */}
        <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl flex items-center gap-4 shrink-0">
          <div>
            <span className="text-xs text-slate-400 block">Milestones Completed</span>
            <span className="text-lg font-bold font-mono tabular-nums text-indigo-400">
              {doneTasks} / {totalTasks} ({progressPct}%)
            </span>
          </div>
          <div className="w-12 h-12 rounded-full border-2 border-indigo-500/40 flex items-center justify-center font-mono font-bold text-xs text-white">
            {progressPct}%
          </div>
        </div>
      </div>

      {/* Free US Market APIs & Tools Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-semibold text-white">
              Tech Stack & Zero-Cost US Market APIs
            </h2>
          </div>
          <span className="text-xs text-emerald-400 font-mono font-semibold">Total Budget: $0.00</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/60 font-mono">
                <th className="py-3 px-6 font-semibold">Component</th>
                <th className="py-3 px-4 font-semibold">Recommended Tool / API</th>
                <th className="py-3 px-6 font-semibold">Why It Fits Your Student Setup</th>
                <th className="py-3 px-4 font-semibold text-right">Cost Tier</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-sans">
              {freeApis.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 text-slate-300">
                  <td className="py-3.5 px-6 font-medium text-white">{row.component}</td>
                  <td className="py-3.5 px-4 font-mono text-indigo-300 font-semibold">{row.tool}</td>
                  <td className="py-3.5 px-6 text-slate-400 max-w-md">{row.reason}</td>
                  <td className="py-3.5 px-4 text-right font-mono text-emerald-400 font-semibold">
                    {row.cost}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Timezone Note Callout */}
      <div className="p-4 bg-slate-900 border border-indigo-500/30 rounded-xl flex items-start gap-3">
        <Clock className="w-5 h-5 text-indigo-400 mt-0.5 shrink-0" />
        <div className="text-xs text-slate-300 space-y-1">
          <div className="font-semibold text-white">
            Crucial Timezone Strategy for Indian Evaluators (IST vs. EST):
          </div>
          <p className="text-slate-400 leading-relaxed">
            US Regular Trading Hours (9:30 AM – 4:00 PM EST) correspond to{' '}
            <strong className="text-white">7:00 PM – 1:30 AM IST</strong>. Because college viva evaluations,
            mentor reviews, and hackathons occur during daytime IST hours (or weekends), the{' '}
            <strong className="text-indigo-300">Market Replay Mode</strong> replays the previous trading day
            candle-by-candle at 5-second intervals. This guarantees your live demo always functions flawlessly
            during college hours!
          </p>
        </div>
      </div>

      {/* Week-by-Week Accordion Cards */}
      <div className="space-y-6">
        {weeks.map((w) => (
          <div key={w.weekNum} className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4 mb-4">
              <div>
                <div className="text-xs font-mono font-semibold text-indigo-400 uppercase tracking-wider">
                  Week {w.weekNum} · {w.days}
                </div>
                <h3 className="text-lg font-bold text-white mt-0.5">{w.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                {w.deliverables.map((del, di) => (
                  <span
                    key={di}
                    className="text-xs font-mono bg-slate-950 border border-slate-800 px-2 py-0.5 rounded text-slate-300"
                  >
                    {del}
                  </span>
                ))}
              </div>
            </div>

            <p className="text-xs text-slate-400 mb-4">{w.focus}</p>

            <div className="space-y-2">
              {w.tasks.map((task) => {
                const isDone = !!completedTasks[task.id];
                return (
                  <div
                    key={task.id}
                    onClick={() => toggleTask(task.id)}
                    className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-slate-800/60 cursor-pointer transition-colors text-xs"
                  >
                    <div
                      className={`w-4 h-4 rounded flex items-center justify-center border transition-colors shrink-0 ${
                        isDone
                          ? 'bg-indigo-600 border-indigo-500 text-white'
                          : 'border-slate-700 bg-slate-950'
                      }`}
                    >
                      {isDone && <CheckCircle className="w-3.5 h-3.5" />}
                    </div>
                    <span
                      className={`flex-1 ${
                        isDone ? 'text-slate-400 line-through' : 'text-slate-200'
                      }`}
                    >
                      {task.title}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
