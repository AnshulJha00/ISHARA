import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Keyboard,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  SlidersHorizontal,
  Sun,
  User,
} from 'lucide-react';
import { useApp } from '../../context/useApp';
import { MOCK_SIGNS } from '../../data/mockSigns';
import { IsharaLogo } from './IsharaLogo';
import { SignIllustration } from '../common/SignIllustration';

interface TopNavbarProps {
  onOpenMobileMenu: () => void;
}

export function TopNavbar({ onOpenMobileMenu }: TopNavbarProps) {
  const {
    theme,
    setTheme,
    language,
    setLanguage,
    searchQuery,
    setSearchQuery,
    selectSign,
    autoSpeak,
    setAutoSpeak,
  } = useApp();

  const navigate = useNavigate();
  const [searchFocused, setSearchFocused] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const filteredSigns = searchQuery.trim()
    ? MOCK_SIGNS.filter(
        (s) =>
          s.english.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.hindi.includes(searchQuery.trim()) ||
          s.transliteration.toLowerCase().includes(searchQuery.toLowerCase()),
      ).slice(0, 5)
    : [];

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchFocused(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-[68px] w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200/80 dark:border-slate-800 px-4 lg:px-6 flex items-center justify-between gap-3">
      {/* Left: Mobile Menu + Brand Logo */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="text-left focus:outline-none"
        >
          <IsharaLogo />
        </button>
      </div>

      {/* Center: Search Bar */}
      <div ref={searchRef} className="relative flex-1 max-w-md hidden sm:block">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchQuery.trim()) {
                setSearchFocused(false);
                navigate('/dictionary');
              }
            }}
            placeholder={
              language === 'hi'
                ? 'संकेत खोजें (जैसे Hello, Thank you, Help...)'
                : 'Search signs (e.g. Hello, Thank you, Help...)'
            }
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl bg-slate-100/90 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
          />
        </div>

        {/* Search Quick Dropdown */}
        {searchFocused && searchQuery.trim().length > 0 && (
          <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 overflow-hidden z-50">
            {filteredSigns.length > 0 ? (
              <div className="py-1.5">
                {filteredSigns.map((sign) => (
                  <button
                    key={sign.id}
                    type="button"
                    onClick={() => {
                      selectSign(sign, true);
                      setSearchFocused(false);
                      navigate('/dictionary');
                    }}
                    className="w-full px-3.5 py-2 flex items-center gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/80 text-left transition-colors"
                  >
                    <SignIllustration gesture={sign.gestureKey} className="w-8 h-8 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                        {sign.english}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {sign.hindi} • {sign.category}
                      </div>
                    </div>
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      {sign.confidence}%
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="px-4 py-3 text-sm text-slate-500 dark:text-slate-400">
                No matching signs for &ldquo;{searchQuery}&rdquo;
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Theme Toggle, Language Selector, Profile Dropdown */}
      <div className="flex items-center gap-2.5 sm:gap-4 shrink-0">
        {/* Light / Dark Theme Toggle */}
        <div
          className="flex items-center p-1 rounded-full bg-amber-50/90 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700"
          role="group"
          aria-label="Theme switcher"
        >
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
              theme === 'light'
                ? 'bg-white text-amber-500 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
            aria-label="Light mode"
          >
            <Sun className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-all ${
              theme === 'dark'
                ? 'bg-slate-900 text-blue-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            }`}
            aria-label="Dark mode"
          >
            <Moon className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* EN | हिंदी Language Selector */}
        <div
          className="flex items-center text-sm border border-slate-200/80 dark:border-slate-700 rounded-lg overflow-hidden bg-slate-50/70 dark:bg-slate-800/70"
          role="group"
          aria-label="Language selector"
        >
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`px-2.5 py-1.5 transition-colors ${
              language === 'en'
                ? 'font-bold text-slate-900 dark:text-white bg-white dark:bg-slate-700 shadow-2xs'
                : 'font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            EN
          </button>
          <span className="text-slate-300 dark:text-slate-600 select-none">|</span>
          <button
            type="button"
            onClick={() => setLanguage('hi')}
            className={`px-2.5 py-1.5 transition-colors ${
              language === 'hi'
                ? 'font-bold text-slate-900 dark:text-white bg-white dark:bg-slate-700 shadow-2xs'
                : 'font-medium text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            हिंदी
          </button>
        </div>

        {/* User Profile Dropdown */}
        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-expanded={profileOpen}
            aria-haspopup="menu"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white text-xs font-bold flex items-center justify-center shadow-xs">
              AN
            </div>
            <span className="hidden md:inline text-sm font-medium text-slate-700 dark:text-slate-200">
              Anshul
            </span>
            <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          </button>

          {profileOpen && (
            <div
              role="menu"
              className="absolute right-0 mt-2 w-60 bg-white dark:bg-slate-900 rounded-xl shadow-lg border border-slate-200 dark:border-slate-700 py-2 z-50"
            >
              <div className="px-4 py-2.5 border-b border-slate-100 dark:border-slate-800">
                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                  Anshul
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Major Project • Accessibility Member
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/about');
                }}
                className="w-full px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 text-left"
              >
                <User className="w-4 h-4 text-slate-400" />
                My Profile
              </button>

              <button
                type="button"
                onClick={() => setAutoSpeak(!autoSpeak)}
                className="w-full px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center justify-between text-left"
              >
                <span className="flex items-center gap-2.5">
                  <SlidersHorizontal className="w-4 h-4 text-slate-400" />
                  Auto-Speak Signs
                </span>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    autoSpeak
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {autoSpeak ? 'ON' : 'OFF'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/practice');
                }}
                className="w-full px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 text-left"
              >
                <Keyboard className="w-4 h-4 text-slate-400" />
                Practice Mode
              </button>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/translator');
                }}
                className="w-full px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-2.5 text-left"
              >
                <Settings className="w-4 h-4 text-slate-400" />
                Translator Preferences
              </button>

              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

              <button
                type="button"
                onClick={() => setProfileOpen(false)}
                className="w-full px-4 py-2 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-2.5 text-left"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
