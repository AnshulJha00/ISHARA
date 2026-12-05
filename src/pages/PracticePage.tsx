import { useMemo, useState } from 'react';
import { Award, CheckCircle2, RefreshCw, Target, Volume2, XCircle } from 'lucide-react';
import { COMMON_SIGNS } from '../data/mockSigns';
import { SignIllustration } from '../components/common/SignIllustration';
import { useSpeech } from '../hooks/useSpeech';

export function PracticePage() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswerId, setSelectedAnswerId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const { speak } = useSpeech();

  const currentSign = COMMON_SIGNS[questionIndex % COMMON_SIGNS.length];

  const options = useMemo(() => {
    const others = COMMON_SIGNS.filter((s) => s.id !== currentSign.id).slice(0, 3);
    const combined = [currentSign, ...others];
    return combined.sort((a, b) => a.english.localeCompare(b.english));
  }, [currentSign]);

  const handleSelectOption = (optionId: string) => {
    if (selectedAnswerId) return;
    setSelectedAnswerId(optionId);
    setAttempts((a) => a + 1);

    if (optionId === currentSign.id) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    setSelectedAnswerId(null);
    setQuestionIndex((prev) => (prev + 1) % COMMON_SIGNS.length);
  };

  const accuracy = attempts > 0 ? Math.round((score / attempts) * 100) : 100;

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Practice & Recognition Quiz
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Identify the correct sign meaning to build muscle memory and confidence.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-amber-500" />
            Streak: {streak}
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            Accuracy: {accuracy}%
          </div>
        </div>
      </div>

      {/* Main Quiz Card */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-5 sm:p-8">
        <div className="flex items-center justify-between gap-2 mb-6">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#2F6FED] dark:text-blue-400">
            <Target className="w-4 h-4" />
            <span>
              Prompt {(questionIndex % COMMON_SIGNS.length) + 1} of {COMMON_SIGNS.length}
            </span>
          </div>

          <button
            type="button"
            onClick={() => speak(currentSign.english, 'en')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            Hear Hint
          </button>
        </div>

        <div className="flex flex-col items-center text-center">
          <div className="w-36 h-36 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center mb-4">
            <SignIllustration gesture={currentSign.gestureKey} className="w-28 h-28" />
          </div>

          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Which meaning matches this hand sign?
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md">
            {currentSign.description}
          </p>
        </div>

        {/* Multiple Choice Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
          {options.map((option) => {
            const isSelected = selectedAnswerId === option.id;
            const isCorrect = option.id === currentSign.id;
            const showOutcome = selectedAnswerId !== null;

            let cardClasses =
              'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-[#2F6FED] text-slate-800 dark:text-slate-100';
            if (showOutcome && isCorrect) {
              cardClasses =
                'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-900 dark:text-emerald-200';
            } else if (showOutcome && isSelected && !isCorrect) {
              cardClasses =
                'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-900 dark:text-rose-200';
            }

            return (
              <button
                key={option.id}
                type="button"
                disabled={showOutcome}
                onClick={() => handleSelectOption(option.id)}
                className={`p-4 rounded-xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer disabled:cursor-default ${cardClasses}`}
              >
                <div>
                  <div className="text-base font-bold">{option.english}</div>
                  <div className="text-xs opacity-80">{option.hindi}</div>
                </div>
                {showOutcome && isCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
                {showOutcome && isSelected && !isCorrect && (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {selectedAnswerId && (
          <div className="mt-6 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {selectedAnswerId === currentSign.id ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  Correct! &ldquo;{currentSign.english}&rdquo; ({currentSign.hindi}) is right.
                </span>
              ) : (
                <span className="text-rose-600 dark:text-rose-400 font-semibold">
                  Not quite — this gesture represents &ldquo;{currentSign.english}&rdquo; (
                  {currentSign.hindi}).
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2F6FED] hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Next Sign</span>
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
