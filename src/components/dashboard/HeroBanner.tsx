import { useApp } from '../../context/useApp';

export function HeroBanner() {
  const { language } = useApp();

  return (
    <section
      aria-label="Welcome banner"
      className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-2"
    >
      {/* Left Headline & Subtitle */}
      <div className="max-w-xl z-10">
        <h1 className="text-3xl sm:text-[38px] font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
          {language === 'hi' ? (
            <>
              <span className="text-[#2F6FED] dark:text-blue-400">संकेतों</span> को{' '}
              <span className="relative inline-block text-[#1B8A6B] dark:text-emerald-400">
                शब्दों
                <svg
                  viewBox="0 0 120 14"
                  className="absolute -bottom-1.5 left-0 w-full h-3 pointer-events-none"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 9.5C32 3.5 85 3 117 7.5"
                    stroke="#1B8A6B"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{' '}
              में बदलें
            </>
          ) : (
            <>
              Turn <span className="text-[#2F6FED] dark:text-blue-400">Signs</span> into{' '}
              <span className="relative inline-block text-[#1B8A6B] dark:text-emerald-400">
                Words
                <svg
                  viewBox="0 0 120 14"
                  className="absolute -bottom-1.5 left-0 w-full h-3 pointer-events-none"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 9.5C32 3.5 85 3 117 7.5"
                    stroke="#1B8A6B"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </>
          )}
        </h1>

        <p className="mt-2.5 text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed">
          {language === 'hi'
            ? 'अपने कैमरे से हाथ के संकेत दिखाएँ और रीयल-टाइम टेक्स्ट व आवाज़ आउटपुट प्राप्त करें।'
            : 'Use your camera to show hand signs and get real-time text and speech output.'}
        </p>
      </div>

      {/* Right Accessibility-Themed Banner */}
      <div className="relative flex items-center justify-end min-h-[112px] sm:min-h-[124px] select-none shrink-0">
        {/* Soft Organic Pastel Blobs */}
        <div
          className="absolute right-10 top-1 w-64 h-24 rounded-full bg-[#DCEBFF]/80 dark:bg-blue-950/40 blur-[1px] -rotate-2 pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute right-0 bottom-0 w-52 h-20 rounded-full bg-[#D7F2EA]/80 dark:bg-emerald-950/30 pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-3 sm:gap-4 pr-1">
          {/* Tilted Speech Pill */}
          <div className="hidden sm:flex items-center px-4 py-2 rounded-full bg-[#D7E6FF] dark:bg-blue-900/60 border border-blue-200/70 dark:border-blue-700/50 shadow-2xs -rotate-6">
            <span className="text-xs font-semibold text-slate-700 dark:text-blue-100 leading-tight text-center">
              Communication
              <br />
              has no limits
            </span>
          </div>

          {/* Bespoke Editorial Illustration of Two Students Signing */}
          <svg
            viewBox="0 0 185 118"
            className="w-[160px] sm:w-[180px] h-[105px] sm:h-[116px] shrink-0"
            fill="none"
            aria-label="Two diverse students communicating with sign language"
          >
            {/* Student 1 (Young Man signing ILY/wave) */}
            <circle cx="78" cy="37" r="17" fill="#E9B088" />
            <path
              d="M61 35c0-11 8-19 18-19 9 0 16 6 17 16-3-4-9-6-16-6-8 0-14 3-19 9z"
              fill="#1E293B"
            />
            <circle cx="73" cy="37" r="1.5" fill="#1E293B" />
            <circle cx="84" cy="37" r="1.5" fill="#1E293B" />
            <path
              d="M74 44c2.5 2.5 7.5 2.5 10 0"
              stroke="#7C3E24"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            {/* Shoulders */}
            <path
              d="M42 118v-22c0-15 12-27 27-27h18c15 0 27 12 27 27v22H42z"
              fill="#1E3A5F"
            />
            <path d="M71 69l7 10 7-10" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
            {/* Signing Raised Hand (ILY / Hello) */}
            <path
              d="M36 53l-3-13a2.2 2.2 0 0 1 4.2-1l2.8 9V36a2.3 2.3 0 0 1 4.6 0v12h3V40a2.2 2.2 0 0 1 4.4 0v16c0 5.5-4 10-9.5 10h-2c-4.2 0-7.7-2.8-8.7-7L32 51a2.1 2.1 0 0 1 4-1z"
              fill="#E9B088"
              stroke="#B87A52"
              strokeWidth="1.4"
            />
            <path d="M40 66v28" stroke="#1E3A5F" strokeWidth="14" strokeLinecap="round" />

            {/* Student 2 (Young Woman smiling beside him) */}
            <path
              d="M113 48c0-15 10-25 23-25s23 10 23 25v32h-46V48z"
              fill="#1F2937"
            />
            <circle cx="136" cy="51" r="15" fill="#DFA279" />
            <path
              d="M121 48c3-7 9-10 15-10 7 0 12 4 15 10-3-2-8-3-15-3s-11 1-15 3z"
              fill="#1F2937"
            />
            <circle cx="131" cy="51" r="1.4" fill="#1E293B" />
            <circle cx="141" cy="51" r="1.4" fill="#1E293B" />
            <path
              d="M132 57c2.2 2.2 6.6 2.2 8.8 0"
              stroke="#7C3E24"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <path
              d="M107 118v-17c0-13 10-23 23-23h12c13 0 23 10 23 23v17h-58z"
              fill="#476C9B"
            />
            <path d="M129 78l7 8 7-8" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />
          </svg>

          {/* Right Caption */}
          <div className="hidden xl:block text-left pl-1">
            <div className="text-[12px] font-bold text-slate-800 dark:text-slate-100 leading-snug">
              More Inclusion
            </div>
            <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400 leading-snug">
              A Kinder Tomorrow
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
