import { NavLink } from 'react-router-dom';
import {
  BookOpen,
  FileText,
  Home,
  Info,
  Target,
  Users,
  Video,
  X,
} from 'lucide-react';
import { useApp } from '../../context/useApp';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS = [
  { to: '/', label: 'Home', labelHi: 'होम', icon: Home },
  { to: '/translator', label: 'Live Translator', labelHi: 'लाइव अनुवादक', icon: Video },
  { to: '/learn', label: 'Learn Signs', labelHi: 'संकेत सीखें', icon: BookOpen },
  { to: '/dictionary', label: 'Sign Dictionary', labelHi: 'संकेत शब्दकोश', icon: FileText },
  { to: '/practice', label: 'Practice', labelHi: 'अभ्यास', icon: Target },
  { to: '/community', label: 'Community', labelHi: 'समुदाय', icon: Users },
  { to: '/about', label: 'About', labelHi: 'परिचय', icon: Info },
];

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { language } = useApp();

  const navContent = (
    <div className="flex flex-col justify-between h-full bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 relative overflow-hidden">
      {/* Top Navigation Links */}
      <nav className="p-3.5 space-y-1.5" aria-label="Primary Sidebar Navigation">
        <div className="lg:hidden flex items-center justify-between px-2 pb-3 mb-2 border-b border-slate-100 dark:border-slate-800">
          <span className="text-sm font-bold text-slate-900 dark:text-white">Menu</span>
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onCloseMobile}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[14px] transition-all ${
                  isActive
                    ? 'bg-[#EAF1FF] dark:bg-blue-950/60 text-[#2563EB] dark:text-blue-400 font-semibold shadow-2xs'
                    : 'text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive
                        ? 'text-[#2563EB] dark:text-blue-400'
                        : 'text-slate-500 dark:text-slate-400'
                    }`}
                  />
                  <span>{language === 'hi' ? item.labelHi : item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom Quote & Soft Pastel Wave */}
      <div className="relative pt-10 pb-7 px-6 select-none">
        <svg
          viewBox="0 0 220 120"
          className="absolute bottom-0 left-0 w-full h-28 pointer-events-none opacity-85 dark:opacity-20"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 45 C 45 25, 90 78, 155 64 C 188 57, 208 70, 220 85 L 220 120 L 0 120 Z"
            fill="#E0ECFF"
          />
          <path
            d="M0 78 C 55 62, 110 105, 220 92 L 220 120 L 0 120 Z"
            fill="#D4F0EA"
          />
        </svg>

        <blockquote className="relative z-10 text-[15px] italic font-serif leading-relaxed text-slate-600 dark:text-slate-300">
          {language === 'hi' ? (
            <>
              &ldquo;अलग हाथ,
              <br />
              एक जैसी कहानियाँ&rdquo;
            </>
          ) : (
            <>
              &ldquo;Different
              <br />
              Hands
              <br />
              Same Stories&rdquo;
            </>
          )}
        </blockquote>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-[224px] shrink-0 h-[calc(100vh-68px)] sticky top-[68px]">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative w-64 max-w-[80vw] h-full z-10 shadow-xl">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
