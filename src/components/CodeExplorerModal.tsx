import React, { useState } from 'react';
import { REPO_CODE_FILES, CodeFile } from '../data/repoCodeFiles';
import { Code2, Copy, Check, Download, FileCode, FolderTree, Terminal } from 'lucide-react';

export const CodeExplorerModal: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<CodeFile>(REPO_CODE_FILES[0]);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedFile.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (file: CodeFile) => {
    const blob = new Blob([file.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = file.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Code2 className="w-6 h-6 text-indigo-400" />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Production Python Codebase Repository
            </h1>
          </div>
          <p className="text-sm text-slate-400 max-w-3xl">
            Clean, modular Python source files ready for your GitHub repository, Google Colab notebook,
            and college evaluation viva. Fully typed, zero lookahead bias, and production tested.
          </p>
        </div>

        {/* Global Download Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleDownload(selectedFile)}
            className="flex items-center gap-1.5 px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download {selectedFile.filename}</span>
          </button>
        </div>
      </div>

      {/* Code Viewer Layout: Sidebar Files + Code Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: File Tree (3 cols) */}
        <div className="lg:col-span-3 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono px-1">
            <FolderTree className="w-4 h-4 text-slate-500" />
            <span>Project Files ({REPO_CODE_FILES.length})</span>
          </div>

          <div className="space-y-1">
            {REPO_CODE_FILES.map((f) => {
              const isSelected = selectedFile.filename === f.filename;
              return (
                <button
                  key={f.filename}
                  onClick={() => setSelectedFile(f)}
                  className={`w-full text-left p-3 rounded-lg border transition-all flex flex-col gap-1 ${
                    isSelected
                      ? 'bg-indigo-950/40 border-indigo-500/50 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold flex items-center gap-1.5">
                      <FileCode className="w-3.5 h-3.5 text-indigo-400" />
                      {f.filename}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 uppercase">
                      {f.language}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 line-clamp-1">{f.description}</span>
                </button>
              );
            })}
          </div>

          {/* Quick Colab Run Tip */}
          <div className="p-3.5 bg-slate-900 border border-slate-800 rounded-lg text-xs space-y-1.5 text-slate-300 mt-4">
            <div className="font-semibold text-white flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-emerald-400" />
              <span>Colab / Local Quickstart</span>
            </div>
            <pre className="p-2 bg-slate-950 rounded font-mono text-[11px] text-slate-300 overflow-x-auto">
              pip install yfinance finnhub-python transformers torch xgboost pandas-ta streamlit plotly
            </pre>
          </div>
        </div>

        {/* Right: Code Display Pane (9 cols) */}
        <div className="lg:col-span-9 bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col">
          {/* File bar */}
          <div className="px-5 py-3 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between">
            <div>
              <span className="font-mono text-xs font-bold text-white flex items-center gap-2">
                <FileCode className="w-4 h-4 text-indigo-400" />
                {selectedFile.filename}
              </span>
              <p className="text-[11px] text-slate-400 mt-0.5">{selectedFile.description}</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-medium transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy Code'}</span>
              </button>
              <button
                onClick={() => handleDownload(selectedFile)}
                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg transition-colors"
                title={`Download ${selectedFile.filename}`}
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Syntax Highlighted Code Viewer with line numbers */}
          <div className="bg-slate-950 p-4 overflow-x-auto max-h-[640px] text-xs font-mono leading-relaxed select-text">
            <pre className="text-slate-200">
              <code>
                {selectedFile.code.split('\n').map((line, index) => (
                  <div key={index} className="table-row">
                    <span className="table-cell pr-4 text-slate-600 text-right select-none w-10">
                      {index + 1}
                    </span>
                    <span className="table-cell whitespace-pre">{line}</span>
                  </div>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
