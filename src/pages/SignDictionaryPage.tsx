import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Volume2, X } from 'lucide-react';
import { useApp } from '../context/useApp';
import { MOCK_SIGNS } from '../data/mockSigns';
import { SignIllustration } from '../components/common/SignIllustration';
import { useSpeech } from '../hooks/useSpeech';
import type { SignCategory, SignItem } from '../types';

const CATEGORIES: Array<'All' | SignCategory> = [
  'All',
  'Greetings',
  'Responses',
  'Polite',
  'Everyday',
  'Questions',
  'Emergency',
];

export function SignDictionaryPage() {
  const { searchQuery, setSearchQuery, selectSign } = useApp();
  const { speak } = useSpeech();
  const navigate = useNavigate();

  const [selectedCategory, setSelectedCategory] = useState<'All' | SignCategory>('All');
  const [activeModalSign, setActiveModalSign] = useState<SignItem | null>(null);

  const filteredSigns = useMemo(() => {
    return MOCK_SIGNS.filter((sign) => {
      const matchesCat =
        selectedCategory === 'All' || sign.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        sign.english.toLowerCase().includes(q) ||
        sign.hindi.includes(searchQuery.trim()) ||
        sign.transliteration.toLowerCase().includes(q) ||
        sign.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [searchQuery, selectedCategory]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Sign Dictionary
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Browse bilingual English & Hindi sign references with posture guides.
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter signs or Hindi word..."
            className="w-full pl-9 pr-4 py-2 text-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              selectedCategory === category
                ? 'bg-[#2F6FED] text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Dictionary Grid */}
      {filteredSigns.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredSigns.map((sign) => (
            <div
              key={sign.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs p-4 flex flex-col justify-between gap-4 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {sign.category}
                  </span>
                  <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                    {sign.confidence}% match
                  </span>
                </div>

                <div className="h-28 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-800 flex items-center justify-center mb-3">
                  <SignIllustration gesture={sign.gestureKey} className="w-20 h-20" />
                </div>

                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {sign.english}
                </h2>
                <p className="text-sm font-medium text-[#2F6FED] dark:text-blue-400">
                  {sign.hindi} ({sign.transliteration})
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">
                  {sign.description}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setActiveModalSign(sign)}
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                >
                  View Guide
                </button>
                <button
                  type="button"
                  onClick={() => speak(sign.english, 'en')}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-[#2F6FED] cursor-pointer"
                  aria-label={`Speak ${sign.english}`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
          <p className="text-base font-semibold text-slate-700 dark:text-slate-200">
            No signs matched your search
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Try clearing the filter or searching for Hello, Help, or नमस्ते.
          </p>
        </div>
      )}

      {/* Detail Modal */}
      {activeModalSign && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xl p-6 relative">
            <button
              type="button"
              onClick={() => setActiveModalSign(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Close sign guide"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 mb-4">
              <div className="w-20 h-20 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center">
                <SignIllustration
                  gesture={activeModalSign.gestureKey}
                  className="w-16 h-16"
                />
              </div>
              <div>
                <span className="text-xs font-semibold text-[#1B8A6B] dark:text-emerald-400">
                  {activeModalSign.category} • {activeModalSign.difficulty}
                </span>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {activeModalSign.english}
                </h3>
                <p className="text-base font-medium text-slate-600 dark:text-slate-300">
                  {activeModalSign.hindi} ({activeModalSign.transliteration})
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <h4 className="font-semibold text-slate-800 dark:text-slate-100 mb-1">
                  How to perform
                </h4>
                <ol className="list-decimal list-inside space-y-1 text-slate-600 dark:text-slate-300">
                  {activeModalSign.howToPerform.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3">
                <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Example Usage
                </div>
                <div className="text-slate-800 dark:text-slate-100 font-medium mt-0.5">
                  {activeModalSign.exampleSentenceEn}
                </div>
                <div className="text-slate-600 dark:text-slate-300 text-xs mt-0.5">
                  {activeModalSign.exampleSentenceHi}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-5">
              <button
                type="button"
                onClick={() => speak(activeModalSign.english, 'en')}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Speak English
              </button>
              <button
                type="button"
                onClick={() => {
                  selectSign(activeModalSign, true);
                  setActiveModalSign(null);
                  navigate('/translator');
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#2F6FED] hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
              >
                Try in Live Translator
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
