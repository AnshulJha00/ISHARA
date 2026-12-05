import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { COMMON_SIGNS } from '../../data/mockSigns';
import { useApp } from '../../context/useApp';
import { useSpeech } from '../../hooks/useSpeech';
import { SignIllustration } from '../common/SignIllustration';

export function CommonSignsSection() {
  const { detectedSign, selectSign, autoSpeak, language } = useApp();
  const { speak } = useSpeech();

  return (
    <section
      aria-label="Common Signs"
      className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          <h2 className="text-[16px] font-bold text-slate-900 dark:text-white">
            Common Signs
          </h2>
        </div>

        <Link
          to="/dictionary"
          className="inline-flex items-center gap-1 text-sm font-semibold text-[#2F6FED] dark:text-blue-400 hover:underline"
        >
          <span>View All</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {COMMON_SIGNS.map((sign) => {
          const isSelected = detectedSign?.id === sign.id;
          return (
            <button
              key={sign.id}
              type="button"
              onClick={() => {
                selectSign(sign, true);
                if (autoSpeak) {
                  speak(language === 'hi' ? sign.hindi : sign.english, language);
                }
              }}
              className={`group rounded-xl p-3 flex flex-col items-center text-center transition-all cursor-pointer border ${
                isSelected
                  ? 'bg-blue-50/50 dark:bg-blue-950/40 border-[#2F6FED] dark:border-blue-500 ring-2 ring-[#2F6FED]/15 shadow-xs'
                  : 'bg-slate-50/60 dark:bg-slate-800/50 border-slate-200/70 dark:border-slate-700/70 hover:bg-white dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <div className="w-full h-20 rounded-lg bg-white dark:bg-slate-900/70 border border-slate-100 dark:border-slate-800 flex items-center justify-center mb-2.5 group-hover:scale-[1.03] transition-transform">
                <SignIllustration gesture={sign.gestureKey} className="w-16 h-16" />
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {sign.english}
              </div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
                {sign.hindi}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
