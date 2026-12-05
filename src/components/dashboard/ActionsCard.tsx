import { useState } from 'react';
import { Check, Copy, Star, Trash2, Volume2 } from 'lucide-react';
import { useApp } from '../../context/useApp';
import { useSpeech } from '../../hooks/useSpeech';

export function ActionsCard() {
  const { detectedSign, clearDetectedSign, language } = useApp();
  const { speak } = useSpeech();
  const [copied, setCopied] = useState(false);

  const handleSpeak = () => {
    if (!detectedSign) return;
    const text = language === 'hi' ? detectedSign.hindi : detectedSign.english;
    speak(text, language);
  };

  const handleCopy = async () => {
    if (!detectedSign) return;
    const content = `${detectedSign.english} (${detectedSign.hindi})`;
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <section
      aria-label="Sign Actions"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-5"
    >
      <div className="flex items-center gap-2 mb-3.5">
        <Star className="w-4 h-4 text-[#2F6FED] dark:text-blue-400" />
        <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
          Actions
        </h2>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <button
          type="button"
          disabled={!detectedSign}
          onClick={handleSpeak}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#2F6FED] hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <Volume2 className="w-4 h-4" />
          <span>Speak</span>
        </button>

        <button
          type="button"
          disabled={!detectedSign}
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 text-sm font-medium border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-600" />
              <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <span>Copy</span>
            </>
          )}
        </button>

        <button
          type="button"
          disabled={!detectedSign}
          onClick={clearDetectedSign}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-slate-700 dark:text-slate-200 text-sm font-medium border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
        >
          <Trash2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          <span>Clear</span>
        </button>
      </div>
    </section>
  );
}
