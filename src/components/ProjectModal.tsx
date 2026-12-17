import { useEffect } from 'react';
import { CheckCircle2, ExternalLink, X } from 'lucide-react';
import { PortfolioProject } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import StudioMockupFrame from './StudioMockupFrame';

interface ProjectModalProps {
  project: PortfolioProject | null;
  onClose: () => void;
  onInquireProject: (project: PortfolioProject) => void;
}

export default function ProjectModal({ project, onClose, onInquireProject }: ProjectModalProps) {
  const { lang, t } = useLanguage();

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-200 bg-white text-slate-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-slate-200 bg-white/95 backdrop-blur px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-[#C4145F]">
                {t.portfolio.categories[project.category]}
              </span>
              <span aria-hidden="true">·</span>
              <span>{project.client}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{project.year}</span>
            </div>
            <h3
              id="project-modal-title"
              className="mt-1 font-display text-lg sm:text-xl font-bold text-slate-950 truncate"
            >
              {project.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.portfolio.modal.closeDetails}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="rounded-lg border border-slate-200 bg-slate-100 aspect-[16/10] edge-lighting-image">
            <div className="h-full w-full overflow-hidden rounded-[inherit]">
              {project.imageUrl && project.id === 'proj-clientvault-app' ? (
                <StudioMockupFrame
                  imageUrl={project.imageUrl}
                  alt={project.title}
                  domainLabel="client-vault-lestest-1.vercel.app"
                />
              ) : project.imageUrl ? (
                <img
                  src={project.imageUrl}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full p-6 sm:p-8 bg-gradient-to-br from-[#3B0A22] via-[#140F1C] to-slate-900 flex flex-col justify-between">
                  <div className="flex items-center justify-between text-xs text-pink-200 font-mono">
                    <span>WILDGUARD FOUNDATION</span>
                    <span>ELEMENTOR PRO · FIGMA TO WP</span>
                  </div>
                  <div className="space-y-3 max-w-lg">
                    <p className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
                      Protecting Endangered Habitats Through Digital Storytelling
                    </p>
                    <p className="text-sm text-slate-300">
                      Custom WordPress campaign hub featuring interactive impact metrics, recurring
                      donor checkout, and 98/100 mobile Lighthouse performance.
                    </p>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-300">
                    <span className="rounded bg-[#E21B70] px-3 py-1.5 font-bold text-white">
                      Donate Now
                    </span>
                    <span>+4.8% Conversion Rate</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7 space-y-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#C4145F]">
                  {t.portfolio.modal.overview}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{project.summary}</p>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#C4145F]">
                  {t.portfolio.modal.outcomes}
                </h4>
                <ul className="mt-2.5 space-y-2">
                  {project.outcomes.map((outcome) => (
                    <li key={outcome} className="flex items-start gap-2.5 text-sm text-slate-800">
                      <CheckCircle2
                        className="h-4 w-4 mt-0.5 shrink-0 text-[#E21B70]"
                        aria-hidden="true"
                      />
                      <span>{outcome}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="md:col-span-5 space-y-5 rounded-lg border border-slate-200 bg-slate-50 p-5">
              <div className="rounded-md border border-slate-200 bg-white p-3.5 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {t.portfolio.modal.impactHeading}
                </p>
                <p className="text-xs font-semibold text-slate-900">
                  {project.beforeAfter.metricLabel}
                </p>
                <div className="grid grid-cols-2 gap-2 pt-1 text-xs tabular-nums">
                  <div className="rounded bg-slate-100 px-2.5 py-1.5">
                    <span className="block text-[10px] font-semibold uppercase text-slate-500">
                      {t.portfolio.modal.beforeLabel}
                    </span>
                    <span className="font-mono font-semibold text-slate-700">
                      {project.beforeAfter.beforeValue}
                    </span>
                  </div>
                  <div className="rounded bg-[#FDF2F7] px-2.5 py-1.5">
                    <span className="block text-[10px] font-semibold uppercase text-[#C4145F]">
                      {t.portfolio.modal.afterLabel}
                    </span>
                    <span className="font-mono font-bold text-[#C4145F]">
                      {project.beforeAfter.afterValue}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t.portfolio.modal.measuredSpeed}
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-[#C4145F] tabular-nums">
                  {project.loadSpeed}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t.portfolio.modal.techStack}
                </p>
                <p className="mt-1.5 text-sm text-slate-800 leading-relaxed">
                  {project.stack.join(' · ')}
                </p>
              </div>

              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() => onInquireProject(project)}
                  className="w-full rounded-md bg-[#E21B70] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#C4145F] transition-colors"
                >
                  {t.portfolio.modal.requestSimilar}
                </button>
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid="project-modal-live-link"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors"
                >
                  <span>
                    {project.liveUrl.toLowerCase().includes('fiverr.com')
                      ? t.portfolio.modal.orderFiverr
                      : lang === 'bn'
                        ? 'লাইভ ওয়েবসাইট দেখুন'
                        : 'Visit Live Website'}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
