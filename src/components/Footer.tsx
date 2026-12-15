import { ExternalLink, Lock } from 'lucide-react';
import { NAV_ITEMS, SectionId } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import { useCms } from '../context/CmsContext';

interface FooterProps {
  onNavigate: (sectionId: SectionId) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const { t } = useLanguage();
  const { config, setAdminOpen } = useCms();

  return (
    <footer className="bg-slate-50 border-t border-slate-200 py-10 px-6 sm:px-10 lg:px-14">
      <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="text-center md:text-left space-y-1">
          <p className="font-display text-base font-bold text-slate-950">
            RAKIB<span className="text-[#E21B70]">.</span>{' '}
            <span className="text-xs font-normal text-slate-600">— {t.footer.tagline}</span>
          </p>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} {config.contactInfo.fullName}. {config.contactInfo.address} ·{' '}
            {t.footer.rights}
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-5">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="text-xs font-medium text-slate-600 hover:text-[#E21B70] transition-colors whitespace-nowrap"
            >
              {t.nav[item.id]}
            </button>
          ))}
        </nav>

        <div className="flex flex-wrap items-center justify-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => setAdminOpen(true)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#E21B70] transition-colors whitespace-nowrap"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.backendAdminBtn}</span>
          </button>

          <a
            href={config.hero.fiverrUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C4145F] hover:underline whitespace-nowrap shrink-0"
          >
            <span>{t.hireOnFiverr}</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
