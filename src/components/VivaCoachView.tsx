import React, { useState } from 'react';
import { GraduationCap, Award, CheckCircle2, AlertTriangle, Send, Sparkles, BookOpen, ChevronRight } from 'lucide-react';

interface QuestionDef {
  id: string;
  topic: string;
  question: string;
  importance: 'CRITICAL' | 'HIGH' | 'CORE';
  quickHint: string;
  idealAnswer: string;
  rubric: string[];
}

const VIVA_QUESTIONS: QuestionDef[] = [
  {
    id: 'q1',
    topic: 'Multimodal Fusion Architecture',
    question: 'Why did you choose a Late-Fusion Ensemble rather than training a single monolithic End-to-End Deep Neural Network on all features?',
    importance: 'CRITICAL',
    quickHint: 'Mention inductive bias, tabular gradient tree efficiency vs sequential recurrence, and small sample intraday overfitting.',
    idealAnswer:
      'Financial market data is heterogeneous and possesses an exceptionally low signal-to-noise ratio. Tabular technical indicators (RSI, MACD, %B) exhibit complex orthogonal non-linear decision boundaries that Gradient Boosted Trees (XGBoost) learn with far higher sample efficiency than MLPs. Conversely, sequential temporal drift is naturally represented via recurrent hidden states (LSTM), and unstructured headlines require deep semantic representation (FinBERT). In a single monolithic network, backpropagation gradients from high-variance sequence features corrupt the tabular feature splits, inducing severe overfitting. Late fusion cleanly decouples feature extraction per modality, allowing each model to operate within its optimal inductive bias before being combined by a calibrated linear meta-combiner (0.6·XGB + 0.4·LSTM).',
    rubric: [
      'Inductive bias mismatch between trees and recurrent neural nets',
      'Overfitting hazard of monolithic networks on low SNR intraday financial data',
      'Decoupled modality training and modular interpretability',
    ],
  },
  {
    id: 'q2',
    topic: 'Signal Quality & Noise Filtering',
    question: 'In your trading strategy, what is the mathematical and quantitative justification for adding the >0.55 / <0.45 confidence threshold (Abstain Gate)?',
    importance: 'CRITICAL',
    quickHint: 'Intraday 5-min bars are dominated by bid-ask bounce and random drift (~35% flat noise). Abstaining boosts real precision and Sharpe ratio.',
    idealAnswer:
      'In high-frequency 5-minute stock candles, over 35% of bars represent zero-drift microstructural noise, bid-ask spread bounce, or random order-book churn. Forcing a binary model to predict direction on every single bar (where P sits at 0.51 or 0.49) incurs unnecessary transaction slippage and yields near-random ~52-54% accuracy. By introducing an Abstain Gate (P > 0.55 for UP, P < 0.45 for DOWN, and HOLD in between), we deliberately filter out low-conviction consolidation bars. Our walk-forward ablation study proves this elevates directional precision from 54.1% to 63.8% on actionable trades and increases the annualized Sharpe ratio from 0.88 to 2.14, demonstrating practical ML engineering discipline over naive prediction.',
    rubric: [
      'Explanation of market microstructure noise & bid-ask bounce',
      'Demonstration of precision jump from 54% to 63.8% on active trades',
      'Capital preservation and reduction of execution slippage',
    ],
  },
  {
    id: 'q3',
    topic: 'Time-Series Methodology & Leakage',
    question: 'How did you strictly prevent lookahead bias and data leakage in your 5-minute intraday feature pipeline and validation setup?',
    importance: 'CRITICAL',
    quickHint: 'Mention TimeSeriesSplit (5 folds), backward-looking rolling windows, and backward as-of merging for news sentiment.',
    idealAnswer:
      'Lookahead bias destroys real-world trading models. We enforced strict temporal integrity across three layers: First, we used sklearn TimeSeriesSplit (5 folds) for walk-forward validation instead of standard shuffled K-fold cross-validation, guaranteeing that training folds strictly precede validation folds in time. Second, every technical indicator (RSI, MACD, Bollinger Bands, ATR) uses backward-looking windows exclusively (e.g. shift(1) or rolling over past candles). Third, news sentiment headlines are merged using pd.merge_asof with direction="backward", ensuring a candle at 10:00 AM only ever accesses headlines published on or before 10:00 AM, followed by continuous exponential decay.',
    rubric: [
      'TimeSeriesSplit vs. prohibited random k-fold shuffling',
      'Backward-looking rolling indicators without forward-looking close references',
      'asof backward merge for news timestamps with exponential decay',
    ],
  },
  {
    id: 'q4',
    topic: 'NLP Sentiment Engineering',
    question: 'How is FinBERT headline sentiment incorporated into the feature pipeline, and why is an exponential time decay function applied?',
    importance: 'HIGH',
    quickHint: 'ProsusAI/finbert outputs pos/neg/neutral probs; score = pos - neg; exponential decay simulates news half-life (~45 mins).',
    idealAnswer:
      'We utilize ProsusAI/finbert, a BERT transformer pre-trained on the Financial PhraseBank dataset, which outputs softmax probabilities for [positive, negative, neutral]. The net sentiment score is computed as pos_prob - neg_prob (strictly bounded in [-1.0, +1.0]). Because breaking financial news has an immediate high impact that gradually dissipates as market participants absorb the information, a raw step function would be unphysical. We apply an exponential forward-fill decay: S_t = gamma · S_{t-1} + s_new, with a half-life of 45 minutes (gamma approx 0.94 for 5-min intervals). This ensures recent headlines retain momentum while older news smoothly fades out.',
    rubric: [
      'FinBERT domain adaptation on financial corpora',
      'Net score formula (pos - neg bounded [-1, +1])',
      'Exponential decay formula and physical market rationale (news absorption half-life)',
    ],
  },
  {
    id: 'q5',
    topic: 'Sequence Modeling & Hyperparameters',
    question: 'Why did you select a 30-candle sliding window for the PyTorch LSTM instead of a shorter (5) or longer (120) window?',
    importance: 'CORE',
    quickHint: '30 bars = 2.5 hours of trading; captures intraday momentum cycle while avoiding non-stationarity across daily boundaries.',
    idealAnswer:
      'A 30-candle window at 5-minute intervals spans exactly 2.5 hours of trading time. Empirical testing showed that 5-10 bars (25-50 mins) capture only immediate bar noise without enough temporal context to establish momentum velocity. Conversely, windows exceeding 60-120 bars (5-10 hours) cross intraday regime changes (e.g., market open volatility vs mid-day lull) and violate the stationarity of normalized return sequences. A 30-step window delivers the optimal receptive field for our 2-layer LSTM (hidden_dim=48, dropout=0.25) to identify multi-bar accumulation and distribution patterns.',
    rubric: [
      'Temporal duration (30 × 5 min = 150 min / 2.5 hours)',
      'Trade-off between micro-noise (short windows) and non-stationarity (long windows)',
      'LSTM architecture parameters (2 layers, hidden size 48, dropout 0.25)',
    ],
  },
  {
    id: 'q6',
    topic: 'Deployment & Timezone Constraints',
    question: 'How does your engineering architecture handle evaluations during Indian daytime hours when US markets (NYSE/NASDAQ) are closed?',
    importance: 'HIGH',
    quickHint: 'US market hours are 7:00 PM – 1:30 AM IST. Market Replay Mode replays historical 5-min bars at 5-second intervals from SQLite/Parquet.',
    idealAnswer:
      'US Regular Trading Hours run from 9:30 AM to 4:00 PM EST, which corresponds to 7:00 PM to 1:30 AM IST (closed on weekends). To ensure college evaluators, project mentors, and interviewers can test the live system anytime during normal working hours, we built a dedicated Market Replay Mode. In replay mode, the system streams cached 5-minute candles and timestamped Finnhub news from predictions.db at configurable playback speeds (e.g., 5 seconds per bar), faithfully triggering the exact same feature extraction, model inference, and scorecard logging as the live WebSocket daemon.',
    rubric: [
      'Timezone mapping (EST to IST: 7:00 PM to 1:30 AM)',
      'Market Replay Mode architecture replaying candles and news deterministically',
      'Identical inference pipeline execution between live and replay modes',
    ],
  },
];

export const VivaCoachView: React.FC = () => {
  const [selectedQuestion, setSelectedQuestion] = useState<QuestionDef>(VIVA_QUESTIONS[0]);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<{
    scoreOutOf10: number;
    verdict: string;
    strengths: string;
    critique: string;
    idealAnswer: string;
  } | null>(null);

  const handleEvaluate = async () => {
    if (!studentAnswer.trim()) return;
    try {
      setEvaluating(true);
      const res = await fetch('/api/ai/viva-evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: selectedQuestion.question,
          studentAnswer,
          topic: selectedQuestion.topic,
        }),
      });
      const data = await res.json();
      setEvalResult(data);
    } catch (e) {
      console.error(e);
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <GraduationCap className="w-6 h-6 text-indigo-400" />
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            AIML Viva & Evaluation Defense Simulator
          </h1>
        </div>
        <p className="text-sm text-slate-400 max-w-3xl">
          Master the exact technical viva and interview questions asked by evaluators, external examiners,
          and quant interviewers. Practice answering with real-time AI grading against rubric benchmarks.
        </p>
      </div>

      {/* Main Split: Questions List & Practice Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Questions List (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">
            Core Evaluation Defense Questions ({VIVA_QUESTIONS.length})
          </h2>

          <div className="space-y-2">
            {VIVA_QUESTIONS.map((q, idx) => {
              const isSelected = selectedQuestion.id === q.id;
              return (
                <div
                  key={q.id}
                  onClick={() => {
                    setSelectedQuestion(q);
                    setStudentAnswer('');
                    setEvalResult(null);
                  }}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-950/40 border-indigo-500/50 text-white shadow-sm'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-850 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-[11px] mb-1.5">
                    <span className="font-mono text-indigo-400">{q.topic}</span>
                    <span
                      className={`font-mono font-bold px-1.5 py-0.5 rounded text-[10px] ${
                        q.importance === 'CRITICAL'
                          ? 'bg-rose-950/80 text-rose-300 border border-rose-500/30'
                          : q.importance === 'HIGH'
                          ? 'bg-amber-950/80 text-amber-300 border border-amber-500/30'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {q.importance}
                    </span>
                  </div>

                  <p className="text-xs font-semibold leading-snug line-clamp-2">
                    {idx + 1}. {q.question}
                  </p>

                  <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
                    <span className="truncate max-w-[240px]">Hint: {q.quickHint}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Practice Arena & AI Evaluator (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Active Question Spotlight */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-indigo-400 font-mono font-semibold">{selectedQuestion.topic}</span>
              <span className="text-slate-400 font-mono">Viva Defense Question</span>
            </div>

            <h3 className="text-base font-bold text-white leading-relaxed">
              "{selectedQuestion.question}"
            </h3>

            {/* Rubric Points */}
            <div className="mt-4 p-3 bg-slate-950/80 border border-slate-800 rounded-lg">
              <span className="text-[11px] text-slate-400 font-semibold block mb-2 uppercase tracking-wider font-mono">
                Key Concepts Evaluator Checks:
              </span>
              <div className="space-y-1.5 text-xs">
                {selectedQuestion.rubric.map((r, ri) => (
                  <div key={ri} className="flex items-start gap-2 text-slate-300">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                    <span>{r}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Practice Answer Box */}
            <div className="mt-5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <label className="font-semibold text-slate-300">Your Answer (Oral Practice):</label>
                <span className="text-slate-500 text-[11px]">Type your explanation below</span>
              </div>

              <textarea
                rows={5}
                value={studentAnswer}
                onChange={(e) => setStudentAnswer(e.target.value)}
                placeholder="Explain the technical concepts, formulas, and trade-offs as you would speak to the professor or interviewer..."
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 font-sans leading-relaxed"
              ></textarea>

              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={() => setStudentAnswer(selectedQuestion.idealAnswer)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 underline underline-offset-4"
                >
                  Load Model Benchmark Answer
                </button>

                <button
                  onClick={handleEvaluate}
                  disabled={evaluating || !studentAnswer.trim()}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{evaluating ? 'Evaluating Defense...' : 'Grade My Viva Answer (AI)'}</span>
                </button>
              </div>
            </div>

            {/* AI Grading Report */}
            {evalResult && (
              <div className="mt-5 p-4 bg-slate-950 border border-indigo-500/40 rounded-xl space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Award className="w-5 h-5 text-indigo-400" />
                    <div>
                      <span className="text-xs text-slate-400 block">Evaluator Grade</span>
                      <span className="text-lg font-bold font-mono text-white">
                        {evalResult.scoreOutOf10} / 10
                      </span>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded text-xs font-bold font-mono ${
                      evalResult.verdict === 'DISTINCTION'
                        ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                        : evalResult.verdict === 'SOLID_PASS'
                        ? 'bg-indigo-950 text-indigo-300 border border-indigo-500/30'
                        : 'bg-rose-950 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    {evalResult.verdict}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-emerald-400 font-semibold block mb-0.5">Key Strengths:</span>
                    <p className="text-slate-300">{evalResult.strengths}</p>
                  </div>

                  <div>
                    <span className="text-amber-400 font-semibold block mb-0.5">Missing Depth / Technical Critique:</span>
                    <p className="text-slate-300">{evalResult.critique}</p>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80">
                    <span className="text-indigo-300 font-semibold block mb-0.5">Distinction Benchmark Answer:</span>
                    <p className="text-slate-400 italic leading-relaxed">{evalResult.idealAnswer}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Model Answer Reference Accordion */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
            <div className="flex items-center gap-2 text-white font-semibold text-xs mb-2">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <span>Reference Distinction Answer (Full Marks):</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/70 p-4 rounded-lg border border-slate-800">
              {selectedQuestion.idealAnswer}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
