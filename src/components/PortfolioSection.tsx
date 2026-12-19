import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Eye,
  Maximize2,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  FIVERR_PROFILE_URL,
  FiverrGig,
  GigTierKey,
  MARQUEE_KEYWORDS,
  PORTFOLIO_CATEGORIES,
  PortfolioCategory,
  PortfolioProject,
} from '../data/portfolioData';
import StudioMockupFrame from './StudioMockupFrame';
import {
  SelectedPackageSnapshot,
  buildPackageInquiryPrefill,
  filterPortfolioProjects,
  formatDeliveryLabel,
  formatUsdPrice,
  getGigTierDetails,
} from '../utils/portfolioLogic';
import { useLanguage } from '../context/LanguageContext';
import { useCms } from '../context/CmsContext';
import ResponsiveCardSlider from './ResponsiveCardSlider';

interface PortfolioSectionProps {
  onOpenProject: (project: PortfolioProject) => void;
  onInquireGig: (
    serviceTitle: string,
    budgetLabel: string,
    messageText: string,
    packageDetails: SelectedPackageSnapshot
  ) => void;
}

export default function PortfolioSection({
  onOpenProject,
  onInquireGig,
}: PortfolioSectionProps) {
  const { lang, t } = useLanguage();
  const { config } = useCms();
  const [selectedCategory, setSelectedCategory] = useState<PortfolioCategory>('All');
  const [previewGig, setPreviewGig] = useState<FiverrGig | null>(null);

  const [selectedTiers, setSelectedTiers] = useState<Record<string, GigTierKey>>({
    'gig-responsive-wp': 'standard',
    'gig-landing-page': 'basic',
    'gig-ecommerce': 'standard',
    'gig-restaurant': 'basic',
  });
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!previewGig) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewGig(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewGig]);

  const filteredProjects = filterPortfolioProjects(config.projects, selectedCategory);

  const handleTierChange = (gigId: string, tier: GigTierKey) => {
    setSelectedTiers((prev) => ({ ...prev, [gigId]: tier }));
  };

  const toggleAccordion = (gigId: string) => {
    setOpenAccordions((prev) => ({ ...prev, [gigId]: !prev[gigId] }));
  };

  return (
    <section
      id="portfolio"
      className="bg-white pt-20 lg:pt-24 pb-16 border-t border-slate-200"
    >
      {/* Part A: MY RECENT PORTFOLIO */}
      <div className="mx-auto max-w-6xl px-6 sm:px-10 lg:px-14 space-y-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-2xl space-y-3"
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E21B70]">
              {t.portfolio.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-slate-950 [text-wrap:balance]">
              {t.portfolio.heading}
            </h2>
          </motion.div>

          {/* Interactive Portfolio Filter Controls */}
          <div
            role="group"
            aria-label="Filter portfolio projects by category"
            className="flex flex-wrap items-center gap-1.5 rounded-lg bg-slate-100 border border-slate-200 p-1.5"
          >
            {PORTFOLIO_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={active}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#E21B70] text-white shadow-xs'
                      : 'text-slate-700 hover:text-slate-950 hover:bg-white'
                  }`}
                >
                  {t.portfolio.categories[category]}
                </button>
              );
            })}
          </div>
        </div>

        {/* Portfolio Grid on Desktop; Swipeable Slider on Mobile & Tablet */}
        <ResponsiveCardSlider
          itemsCount={filteredProjects.length}
          ariaLabel="Featured portfolio projects"
          desktopGridClass="lg:grid lg:grid-cols-6 lg:gap-6"
          resetKey={selectedCategory}
          testId="portfolio-projects-slider"
        >
          {filteredProjects.map((project, index) => {
            const total = filteredProjects.length;
            let isTwoColCard = false;
            if (total <= 2 || total === 4 || total === 6) {
              isTwoColCard = true;
            } else if (total % 3 === 1) {
              isTwoColCard = index < 2 || index >= total - 2;
            } else if (total % 3 === 2) {
              isTwoColCard = index < 2;
            }
            const spanClass = isTwoColCard ? 'lg:col-span-3' : 'lg:col-span-2';

            return (
              <motion.button
                key={project.id}
                type="button"
                initial={{ opacity: 0.75, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  duration: 0.25,
                  delay: Math.min(index * 0.04, 0.16),
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.99 }}
                onClick={() => onOpenProject(project)}
                className={`snap-start shrink-0 w-[88%] sm:w-[68%] md:w-[50%] lg:w-auto ${spanClass} group relative text-left rounded-xl border border-slate-200 bg-white shadow-xs hover:border-[#E21B70]/60 hover:shadow-lg transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] edge-lighting-card`}
              >
                <div className="w-full overflow-hidden rounded-[calc(0.75rem-1px)]">
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  {project.imageUrl && project.id === 'proj-clientvault-app' ? (
                    <div className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]">
                      <StudioMockupFrame
                        imageUrl={project.imageUrl}
                        alt={project.title}
                        domainLabel="client-vault-lestest-1.vercel.app"
                      />
                    </div>
                  ) : project.imageUrl ? (
                    <img
                      src={project.imageUrl}
                      alt={project.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="h-full w-full p-5 pb-16 bg-gradient-to-br from-[#3B0A22] via-[#17121E] to-slate-900 flex flex-col justify-start gap-2.5 transition-transform duration-300 group-hover:scale-[1.02]">
                      <div className="flex items-center justify-between text-[11px] font-mono text-pink-200">
                        <span>WILDGUARD.ORG</span>
                        <span>4.8% CVR · 98 PAGESPEED</span>
                      </div>
                      <div className="space-y-1">
                        <p className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                          Nature Conservation &amp; Donor Campaign
                        </p>
                        <p className="text-xs text-slate-300 line-clamp-2">
                          Figma-to-WordPress Elementor Pro build with recurring donations.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

                  <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FF4D94]">
                        {t.portfolio.categories[project.category]} · {project.year}
                      </p>
                      <h3 className="font-display text-base font-bold text-white line-clamp-1">
                        {project.title}
                      </h3>
                    </div>
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E21B70] text-white transition-transform duration-200 group-hover:scale-110">
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>

                <div className="px-4 py-3 flex items-center justify-between gap-3 text-xs text-slate-600 border-t border-slate-200">
                  <span className="truncate">{project.client}</span>
                  <span className="font-mono font-semibold text-[#C4145F] tabular-nums whitespace-nowrap shrink-0">
                    {project.loadSpeed}
                  </span>
                </div>
                </div>
              </motion.button>
            );
          })}
        </ResponsiveCardSlider>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-5 py-4 edge-lighting-card edge-lighting-card-soft">
          <p className="text-xs sm:text-sm text-slate-700">
            <strong className="text-slate-950">Behance Showcase:</strong> Explore additional UI/UX,
            landing page &amp; WordPress case studies directly on Behance.
          </p>
          <a
            href={
              config.contactInfo.socials.find((s) => s.label.toLowerCase().includes('behance'))
                ?.href || 'https://www.behance.net/mdrony202'
            }
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-[#1769FF] px-4 py-2 text-xs font-bold text-white hover:bg-[#0050E0] transition-colors whitespace-nowrap shrink-0"
          >
            <span>View Behance Profile</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Part B: Full-Width Brand Outlined-Text Marquee Ribbon */}
      <div
        aria-hidden="true"
        className="mt-20 w-full overflow-hidden bg-[#E21B70] py-5 sm:py-6 border-y border-[#C4145F]"
      >
        <div className="animate-marquee select-none">
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-6 pr-6">
              {MARQUEE_KEYWORDS.map((word) => (
                <span
                  key={`${dup}-${word}`}
                  className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight uppercase whitespace-nowrap flex items-center gap-6"
                >
                  <span className="edge-glitter-text">{word}</span>
                  <span className="edge-glitter-text">*</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Interactive Fiverr Gig Showcase Cards */}
      <div className="mx-auto max-w-6xl px-6 sm:px-10 lg:px-14 pt-16 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E21B70]">
              {t.portfolio.packagesKicker}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-slate-950 [text-wrap:balance]">
              {t.portfolio.packagesHeading}
            </h3>
          </div>
          <p className="text-sm text-slate-600 max-w-md sm:text-right">
            {t.portfolio.packagesSubtitle}
          </p>
        </motion.div>

        <ResponsiveCardSlider
          itemsCount={config.fiverrGigs.filter((gig) => gig.id !== 'gig-custom-coding').length}
          ariaLabel="Featured Fiverr gig packages"
          desktopGridClass="lg:grid lg:grid-cols-2 lg:gap-7 items-stretch"
          testId="fiverr-gigs-slider"
        >
          {config.fiverrGigs
            .filter((gig) => gig.id !== 'gig-custom-coding')
            .map((gig, gigIndex) => {
            const activeTierKey = selectedTiers[gig.id] || 'basic';
            const tier = getGigTierDetails(gig, activeTierKey);
            const isAccordionOpen = Boolean(openAccordions[gig.id]);

            return (
              <motion.article
                key={gig.id}
                data-testid={`fiverr-gig-card-${gig.id}`}
                initial={{ opacity: 0.75, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{
                  duration: 0.25,
                  delay: (gigIndex % 2) * 0.05,
                  ease: [0.16, 1, 0.3, 1],
                }}
                whileHover={{ y: -4 }}
                className="snap-start shrink-0 w-[88%] sm:w-[68%] md:w-[50%] lg:w-auto group bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:shadow-slate-200/70 hover:border-slate-300 transition-shadow duration-200 flex flex-col h-full edge-lighting-card"
              >
                <div className="flex flex-1 flex-col overflow-hidden rounded-[calc(1rem-1px)]">
                {/* Media-First Framed Banner */}
                <div className="p-3 pb-0">
                  <button
                    type="button"
                    onClick={() => setPreviewGig(gig)}
                    aria-label={`${t.portfolio.enlargeLabel}: ${gig.title}`}
                    className="group/banner relative block w-full rounded-xl border border-slate-200/80 bg-slate-100 aspect-[16/9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] edge-lighting-image"
                  >
                    <div className="relative h-full w-full overflow-hidden rounded-[inherit]">
                      <img
                        src={gig.previewImageUrl}
                        alt={`${gig.title} Fiverr gig banner`}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover/banner:scale-[1.02]"
                      />
                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/15 via-transparent to-transparent opacity-0 group-hover/banner:opacity-100 transition-opacity" />
                      <span className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 text-slate-900 shadow-sm backdrop-blur-sm group-hover/banner:bg-[#E21B70] group-hover/banner:text-white transition-colors">
                        <Maximize2 className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </button>
                </div>

                {/* Editorial Header */}
                <div className="px-6 pt-5 pb-4 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C4145F] tabular-nums">
                    {String(gigIndex + 1).padStart(2, '0')} · Fiverr Package
                  </p>
                  <h4 className="font-display text-lg sm:text-xl font-bold leading-snug text-slate-950 [text-wrap:balance] sm:min-h-[3.25rem]">
                    {gig.title}
                  </h4>
                </div>

                {/* Segmented Tier Switcher */}
                <div className="px-6">
                  <div
                    role="tablist"
                    aria-label={`${gig.title} pricing tiers`}
                    className="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 border border-slate-200/70"
                  >
                    {(['basic', 'standard', 'premium'] as GigTierKey[]).map((key) => {
                      const isSelected = activeTierKey === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          role="tab"
                          aria-selected={isSelected}
                          onClick={() => handleTierChange(gig.id, key)}
                          className={`inline-flex items-center justify-center text-xs sm:text-sm py-2 px-2.5 rounded-lg transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] ${
                            isSelected
                              ? 'bg-white text-[#C4145F] font-bold shadow-xs'
                              : 'text-slate-600 font-medium hover:text-slate-950'
                          }`}
                        >
                          <span>{t.portfolio.tierLabels[key]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tier Details Body */}
                <div className="px-6 pt-5 pb-6 space-y-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-4">
                    <motion.div
                      key={`${gig.id}-${activeTierKey}`}
                      initial={{ opacity: 0.6, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="space-y-4"
                    >
                      <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-slate-100">
                        <h5 className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-[#C4145F]">
                          {tier.headline}
                        </h5>
                        <span className="font-display text-2xl sm:text-[26px] font-extrabold text-slate-950 tabular-nums shrink-0">
                          {formatUsdPrice(tier.price)}
                        </span>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed">
                        {tier.summary}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-700 tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-[#E21B70]" aria-hidden="true" />
                          <span>{formatDeliveryLabel(tier.deliveryDays, lang)}</span>
                        </span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <RefreshCw className="h-3.5 w-3.5 text-[#E21B70]" aria-hidden="true" />
                          <span>{t.portfolio.revisionsLabel}</span>
                        </span>
                      </div>
                    </motion.div>

                    {/* Clean Included Deliverables Disclosure */}
                    <div className="pt-1 space-y-2.5">
                      <button
                        type="button"
                        onClick={() => toggleAccordion(gig.id)}
                        aria-expanded={isAccordionOpen}
                        className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-2.5 text-left hover:border-slate-300 hover:bg-slate-100/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
                      >
                        <span className="text-xs font-semibold text-slate-800">
                          {t.portfolio.whatsIncluded}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#C4145F] whitespace-nowrap shrink-0">
                          <span>{isAccordionOpen ? t.portfolio.close : t.portfolio.tapHere}</span>
                          {isAccordionOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </span>
                      </button>

                      <AnimatePresence initial={false}>
                        {isAccordionOpen && (
                          <motion.ul
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                            className="rounded-xl bg-slate-50/70 border border-slate-100 px-4 py-3 space-y-2 text-xs sm:text-sm text-slate-700"
                          >
                            {tier.included.map((item) => (
                              <li key={item} className="flex items-start gap-2">
                                <Check
                                  className="h-4 w-4 mt-0.5 shrink-0 text-[#E21B70]"
                                  aria-hidden="true"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Primary Direct Package Order CTA + Secondary Fiverr Link */}
                  <div className="pt-2 space-y-2.5">
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                      data-testid={`portfolio-order-gig-${gig.id}`}
                      onClick={() => {
                        const prefill = buildPackageInquiryPrefill(gig, activeTierKey, lang);
                        onInquireGig(
                          prefill.service,
                          prefill.budget,
                          prefill.message,
                          prefill.packageDetails
                        );
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#E21B70] px-6 py-3 text-sm font-bold text-white hover:bg-[#C4145F] transition-colors shadow-xs whitespace-nowrap"
                    >
                      <span>
                        {lang === 'bn'
                          ? `${t.portfolio.tierLabels[activeTierKey] ?? tier.label} প্যাকেজ অর্ডার করুন — ${formatUsdPrice(tier.price)}`
                          : `Order ${t.portfolio.tierLabels[activeTierKey] ?? tier.label} Package — ${formatUsdPrice(tier.price)}`}
                      </span>
                    </motion.button>

                    <a
                      href={
                        gig.fiverrUrl === FIVERR_PROFILE_URL
                          ? config.hero.fiverrUrl
                          : gig.fiverrUrl
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-600 hover:border-[#E21B70]/50 hover:text-[#C4145F] transition-colors whitespace-nowrap"
                    >
                      <span>{t.portfolio.fiverrGigBtn}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
                </div>
              </motion.article>
            );
          })}
        </ResponsiveCardSlider>
      </div>

      {/* Lightbox Modal for Enlarged Fiverr Gig Banner */}
      <AnimatePresence>
        {previewGig && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="gig-lightbox-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
            onClick={() => setPreviewGig(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-full max-w-4xl rounded-xl border border-slate-200 bg-white overflow-hidden shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-3.5">
                <h4
                  id="gig-lightbox-title"
                  className="font-display text-sm sm:text-base font-bold text-slate-950"
                >
                  {previewGig.title}
                </h4>
                <button
                  type="button"
                  onClick={() => setPreviewGig(null)}
                  aria-label={t.portfolio.close}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="bg-slate-100 p-3 sm:p-5">
                <div className="rounded-lg edge-lighting-image">
                  <div className="overflow-hidden rounded-[inherit]">
                    <img
                      src={previewGig.previewImageUrl}
                      alt={previewGig.title}
                      referrerPolicy="no-referrer"
                      className="w-full max-h-[75vh] object-contain"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
