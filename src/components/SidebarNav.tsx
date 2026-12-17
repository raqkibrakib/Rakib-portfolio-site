import { useState } from 'react';
import {
  Briefcase,
  Building2,
  ExternalLink,
  Home,
  IdCard,
  Menu,
  MessageSquare,
  Paintbrush,
  ShieldCheck,
  X,
} from 'lucide-react';
import { NAV_ITEMS, SectionId } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import { useCms } from '../context/CmsContext';

interface SidebarNavProps {
  activeSection: SectionId;
  onNavigate: (sectionId: SectionId) => void;
}

const SECTION_ICONS: Record<SectionId, typeof Home> = {
  home: Home,
  about: IdCard,
  service: Briefcase,
  skills: Paintbrush,
  portfolio: Building2,
  contact: MessageSquare,
};

export default function SidebarNav({ activeSection, onNavigate }: SidebarNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const { config, setAdminOpen } = useCms();
  const fiverrUrl = config.hero.fiverrUrl;

  const handleSelect = (id: SectionId) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside
        aria-label="Primary portfolio navigation"
        className="hidden lg:flex fixed top-0 left-0 z-40 h-screen w-[250px] flex-col justify-between overflow-y-auto bg-[#FAFAFC] border-r border-slate-200 px-5 py-8"
      >
        <div className="space-y-8">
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
                className={`px-2 py-1 rounded text-[11px] font-bold transition-colors whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-[#E21B70] text-white'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                data-testid="lang-btn-bn"
                onClick={() => setLang('bn')}
                aria-pressed={lang === 'bn'}
                className={`px-2 py-1 rounded text-[11px] font-bold transition-colors whitespace-nowrap ${
                  lang === 'bn'
                    ? 'bg-[#E21B70] text-white'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                বাংলা
              </button>
            </div>
          </div>

          <nav className="flex flex-col gap-3.5" aria-label="Section links">
            {NAV_ITEMS.map((item) => {
              const Icon = SECTION_ICONS[item.id];
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`group flex items-center w-full rounded-md border transition-colors duration-150 text-left overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] ${
                    isActive
                      ? 'border-[#E21B70]/45 bg-[#FDF2F7]'
                      : 'border-slate-200 bg-white hover:border-[#E21B70]/40 hover:bg-[#FDF2F7]/60'
                  }`}
                >
                  <span
                    className={`flex h-12 w-12 shrink-0 items-center justify-center transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#E21B70] text-white'
                        : 'bg-slate-100 text-slate-700 group-hover:bg-[#E21B70] group-hover:text-white'
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span
                    className={`px-4 text-xs font-semibold tracking-[0.1em] whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      isActive
                        ? 'text-[#C4145F]'
                        : 'text-slate-600 group-hover:text-[#C4145F]'
                    }`}
                  >
                    {t.nav[item.id]}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2.5">
          <a
            href={fiverrUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="sidebar-hire-fiverr-btn"
            className="flex w-full items-center justify-center gap-2 rounded-md bg-[#E21B70] px-4 py-2.5 text-xs font-bold tracking-wide text-white hover:bg-[#C4145F] transition-colors whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
          >
            <span>{t.hireOnFiverr}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            data-testid="open-admin-btn"
            onClick={() => setAdminOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-md border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#E21B70]" aria-hidden="true" />
            <span>{t.backendAdminBtn}</span>
          </button>
        </div>
      </aside>

      {/* Mobile / Tablet Compact Header (3 zones, <= 15% height) */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-40 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 flex items-center justify-between gap-2">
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

        <div className="flex items-center gap-2 shrink-0">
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
                lang === 'en' ? 'bg-[#E21B70] text-white' : 'text-slate-600'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLang('bn')}
              aria-pressed={lang === 'bn'}
              className={`px-1.5 py-1 rounded text-[11px] font-bold transition-colors whitespace-nowrap ${
                lang === 'bn' ? 'bg-[#E21B70] text-white' : 'text-slate-600'
              }`}
            >
              বাংলা
            </button>
          </div>

          <a
            href={fiverrUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-md bg-[#E21B70] px-2.5 py-2 text-xs font-bold text-white hover:bg-[#C4145F] transition-colors whitespace-nowrap shrink-0"
          >
            <span>Fiverr</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-800 hover:border-[#E21B70] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <nav
            aria-label="Mobile section links"
            className="relative z-10 w-72 max-w-[82vw] h-full bg-white border-r border-slate-200 p-5 flex flex-col justify-between shadow-2xl"
          >
            <div className="space-y-6">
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

              <div className="flex flex-col gap-3">
                {NAV_ITEMS.map((item) => {
                  const Icon = SECTION_ICONS[item.id];
                  const isActive = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      className={`flex items-center w-full rounded-md border text-left overflow-hidden transition-colors ${
                        isActive
                          ? 'border-[#E21B70]/50 bg-[#FDF2F7]'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center ${
                          isActive ? 'bg-[#E21B70] text-white' : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span
                        className={`px-4 text-xs font-semibold tracking-[0.1em] whitespace-nowrap ${
                          isActive ? 'text-[#C4145F]' : 'text-slate-700'
                        }`}
                      >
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
                className="flex w-full items-center justify-center gap-2 rounded-md bg-[#E21B70] px-4 py-3 text-xs font-bold text-white"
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
                className="flex w-full items-center justify-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800 hover:border-[#E21B70] hover:text-[#E21B70]"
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
