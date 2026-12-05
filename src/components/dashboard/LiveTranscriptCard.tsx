import { FileText, Trash2 } from 'lucide-react';
import { useApp } from '../../context/useApp';
import { useSpeech } from '../../hooks/useSpeech';

export function LiveTranscriptCard() {
  const { transcript, clearTranscript, language } = useApp();
  const { speak } = useSpeech();

  return (
    <section
      aria-label="Live Transcript"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-5 flex-1 flex flex-col"
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-slate-600 dark:text-slate-300" />
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
            Live Transcript
          </h2>
        </div>

        <button
          type="button"
          onClick={clearTranscript}
          disabled={transcript.length === 0}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear All</span>
        </button>
      </div>

      {transcript.length > 0 ? (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[168px] overflow-y-auto pr-1">
          {transcript.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() =>
                  speak(language === 'hi' ? item.hindi : item.english, language)
                }
                className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/50 rounded-lg px-1.5 transition-colors cursor-pointer"
                title="Click to speak"
              >
                <span className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                  {language === 'hi' ? `${item.hindi} (${item.english})` : item.english}
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500 shrink-0 tabular-nums">
                  {item.timestamp}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex-1 flex items-center justify-center py-6 text-center">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            Transcript cleared. Select or perform a sign to record entries.
          </p>
        </div>
      )}
    </section>
  );
}
