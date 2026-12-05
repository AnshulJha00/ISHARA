interface IsharaLogoProps {
  compact?: boolean;
}

export function IsharaLogo({ compact = false }: IsharaLogoProps) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-100 dark:border-blue-800/50">
        <svg
          viewBox="0 0 40 40"
          className="w-7 h-7"
          fill="none"
          aria-label="Ishara Hand Logo"
        >
          {/* Signal waves */}
          <path
            d="M7.5 14.5C6.5 11.5 7 8.5 9 6.5"
            stroke="#2F6FED"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <path
            d="M32.5 14.5C33.5 11.5 33 8.5 31 6.5"
            stroke="#2F6FED"
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          {/* Open hand */}
          <path
            d="M14.5 22.5V12.2a1.7 1.7 0 0 1 3.4 0v7.3V9.5a1.75 1.75 0 0 1 3.5 0v10V10.5a1.75 1.75 0 0 1 3.5 0v9.5v-6.5a1.65 1.65 0 0 1 3.3 0v9.2l2.1-2.5a1.7 1.7 0 0 1 2.7 2.1l-3.4 6A7.5 7.5 0 0 1 23 32.5h-3a6.5 6.5 0 0 1-6.5-6.5v-4.2c0-.7.5-1.3 1-1.3z"
            fill="#2F6FED"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight">
          <div className="text-[20px] font-bold tracking-tight text-slate-900 dark:text-white">
            Ishara
          </div>
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Bridging Hands, Building Conversations
          </div>
        </div>
      )}
    </div>
  );
}
