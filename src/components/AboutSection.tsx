import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Download, ExternalLink, Monitor, Smartphone, Tablet } from 'lucide-react';
import { SectionId } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import { useCms } from '../context/CmsContext';
import { resolveDisplayValue } from '../utils/cmsLogic';

interface AboutSectionProps {
  onNavigate: (sectionId: SectionId) => void;
}

type ViewportPreview = 'desktop' | 'tablet' | 'mobile';

export default function AboutSection({ onNavigate }: AboutSectionProps) {
  const { t, lang } = useLanguage();
  const { config, defaultConfig } = useCms();
  const [viewportMode, setViewportMode] = useState<ViewportPreview>('desktop');
  const showcaseImage =
    config.projects[0]?.imageUrl ?? '/assets/aistudio/wordpress-website_3e5e4532.jpg';

  const heading = resolveDisplayValue(defaultConfig.about.heading, t.about.heading, config.about.heading);
  const ambitionTitle = resolveDisplayValue(
    defaultConfig.about.ambitionTitle,
    t.about.ambitionTitle,
    config.about.ambitionTitle
  );
  const paragraph1 = resolveDisplayValue(
    defaultConfig.about.paragraph1,
    t.about.paragraph1,
    config.about.paragraph1
  );
  const paragraph2 = resolveDisplayValue(
    defaultConfig.about.paragraph2,
    t.about.paragraph2,
    config.about.paragraph2
  );
  const yearsBadge = resolveDisplayValue(
    defaultConfig.about.yearsBadge,
    lang === 'bn' ? '৫+ বছর' : '5+ Years',
    config.about.yearsBadge
  );
  const websitesBadge = resolveDisplayValue(
    defaultConfig.about.websitesBadge,
    lang === 'bn' ? '১২০+' : '120+',
    config.about.websitesBadge
  );
  const ratingBadge = resolveDisplayValue(
    defaultConfig.about.ratingBadge,
    lang === 'bn' ? '৫.০ ★' : '5.0 ★',
    config.about.ratingBadge
  );

  const frameWidthClass =
    viewportMode === 'desktop'
      ? 'w-full'
      : viewportMode === 'tablet'
        ? 'w-[74%]'
        : 'w-[48%]';

  return (
    <section
      id="about"
      className="relative bg-white py-20 lg:py-24 px-6 sm:px-10 lg:px-14 border-t border-slate-200"
    >
      <div className="mx-auto max-w-6xl space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl space-y-3"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E21B70]">
            {t.about.kicker}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-slate-950 [text-wrap:balance]">
            {heading}
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: My Ambition + CV Download */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-between space-y-6 bg-slate-50 border border-slate-200 rounded-xl p-7 sm:p-8 shadow-sm edge-lighting-card edge-lighting-card-soft"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-2xl font-bold text-slate-950">
                  {ambitionTitle}
                </h3>
                <span className="text-xs font-mono font-semibold text-[#C4145F]">
                  {config.contactInfo.brandName}
                </span>
              </div>

              <p className="text-slate-700 leading-relaxed text-[15px]">{paragraph1}</p>
              <p className="text-slate-600 leading-relaxed text-[15px]">{paragraph2}</p>
            </div>

            <div className="space-y-5 pt-4 border-t border-slate-200">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-700 tabular-nums">
                <span>
                  <strong className="text-[#C4145F] font-bold">{yearsBadge}</strong>{' '}
                  {t.about.yearsLabel}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>
                  <strong className="text-[#C4145F] font-bold">{websitesBadge}</strong>{' '}
                  {t.about.websitesLabel}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>
                  <strong className="text-[#C4145F] font-bold">{ratingBadge}</strong>{' '}
                  {t.about.ratingLabel}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('contact')}
                  className="inline-flex items-center gap-2 rounded-md bg-[#E21B70] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#C4145F] transition-colors whitespace-nowrap shrink-0 shadow-sm"
                >
                  <span>{t.about.startProject}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href={config.about.cvUrl}
                  download="Rakib_Hossain_CV.pdf"
                  className="inline-flex items-center gap-2 rounded-md border border-[#E21B70]/50 bg-white px-4 py-2.5 text-sm font-semibold text-[#C4145F] hover:bg-[#E21B70] hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{t.about.downloadCv}</span>
                </a>

                <a
                  href={config.hero.fiverrUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-slate-700 hover:text-[#E21B70] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{t.about.fiverrProfile}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>

                <a
                  href={
                    config.contactInfo.socials.find((s) =>
                      s.label.toLowerCase().includes('behance')
                    )?.href || 'https://www.behance.net/mdrony202'
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 text-sm font-semibold text-[#1769FF] hover:text-[#0050E0] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Behance</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Interactive WordPress Studio Showcase + Signature Dot Matrix Backdrop */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative pt-6 pr-6 flex items-stretch"
          >
            <div
              aria-hidden="true"
              className="bg-brand-dots absolute top-0 right-0 h-44 w-44 opacity-85"
            />
            <div className="relative z-10 w-full rounded-xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xl flex flex-col justify-between gap-5 edge-lighting-card">
              {/* Interactive Responsive Breakpoint Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#E21B70] font-semibold">
                    {t.about.previewKicker}
                  </p>
                  <p className="font-display text-sm font-bold text-slate-950">
                    {t.about.previewTitle}
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Preview WordPress responsiveness"
                  className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 p-1 gap-1"
                >
                  {(
                    [
                      { id: 'desktop', label: t.about.viewportLabels.desktop, Icon: Monitor },
                      { id: 'tablet', label: t.about.viewportLabels.tablet, Icon: Tablet },
                      { id: 'mobile', label: t.about.viewportLabels.mobile, Icon: Smartphone },
                    ] as const
                  ).map(({ id, label, Icon }) => {
                    const active = viewportMode === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setViewportMode(id)}
                        className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-[#E21B70] text-white shadow-2xs'
                            : 'text-slate-600 hover:text-slate-950'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Resizable Device Preview Frame */}
              <div className="flex-1 flex items-center justify-center rounded-lg bg-slate-100 border border-slate-200 p-4 min-h-[230px]">
                <div
                  className={`${frameWidthClass} transition-all duration-300 rounded-md border border-slate-300 bg-white shadow-md edge-lighting-image`}
                >
                  <div className="overflow-hidden rounded-[inherit]">
                    <div className="flex items-center justify-between bg-slate-50 px-3 py-1.5 border-b border-slate-200">
                      <span className="text-[10px] font-mono text-slate-600">
                        {t.about.viewportWidthLabels[viewportMode]}
                      </span>
                      <span className="text-[10px] font-mono font-semibold text-[#C4145F]">
                        {t.about.speedBadge}
                      </span>
                    </div>
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <img
                        src={showcaseImage}
                        alt="Responsive WordPress business website preview crafted in Elementor Pro"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-500 text-center">{t.about.techSummary}</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
