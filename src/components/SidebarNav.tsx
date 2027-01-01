import { useState } from 'react';
import {
  Briefcase,
  Building2,
  ExternalLink,
  Home,
  IdCard,
  Menu,
  MessageSquare,
  Moon,
  Paintbrush,
  Search,
  ShieldCheck,
  Sun,
  X,
} from 'lucide-react';
import { NAV_ITEMS, SectionId } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useCms } from '../context/CmsContext';

interface SidebarNavProps {
  activeSection: SectionId;
  onNavigate: (sectionId: SectionId) => void;
  onOpenSearch?: () => void;
}

const SECTION_ICONS: Record<SectionId, typeof Home> = {
  home: Home,
  about: IdCard,
  service: Briefcase,
  skills: Paintbrush,
  portfolio: Building2,
  contact: MessageSquare,
};

const EN_NAV_LABELS: Record<SectionId, string> = {
  home: 'Home',
  about: 'About Me',
  service: 'Services',
  skills: 'Skills',
  portfolio: 'Portfolio',
  contact: 'Contact',
};

const SECTION_ACCENTS: Record<
  SectionId,
  { g1: string; g2: string; glow: string; l1: string; l2: string; l3: string }
> = {
  home: { g1: '#e21b70', g2: '#ff5f9e', glow: 'rgba(226, 27, 112, 0.28)', l1: '#ff2e93', l2: '#a855f7', l3: '#06b6d4' },
  about: { g1: '#7c3aed', g2: '#a78bfa', glow: 'rgba(124, 58, 237, 0.28)', l1: '#8b5cf6', l2: '#ec4899', l3: '#38bdf8' },
  service: { g1: '#0284c7', g2: '#38bdf8', glow: 'rgba(14, 165, 233, 0.28)', l1: '#06b6d4', l2: '#3b82f6', l3: '#10b981' },
  skills: { g1: '#059669', g2: '#34d399', glow: 'rgba(16, 185, 129, 0.28)', l1: '#10b981', l2: '#06b6d4', l3: '#eab308' },
  portfolio: { g1: '#ea580c', g2: '#fb923c', glow: 'rgba(234, 88, 12, 0.28)', l1: '#f97316', l2: '#ec4899', l3: '#f59e0b' },
  contact: { g1: '#db2777', g2: '#818cf8', glow: 'rgba(99, 102, 241, 0.28)', l1: '#e21b70', l2: '#6366f1', l3: '#22d3ee' },
};

export default function SidebarNav({ activeSection, onNavigate, onOpenSearch }: SidebarNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const { config, setAdminOpen } = useCms();
  const fiverrUrl = config.hero.fiverrUrl;
  const portraitUrl = config.hero.portraitUrl;

  const isBn = lang === 'bn';
  const darkLabel = isBn ? (isDark ? 'লাইট' : 'ডার্ক') : isDark ? 'Light' : 'Dark';
  const getNavLabel = (id: SectionId) => (isBn ? t.nav[id] : EN_NAV_LABELS[id]);

  const handleSelect = (id: SectionId) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside
        aria-label="Primary portfolio navigation"
        className="hidden lg:flex fixed top-0 left-0 z-40 h-screen w-[250px] flex-col justify-between overflow-y-auto no-scrollbar bg-[#FFFFFF] border-r border-slate-200/80 px-4 py-6 transition-colors duration-300"
      >
        {/* Top Group: Brand, Utilities, Primary Navigation */}
        <div className="flex flex-col gap-5">
          {/* 1. Brand Identity Header */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('home');
            }}
            className="group flex items-center gap-3 px-2 py-1 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
          >
            {!avatarFailed && portraitUrl ? (
              <img
                src={portraitUrl}
                alt="Rakib Hossain"
                onError={() => setAvatarFailed(true)}
                className="h-10 w-10 rounded-xl object-cover object-top ring-1 ring-slate-200 dark:ring-slate-700/80 shrink-0 transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xs font-extrabold text-white">
                RH
              </span>
            )}
            <div className="min-w-0 leading-tight">
              <span className="block font-display text-[17px] font-extrabold tracking-tight text-slate-950 whitespace-nowrap">
                RAKIB<span className="text-[#E21B70]">.</span>
              </span>
              <span className="block text-[11px] font-medium text-slate-500 truncate">
                {isBn ? 'ওয়েব ও WordPress' : 'Web & WordPress'}
              </span>
            </div>
          </a>

          {/* 2. Compact Utility Controls */}
          <div className="space-y-2 border-y border-slate-200/75 py-4">
            {onOpenSearch && (
              <button
                type="button"
                data-testid="sidebar-search-btn"
                onClick={onOpenSearch}
                className="sidebar-utility-btn group flex h-9 w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50/80 px-2.5 text-xs font-medium text-slate-600 hover:border-slate-300 hover:text-slate-950 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <Search className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#E21B70] transition-colors shrink-0" aria-hidden="true" />
                  <span className="truncate">{isBn ? 'কুইক সার্চ...' : 'Quick search...'}</span>
                </span>
                <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-500 shrink-0">
                  ⌘K
                </kbd>
              </button>
            )}

            <div className="flex items-center gap-1.5">
              {/* Compact Theme Toggle */}
              <button
                type="button"
                data-testid="theme-toggle-btn"
                onClick={toggleTheme}
                aria-pressed={isDark}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="sidebar-utility-btn group flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/80 px-2 text-xs font-semibold text-slate-700 hover:border-[#E21B70]/50 hover:text-slate-950 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
              >
                {isDark ? (
                  <Sun className="h-3.5 w-3.5 text-amber-400 transition-transform duration-300 group-hover:rotate-45 shrink-0" aria-hidden="true" />
                ) : (
                  <Moon className="h-3.5 w-3.5 text-indigo-500 transition-transform duration-300 group-hover:-rotate-12 shrink-0" aria-hidden="true" />
                )}
                <span className="whitespace-nowrap">{darkLabel}</span>
              </button>

              {/* Segmented Language Switcher */}
              <div
                role="group"
                aria-label="Language switcher"
                className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-slate-50/80 p-0.5 shrink-0"
              >
                <button
                  type="button"
                  data-testid="lang-btn-en"
                  onClick={() => setLang('en')}
                  aria-pressed={lang === 'en'}
                  className={`h-full rounded-md px-2 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                    lang === 'en'
                      ? 'bg-slate-900 text-[#ffffff] shadow-2xs dark:bg-[#E21B70]'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  data-testid="lang-btn-bn"
                  onClick={() => setLang('bn')}
                  aria-pressed={lang === 'bn'}
                  className={`h-full rounded-md px-2 text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
                    lang === 'bn'
                      ? 'bg-slate-900 text-[#ffffff] shadow-2xs dark:bg-[#E21B70]'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  বাংলা
                </button>
              </div>
            </div>
          </div>

          {/* 3. Editorial Primary Navigation */}
          <div className="space-y-2">
            <p className="px-3 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
              {isBn ? 'মেনু' : 'Menu'}
            </p>
            <nav className="flex flex-col gap-1" aria-label="Section links">
              {NAV_ITEMS.map((item, idx) => {
                const Icon = SECTION_ICONS[item.id];
                const accent = SECTION_ACCENTS[item.id];
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    style={
                      {
                        '--nav-g1': accent.g1,
                        '--nav-g2': accent.g2,
                        '--nav-glow': accent.glow,
                        '--laser-1': accent.l1,
                        '--laser-2': accent.l2,
                        '--laser-3': accent.l3,
                        '--laser-delay': `${-idx * 0.55}s`,
                      } as React.CSSProperties
                    }
                    className={`nav-pro-btn group flex h-10 w-full items-center justify-between rounded-[10px] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] ${
                      isActive ? 'nav-pro-btn--active' : ''
                    }`}
                  >
                    <span className="nav-pro-inner flex h-full w-full items-center justify-between px-3">
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon
                          className="nav-pro-icon h-[17px] w-[17px] shrink-0 transition-colors duration-200"
                          aria-hidden="true"
                        />
                        <span className="nav-pro-label text-[13px] font-medium tracking-[-0.01em] whitespace-nowrap truncate transition-colors duration-200">
                          {getNavLabel(item.id)}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full shrink-0 transition-all duration-200 ${
                          isActive
                            ? 'opacity-100 scale-100'
                            : 'opacity-0 scale-50 group-hover:opacity-60 group-hover:scale-100'
                        }`}
                        style={{ backgroundColor: accent.g1 }}
                      />
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Bottom Group: Availability + Primary CTA + Admin */}
        <div className="space-y-3 border-t border-slate-200/75 pt-4 mt-4">
          <div className="flex items-center gap-2 px-1 text-[11px] font-medium text-slate-500">
            <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span className="truncate">
              {isBn ? 'নতুন প্রজেক্টের জন্য প্রস্তুত' : 'Available for new projects'}
            </span>
          </div>

          <div className="space-y-2">
            <a
              href={fiverrUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="sidebar-hire-fiverr-btn"
              className="btn-fiverr-glow flex h-10 w-full items-center justify-center gap-2 rounded-[10px] px-4 text-xs font-bold tracking-wide text-[#ffffff] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
            >
              <span>{t.hireOnFiverr}</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              data-testid="open-admin-btn"
              onClick={() => setAdminOpen(true)}
              className="btn-admin-pro group flex h-9 w-full items-center justify-center gap-2 rounded-[10px] text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
            >
              <span className="btn-admin-pro-inner flex h-full w-full items-center justify-center gap-2 px-3">
                <ShieldCheck className="h-3.5 w-3.5 text-slate-400 group-hover:text-[#E21B70] transition-colors" aria-hidden="true" />
                <span>{t.backendAdminBtn}</span>
              </span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Compact Header */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-40 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-3.5 flex items-center justify-between gap-2 transition-colors duration-300">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleSelect('home');
          }}
          className="font-display text-lg font-extrabold tracking-tight text-slate-950 whitespace-nowrap shrink-0"
        >
          RAKIB<span className="text-[#E21B70]">.</span>
        </a>

        <div className="flex items-center gap-1.5 shrink-0">
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Quick search"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] cursor-pointer"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            data-testid="theme-toggle-mobile-btn"
            onClick={toggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 transition-colors cursor-pointer"
          >
            {isDark ? (
              <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-500" aria-hidden="true" />
            )}
          </button>

          <div
            role="group"
            aria-label="Mobile language switcher"
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`h-full px-1.5 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap ${
                lang === 'en' ? 'bg-slate-900 text-[#ffffff] dark:bg-[#E21B70]' : 'text-slate-600'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('bn')}
              aria-pressed={lang === 'bn'}
              className={`h-full px-1.5 rounded-md text-[11px] font-bold transition-colors whitespace-nowrap ${
                lang === 'bn' ? 'bg-slate-900 text-[#ffffff] dark:bg-[#E21B70]' : 'text-slate-600'
              }`}
            >
              বাংলা
            </button>
          </div>

          <a
            href={fiverrUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-fiverr-glow inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-bold text-[#ffffff] whitespace-nowrap shrink-0"
          >
            <span>Fiverr</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 hover:border-[#E21B70] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <nav
            aria-label="Mobile section links"
            className="relative z-10 w-72 max-w-[82vw] h-full bg-white border-r border-slate-200 p-5 flex flex-col justify-between shadow-2xl"
          >
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200/80">
                <div className="flex items-center gap-2.5">
                  {!avatarFailed && portraitUrl ? (
                    <img
                      src={portraitUrl}
                      alt="Rakib Hossain"
                      onError={() => setAvatarFailed(true)}
                      className="h-9 w-9 rounded-lg object-cover object-top ring-1 ring-slate-200 dark:ring-slate-700/80"
                    />
                  ) : (
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-xs font-extrabold text-white">
                      RH
                    </span>
                  )}
                  <div className="leading-tight">
                    <span className="block font-display text-base font-extrabold text-slate-950">
                      RAKIB<span className="text-[#E21B70]">.</span>
                    </span>
                    <span className="block text-[10px] text-slate-500">
                      {isBn ? 'ওয়েব ও WordPress' : 'Web & WordPress'}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-slate-950"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex flex-col gap-1">
                {NAV_ITEMS.map((item, idx) => {
                  const Icon = SECTION_ICONS[item.id];
                  const accent = SECTION_ACCENTS[item.id];
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      style={
                        {
                          '--nav-g1': accent.g1,
                          '--nav-g2': accent.g2,
                          '--nav-glow': accent.glow,
                          '--laser-1': accent.l1,
                          '--laser-2': accent.l2,
                          '--laser-3': accent.l3,
                          '--laser-delay': `${-idx * 0.55}s`,
                        } as React.CSSProperties
                      }
                      className={`nav-pro-btn group flex h-11 w-full items-center justify-between rounded-[10px] text-left ${
                        isActive ? 'nav-pro-btn--active' : ''
                      }`}
                    >
                      <span className="nav-pro-inner flex h-full w-full items-center justify-between px-3">
                        <span className="flex items-center gap-3">
                          <Icon className="nav-pro-icon h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                          <span className="nav-pro-label text-sm font-medium whitespace-nowrap">
                            {getNavLabel(item.id)}
                          </span>
                        </span>
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full"
                            style={{ backgroundColor: accent.g1 }}
                          />
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 border-t border-slate-200/80 pt-4">
              <a
                href={fiverrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-fiverr-glow flex h-10 w-full items-center justify-center gap-2 rounded-[10px] px-4 text-xs font-bold text-[#ffffff]"
              >
                <span>{t.visitFiverr}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                data-testid="open-admin-mobile-btn"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAdminOpen(true);
                }}
                className="btn-admin-pro flex h-10 w-full items-center justify-center gap-2 rounded-[10px] text-xs font-semibold"
              >
                <span className="btn-admin-pro-inner flex h-full w-full items-center justify-center gap-2 px-3">
                  <ShieldCheck className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  <span>{t.backendAdminBtn}</span>
                </span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
