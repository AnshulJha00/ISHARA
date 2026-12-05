import { Sparkles, Volume2 } from 'lucide-react';
import { useApp } from '../../context/useApp';
import { useSpeech } from '../../hooks/useSpeech';
import { SignIllustration } from '../common/SignIllustration';

export function DetectedSignCard() {
  const { detectedSign, language, recognitionError } = useApp();
  const { speak, isSpeaking } = useSpeech();

  const handleSpeak = () => {
    if (!detectedSign) return;
    const text = language === 'hi' ? detectedSign.hindi : detectedSign.english;
    speak(text, language);
  };

  return (
    <section
      aria-label="Detected Sign"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-5"
    >
      <div className="flex items-center gap-2 mb-3.5">
        <Sparkles className="w-4 h-4 text-amber-500" />
        <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
          Detected Sign
        </h2>
      </div>

      {detectedSign ? (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-16 h-16 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 flex items-center justify-center shrink-0">
              <SignIllustration
                gesture={detectedSign.gestureKey}
                className="w-12 h-12"
              />
            </div>

            <div className="min-w-0">
              <div className="text-2xl font-bold text-slate-900 dark:text-white leading-tight truncate">
                {detectedSign.english}
              </div>
              <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                (Confidence: {detectedSign.confidence}%)
              </div>
              <div className="text-base font-medium text-slate-700 dark:text-slate-200 mt-0.5">
                {detectedSign.hindi}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSpeak}
            aria-label={`Speak ${detectedSign.english}`}
            className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 border transition-colors cursor-pointer ${
              isSpeaking
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-slate-100 hover:bg-blue-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-200 border-slate-200/80 dark:border-slate-700'
            }`}
          >
            <Volume2 className="w-5 h-5" />
          </button>
        </div>
      ) : (
        <div className="py-4 px-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-dashed border-slate-200 dark:border-slate-700 text-center">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            {recognitionError ? 'Backend connection interrupted' : 'No sign currently detected'}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            {recognitionError ?? 'Start the camera or select a Common Sign card below'}
          </p>
        </div>
      )}
    </section>
  );
}
