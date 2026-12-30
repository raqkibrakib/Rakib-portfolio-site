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

const SECTION_ACCENTS: Record<
  SectionId,
  { g1: string; g2: string; glow: string; l1: string; l2: string; l3: string }
> = {
  home: { g1: '#e21b70', g2: '#ff5f9e', glow: 'rgba(226, 27, 112, 0.42)', l1: '#ff2e93', l2: '#ffbe0b', l3: '#00e5ff' },
  about: { g1: '#7c3aed', g2: '#c084fc', glow: 'rgba(124, 58, 237, 0.42)', l1: '#8b5cf6', l2: '#ec4899', l3: '#38bdf8' },
  service: { g1: '#0284c7', g2: '#22d3ee', glow: 'rgba(14, 165, 233, 0.42)', l1: '#00e5ff', l2: '#3b82f6', l3: '#34d399' },
  skills: { g1: '#059669', g2: '#34d399', glow: 'rgba(16, 185, 129, 0.42)', l1: '#10b981', l2: '#facc15', l3: '#06b6d4' },
  portfolio: { g1: '#ea580c', g2: '#fbbf24', glow: 'rgba(249, 115, 22, 0.42)', l1: '#f97316', l2: '#f43f5e', l3: '#facc15' },
  contact: { g1: '#db2777', g2: '#6366f1', glow: 'rgba(99, 102, 241, 0.42)', l1: '#e21b70', l2: '#6366f1', l3: '#22d3ee' },
};

export default function SidebarNav({ activeSection, onNavigate, onOpenSearch }: SidebarNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const { config, setAdminOpen } = useCms();
  const fiverrUrl = config.hero.fiverrUrl;

  const darkLabel = lang === 'bn' ? (isDark ? 'লাইট মোড' : 'ডার্ক মোড') : isDark ? 'Light Mode' : 'Dark Mode';
  const darkShortLabel = isDark ? 'Light' : 'Dark';

  const handleSelect = (id: SectionId) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside
        aria-label="Primary portfolio navigation"
        className="hidden lg:flex fixed top-0 left-0 z-40 h-screen w-[250px] flex-col justify-between overflow-y-auto bg-[#FAFAFC] border-r border-slate-200 px-5 py-7 transition-colors duration-300"
      >
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-2 px-1">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                handleSelect('home');
              }}
              className="font-display text-xl font-extrabold tracking-tight text-slate-950 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] rounded"
            >
              RAKIB<span className="text-[#E21B70]">.</span>
            </a>

            <div
              role="group"
              aria-label="Language switcher"
              className="inline-flex items-center rounded-md border border-slate-200 bg-white p-0.5 shrink-0 shadow-2xs"
            >
              <button
                type="button"
                data-testid="lang-btn-en"
                onClick={() => setLang('en')}
                aria-pressed={lang === 'en'}
                className={`px-2 py-1 rounded text-[11px] font-bold transition-all duration-200 whitespace-nowrap cursor-pointer ${
                  lang === 'en'
                    ? 'bg-gradient-to-r from-[#E21B70] to-[#9333EA] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#E21B70] hover:bg-pink-50/70'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                data-testid="lang-btn-bn"
                onClick={() => setLang('bn')}
                aria-pressed={lang === 'bn'}
                className={`px-2 py-1 rounded text-[11px] font-bold transition-all duration-200 whitespace-nowrap cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-gradient-to-r from-[#E21B70] to-[#9333EA] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#E21B70] hover:bg-pink-50/70'
                }`}
              >
                বাংলা
              </button>
            </div>
          </div>

          {/* Full-Site Dark / Light Version Toggle Button */}
          <button
            type="button"
            data-testid="theme-toggle-btn"
            onClick={toggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`theme-toggle-btn group flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-bold transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] ${
              isDark
                ? 'border-cyan-400/45 bg-slate-900 text-cyan-200 hover:border-amber-300/60'
                : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-400/60'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-md transition-all duration-300 ${
                  isDark
                    ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-sm shadow-amber-400/40'
                    : 'bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-white shadow-sm shadow-indigo-500/40'
                }`}
              >
                {isDark ? (
                  <Sun className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45" aria-hidden="true" />
                ) : (
                  <Moon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-rotate-12" aria-hidden="true" />
                )}
              </span>
              <span className="tracking-wide whitespace-nowrap">{darkLabel}</span>
            </span>
            <span
              className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition-colors duration-300 ${
                isDark
                  ? 'bg-gradient-to-r from-cyan-500 to-indigo-500'
                  : 'bg-slate-200 group-hover:bg-indigo-200'
              }`}
              aria-hidden="true"
            >
              <span
                className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${
                  isDark ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </span>
          </button>

          {onOpenSearch && (
            <button
              type="button"
              data-testid="sidebar-search-btn"
              onClick={onOpenSearch}
              className="btn-admin-glow flex w-full items-center justify-between rounded-lg text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
            >
              <span className="inline-flex items-center gap-2">
                <Search className="h-3.5 w-3.5 text-cyan-500" aria-hidden="true" />
                <span>{lang === 'bn' ? 'কুইক সার্চ' : 'Quick Search'}</span>
              </span>
              <kbd className="rounded border border-slate-300 dark:border-slate-600 px-1.5 py-0.5 font-mono text-[10px] opacity-80">
                ⌘K
              </kbd>
            </button>
          )}

          <nav className="flex flex-col gap-3" aria-label="Section links">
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
                  className={`nav-color-btn group flex items-center w-full rounded-lg text-left overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] ${
                    isActive ? 'nav-color-btn--active' : ''
                  }`}
                >
                  <span className="nav-color-icon flex h-11 w-11 shrink-0 items-center justify-center transition-all duration-300">
                    <Icon className="h-[19px] w-[19px] transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
                  </span>
                  <span className="nav-color-label px-3.5 text-xs font-bold tracking-[0.09em] whitespace-nowrap shrink-0 transition-all duration-300">
                    {t.nav[item.id]}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5 pt-4">
          <a
            href={fiverrUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="sidebar-hire-fiverr-btn"
            className="btn-fiverr-glow flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold tracking-wide text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
          >
            <span>{t.hireOnFiverr}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            data-testid="open-admin-btn"
            onClick={() => setAdminOpen(true)}
            className="btn-admin-glow flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#E21B70]" aria-hidden="true" />
            <span>{t.backendAdminBtn}</span>
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet Compact Header (3 zones, <= 15% height) */}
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
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] cursor-pointer"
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
            title={darkShortLabel}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-md border transition-all duration-300 cursor-pointer ${
              isDark
                ? 'border-amber-400/50 bg-slate-900 text-amber-300'
                : 'border-slate-200 bg-slate-50 text-indigo-600'
            }`}
          >
            {isDark ? <Sun className="h-4 w-4" aria-hidden="true" /> : <Moon className="h-4 w-4" aria-hidden="true" />}
          </button>

          <div
            role="group"
            aria-label="Mobile language switcher"
            className="inline-flex items-center rounded-md border border-slate-200 bg-slate-50 p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              className={`px-1.5 py-1 rounded text-[11px] font-bold transition-colors whitespace-nowrap ${
                lang === 'en' ? 'bg-gradient-to-r from-[#E21B70] to-[#9333EA] text-white' : 'text-slate-600'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('bn')}
              aria-pressed={lang === 'bn'}
              className={`px-1.5 py-1 rounded text-[11px] font-bold transition-colors whitespace-nowrap ${
                lang === 'bn' ? 'bg-gradient-to-r from-[#E21B70] to-[#9333EA] text-white' : 'text-slate-600'
              }`}
            >
              বাংলা
            </button>
          </div>

          <a
            href={fiverrUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-fiverr-glow inline-flex items-center gap-1 rounded-md px-2.5 py-2 text-xs font-bold text-white whitespace-nowrap shrink-0"
          >
            <span>Fiverr</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-800 hover:border-[#E21B70] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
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
              <div className="flex items-center justify-between">
                <span className="font-display text-lg font-extrabold text-slate-950">
                  RAKIB<span className="text-[#E21B70]">.</span>
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:text-slate-950"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <button
                type="button"
                onClick={toggleTheme}
                aria-pressed={isDark}
                className={`theme-toggle-btn flex w-full items-center justify-between rounded-lg border px-3 py-2 text-xs font-bold ${
                  isDark
                    ? 'border-cyan-400/45 bg-slate-900 text-cyan-200'
                    : 'border-slate-200 bg-slate-50 text-slate-800'
                }`}
              >
                <span className="flex items-center gap-2">
                  {isDark ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-indigo-600" />}
                  <span>{darkLabel}</span>
                </span>
                <span
                  className={`relative inline-flex h-5 w-9 items-center rounded-full p-0.5 ${
                    isDark ? 'bg-gradient-to-r from-cyan-500 to-indigo-500' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`h-4 w-4 rounded-full bg-white shadow transition-transform duration-300 ${
                      isDark ? 'translate-x-4' : 'translate-x-0'
                    }`}
                  />
                </span>
              </button>

              <div className="flex flex-col gap-3">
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
                      className={`nav-color-btn group flex items-center w-full rounded-lg text-left overflow-hidden ${
                        isActive ? 'nav-color-btn--active' : ''
                      }`}
                    >
                      <span className="nav-color-icon flex h-11 w-11 shrink-0 items-center justify-center transition-all duration-300">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="nav-color-label px-4 text-xs font-bold tracking-[0.09em] whitespace-nowrap">
                        {t.nav[item.id]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2.5">
              <a
                href={fiverrUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-fiverr-glow flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-xs font-bold text-white"
              >
                <span>{t.visitFiverr}</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                data-testid="open-admin-mobile-btn"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAdminOpen(true);
                }}
                className="btn-admin-glow flex w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold"
              >
                <ShieldCheck className="h-4 w-4 text-[#E21B70]" aria-hidden="true" />
                <span>{t.backendAdminBtn}</span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
