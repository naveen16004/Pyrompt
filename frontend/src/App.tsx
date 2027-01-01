import { useState, useEffect, useCallback } from 'react';
import { Upload, Sparkles, Copy, Check, Download, Flame, Loader2, X } from 'lucide-react';

const API_URL = 'http://127.0.0.1:8000/generate-prompt';

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [stackHint, setStackHint] = useState('');
  const [prompt, setPrompt] = useState('');
  const [modelUsed, setModelUsed] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const handleFile = useCallback((selected: File) => {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(selected.type)) {
      setError('Please upload a PNG, JPEG, or WebP architecture diagram.');
      return;
    }
    setError('');
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setPrompt('');
  }, []);

  // Support Ctrl+V clipboard paste anywhere on the page
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const pastedFile = item.getAsFile();
          if (pastedFile) handleFile(pastedFile);
          break;
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [handleFile]);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) handleFile(droppedFile);
  };

  const handleGenerate = async () => {
    if (!file) return;
    setLoading(true);
    setError('');
    setPrompt('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('stack_hint', stackHint);

      const res = await fetch(API_URL, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({ detail: 'Failed to generate prompt.' }));
        throw new Error(errData.detail || `Server error: ${res.status}`);
      }

      const data = await res.json();
      setPrompt(data.prompt);
      setModelUsed(data.model_used);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([prompt], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pyrompt-master-prompt.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  const clearImage = () => {
    setFile(null);
    setPreview(null);
    setPrompt('');
    setError('');
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-zinc-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 rounded-lg bg-orange-500/15 border border-orange-500/30">
            <Flame className="w-5 h-5 text-orange-400" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">Pyrompt</h1>
            <p className="text-xs text-zinc-400">
              One architecture diagram in. One complete AI build prompt out.
            </p>
          </div>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400">
          Works with any AI coding tool
        </span>
      </header>

      {/* Main Split Workspace */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 p-6 max-w-7xl w-full mx-auto">
        {/* Left Panel: Upload & Controls */}
        <section className="flex flex-col gap-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`relative flex-1 min-h-[340px] rounded-xl border-2 border-dashed transition flex flex-col items-center justify-center p-6 ${
              isDragging
                ? 'border-orange-500 bg-orange-500/10'
                : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700'
            }`}
          >
            {preview ? (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3">
                <button
                  onClick={clearImage}
                  className="absolute top-3 right-3 p-1.5 rounded-lg bg-zinc-900/90 border border-zinc-700 text-zinc-400 hover:text-white"
                  title="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
                <img
                  src={preview}
                  alt="Architecture preview"
                  className="max-h-[360px] w-auto rounded-lg object-contain border border-zinc-800"
                />
                <p className="text-xs text-zinc-400 truncate max-w-full">{file?.name}</p>
              </div>
            ) : (
              <label className="cursor-pointer flex flex-col items-center text-center gap-3">
                <div className="p-3 rounded-xl bg-zinc-800/80 border border-zinc-700">
                  <Upload className="w-6 h-6 text-zinc-300" />
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-200">
                    Drop your architecture diagram here
                  </p>
                  <p className="text-xs text-zinc-500 mt-1">
                    Click to browse, or press <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300">Ctrl+V</kbd> to paste
                  </p>
                </div>
                <span className="text-[11px] text-zinc-500">PNG, JPG, or WebP</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    const selected = e.target.files?.[0];
                    if (selected) handleFile(selected);
                  }}
                />
              </label>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs text-zinc-400 font-medium">
              Preferred Tech Stack (optional)
            </label>
            <input
              type="text"
              value={stackHint}
              onChange={(e) => setStackHint(e.target.value)}
              placeholder="e.g., FastAPI + React + PostgreSQL (leave blank to auto-detect)"
              className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-orange-500"
            />
          </div>

          {error && (
            <div className="px-3.5 py-2.5 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs">
              {error}
            </div>
          )}

          <button
            onClick={handleGenerate}
            disabled={!file || loading}
            className="w-full py-3 rounded-lg bg-orange-500 hover:bg-orange-400 disabled:bg-zinc-800 disabled:text-zinc-500 text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 transition cursor-pointer disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Compiling Master Prompt...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate One-Shot Prompt
              </>
            )}
          </button>
        </section>

        {/* Right Panel: Generated Master Prompt */}
        <section className="flex flex-col rounded-xl border border-zinc-800 bg-zinc-900/50 overflow-hidden min-h-[460px]">
          <div className="px-4 py-3 border-b border-zinc-800 flex items-center justify-between bg-zinc-900">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-zinc-300">Master Prompt Output</span>
              {modelUsed && (
                <span className="text-[11px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">
                  {modelUsed}
                </span>
              )}
            </div>
            {prompt && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleDownload}
                  className="px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  .md
                </button>
                <button
                  onClick={handleCopy}
                  className="px-2.5 py-1 rounded-md bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 text-xs text-orange-300 flex items-center gap-1.5 transition cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 p-4 overflow-auto">
            {prompt ? (
              <pre className="whitespace-pre-wrap break-words text-xs leading-relaxed text-zinc-200 font-mono">
                {prompt}
              </pre>
            ) : (
              <div className="h-full flex items-center justify-center text-center text-zinc-500 text-xs px-6">
                {loading
                  ? 'Inspecting every node, arrow, database, and API flow...'
                  : 'Upload a diagram and click Generate to get a complete, copy-pasteable prompt ready for any AI coding tool.'}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}