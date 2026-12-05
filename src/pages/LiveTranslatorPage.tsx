import { useState } from 'react';
import { Download, Play, Plus, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { LiveCameraCard } from '../components/dashboard/LiveCameraCard';
import { DetectedSignCard } from '../components/dashboard/DetectedSignCard';
import { ActionsCard } from '../components/dashboard/ActionsCard';
import { LiveTranscriptCard } from '../components/dashboard/LiveTranscriptCard';
import { useApp } from '../context/useApp';
import { MOCK_SIGNS } from '../data/mockSigns';
import { useSpeech } from '../hooks/useSpeech';

export function LiveTranslatorPage() {
  const {
    selectSign,
    transcript,
    autoSpeak,
    setAutoSpeak,
    language,
    detectedSign,
  } = useApp();
  const { speak } = useSpeech();

  const [sentenceTokens, setSentenceTokens] = useState<string[]>(['Hello', 'How are you?']);
  const [simIndex, setSimIndex] = useState(0);

  const handleSimulateNextSign = () => {
    const nextIdx = (simIndex + 1) % MOCK_SIGNS.length;
    const nextSign = MOCK_SIGNS[nextIdx];
    setSimIndex(nextIdx);
    selectSign(nextSign, true);
    setSentenceTokens((prev) => [...prev, nextSign.english].slice(-8));
    if (autoSpeak) {
      speak(language === 'hi' ? nextSign.hindi : nextSign.english, language);
    }
  };

  const handleAppendCurrent = () => {
    if (!detectedSign) return;
    setSentenceTokens((prev) => [...prev, detectedSign.english].slice(-10));
  };

  const handleExportTranscript = () => {
    const lines = transcript.map(
      (item) => `[${item.timestamp}] ${item.english} — ${item.hindi} (${item.confidence}%)`,
    );
    const blob = new Blob(
      [lines.length > 0 ? lines.join('\n') : 'No transcript entries recorded yet.'],
      { type: 'text/plain;charset=utf-8' },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ishara-transcript.txt';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Live Sign Translator
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Real-time bilingual gesture translation workspace with sentence builder & voice output.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setAutoSpeak(!autoSpeak)}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
              autoSpeak
                ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-950/50 dark:border-emerald-800 dark:text-emerald-300'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            Auto-Speak: {autoSpeak ? 'On' : 'Off'}
          </button>

          <button
            type="button"
            onClick={handleSimulateNextSign}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2F6FED] hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Simulate Next Sign</span>
          </button>

          <button
            type="button"
            onClick={handleExportTranscript}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-medium transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 flex flex-col gap-4">
          <LiveCameraCard />

          {/* Sentence Builder Bar */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#1B8A6B]" />
                <h2 className="text-[15px] font-bold text-slate-900 dark:text-white">
                  Sentence Composer
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAppendCurrent}
                  disabled={!detectedSign}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 text-[#2F6FED] hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Current
                </button>
                <button
                  type="button"
                  onClick={() => speak(sentenceTokens.join(' '), 'en')}
                  disabled={sentenceTokens.length === 0}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#2F6FED] text-white hover:bg-blue-700 disabled:opacity-40 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  Speak Sentence
                </button>
                <button
                  type="button"
                  onClick={() => setSentenceTokens([])}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-500 hover:text-rose-600 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              </div>
            </div>

            <div className="min-h-[54px] rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 px-3.5 py-2.5 flex flex-wrap items-center gap-2">
              {sentenceTokens.length > 0 ? (
                sentenceTokens.map((token, idx) => (
                  <span
                    key={`${token}-${idx}`}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-800 dark:text-slate-100 shadow-2xs"
                  >
                    {token}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400">
                  Simulated or selected signs will combine into a full sentence here.
                </span>
              )}
            </div>
          </section>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-4">
          <DetectedSignCard />
          <ActionsCard />
          <LiveTranscriptCard />
        </div>
      </div>
    </div>
  );
}
