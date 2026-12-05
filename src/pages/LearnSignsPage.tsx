import { useState } from 'react';
import { BookOpen, CheckCircle2, Clock, Volume2 } from 'lucide-react';
import { LEARNING_LESSONS } from '../data/mockPages';
import { MOCK_SIGNS } from '../data/mockSigns';
import { SignIllustration } from '../components/common/SignIllustration';
import { useSpeech } from '../hooks/useSpeech';
import type { LearningLesson } from '../types';

export function LearnSignsPage() {
  const [selectedLesson, setSelectedLesson] = useState<LearningLesson>(LEARNING_LESSONS[0]);
  const [completedSignIds, setCompletedSignIds] = useState<string[]>(['hello', 'yes']);
  const { speak } = useSpeech();

  const lessonSigns = MOCK_SIGNS.filter((s) => selectedLesson.signIds.includes(s.id));

  const toggleCompleted = (signId: string) => {
    setCompletedSignIds((prev) =>
      prev.includes(signId) ? prev.filter((id) => id !== signId) : [...prev, signId],
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Learn Signs
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Step-by-step guided modules for everyday Indian Sign Language gestures.
          </p>
        </div>

        <div className="px-4 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-sm font-medium text-slate-700 dark:text-slate-200">
          Mastered:{' '}
          <span className="font-bold text-[#2F6FED] dark:text-blue-400">
            {completedSignIds.length} / {MOCK_SIGNS.length} Signs
          </span>
        </div>
      </div>

      {/* Lesson Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {LEARNING_LESSONS.map((lesson) => {
          const isActive = selectedLesson.id === lesson.id;
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => setSelectedLesson(lesson)}
              className={`text-left rounded-2xl p-4 sm:p-5 border transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-50/50 dark:bg-blue-950/30 border-[#2F6FED] dark:border-blue-500 ring-2 ring-[#2F6FED]/15'
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#2F6FED] dark:text-blue-400 mb-2">
                <span>{lesson.category}</span>
                <span className="inline-flex items-center gap-1 text-slate-400 font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  {lesson.duration}
                </span>
              </div>

              <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                {lesson.title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {lesson.titleHi}
              </p>

              <div className="mt-4">
                <div className="flex justify-between text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  <span>Progress</span>
                  <span>{lesson.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#1B8A6B]"
                    style={{ width: `${lesson.progress}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Lesson Detail */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#2F6FED] dark:text-blue-400 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {selectedLesson.title}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {selectedLesson.summary}
              </p>
            </div>
          </div>

          <span className="self-start px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            {selectedLesson.level}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-5">
          {lessonSigns.map((sign) => {
            const isMastered = completedSignIds.includes(sign.id);
            return (
              <div
                key={sign.id}
                className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 p-4 flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shrink-0">
                    <SignIllustration gesture={sign.gestureKey} className="w-12 h-12" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-base font-bold text-slate-900 dark:text-white">
                        {sign.english}{' '}
                        <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                          • {sign.hindi}
                        </span>
                      </h4>
                      <button
                        type="button"
                        onClick={() => speak(sign.english, 'en')}
                        className="p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#2F6FED] cursor-pointer"
                        aria-label={`Pronounce ${sign.english}`}
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {sign.description}
                    </p>
                  </div>
                </div>

                <ol className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-decimal list-inside">
                  {sign.howToPerform.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ol>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                  <span className="text-xs text-slate-500 dark:text-slate-400 italic">
                    &ldquo;{sign.exampleSentenceEn}&rdquo;
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleCompleted(sign.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      isMastered
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-[#2F6FED]'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{isMastered ? 'Mastered' : 'Mark Learned'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
