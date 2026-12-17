import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Check, Clock, ExternalLink, RefreshCw } from 'lucide-react';
import { FIVERR_PROFILE_URL, FiverrGig, GigTierKey } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import { useCms } from '../context/CmsContext';
import ResponsiveCardSlider from './ResponsiveCardSlider';
import {
  SelectedPackageSnapshot,
  buildPackageInquiryPrefill,
  formatDeliveryLabel,
  formatUsdPrice,
  getGigTierDetails,
} from '../utils/portfolioLogic';

interface ServicePackagesGridProps {
  onSelectPackage: (
    serviceTitle: string,
    budgetLabel: string,
    messageText: string,
    packageDetails: SelectedPackageSnapshot
  ) => void;
}

const TIER_ORDER: GigTierKey[] = ['basic', 'standard', 'premium'];

export default function ServicePackagesGrid({ onSelectPackage }: ServicePackagesGridProps) {
  const { lang, t } = useLanguage();
  const { config } = useCms();

  const packageTracks = config.fiverrGigs;
  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    packageTracks[0]?.id ?? 'gig-responsive-wp'
  );

  useEffect(() => {
    if (packageTracks.length > 0 && !packageTracks.some((g) => g.id === selectedTrackId)) {
      setSelectedTrackId(packageTracks[0].id);
    }
  }, [packageTracks, selectedTrackId]);

  if (packageTracks.length === 0) return null;

  const activeGig: FiverrGig =
    packageTracks.find((g) => g.id === selectedTrackId) ?? packageTracks[0];

  const handleChooseTier = (tierKey: GigTierKey) => {
    const prefill = buildPackageInquiryPrefill(activeGig, tierKey, lang);
    onSelectPackage(prefill.service, prefill.budget, prefill.message, prefill.packageDetails);
  };

  return (
    <div
      id="service-packages"
      data-testid="service-packages-section"
      className="scroll-mt-24 space-y-10 pt-4"
    >
      {/* Packages Editorial Header */}
      <motion.div
        initial={{ opacity: 0.75, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="text-center max-w-3xl mx-auto space-y-3"
      >
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E21B70]">
          {t.services.packagesKicker}
        </p>
        <h3 className="font-display text-2xl sm:text-3xl lg:text-[36px] font-bold leading-tight text-slate-950 [text-wrap:balance]">
          {t.services.packagesHeading}
        </h3>
        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          {t.services.packagesSubtitle}
        </p>
      </motion.div>

      {/* Segmented Category Track Tabs */}
      <div className="flex justify-center">
        <div
          role="tablist"
          aria-label="Service package categories"
          className="inline-flex flex-wrap items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1.5"
        >
          {packageTracks.map((gig) => {
            const isSelected = gig.id === activeGig.id;
            const shortLabel = t.services.packageTracks[gig.id] ?? gig.badgeTag ?? gig.title;
            return (
              <button
                key={gig.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                data-testid={`package-track-${gig.id}`}
                onClick={() => setSelectedTrackId(gig.id)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] ${
                  isSelected
                    ? 'bg-[#E21B70] text-white font-bold shadow-xs'
                    : 'text-slate-700 font-semibold hover:text-slate-950 hover:bg-white'
                }`}
              >
                {shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3-Column Side-by-Side Pricing Cards on Desktop; Swipeable Slider on Mobile & Tablet */}
      <motion.div
        key={activeGig.id}
        initial={{ opacity: 0.6, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      >
        <ResponsiveCardSlider
          itemsCount={TIER_ORDER.length}
          ariaLabel="Website service pricing packages"
          desktopGridClass="lg:grid lg:grid-cols-3 lg:gap-6 items-stretch"
          resetKey={activeGig.id}
          testId="service-packages-slider"
        >
        {TIER_ORDER.map((tierKey, idx) => {
          const tier = getGigTierDetails(activeGig, tierKey);
          const isStandard = tierKey === 'standard';
          const isPremium = tierKey === 'premium';
          const localizedTierName = t.portfolio.tierLabels[tierKey] ?? tier.label;
          const hasDistinctHeadline =
            tier.headline.trim().length > 0 &&
            tier.headline.trim().toLowerCase() !== tier.label.trim().toLowerCase();

          return (
            <motion.article
              key={`${activeGig.id}-${tierKey}`}
              data-testid={`service-package-card-${tierKey}`}
              initial={{ opacity: 0.7, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.22,
                delay: idx * 0.03,
                ease: [0.16, 1, 0.3, 1],
              }}
              whileHover={{ y: -4 }}
                className={`snap-start shrink-0 w-[88%] sm:w-[68%] md:w-[50%] lg:w-auto flex flex-col rounded-2xl transition-shadow duration-200 edge-lighting-card ${
                  isStandard
                    ? 'border border-[#E21B70] bg-white shadow-lg shadow-[#E21B70]/10 hover:shadow-xl hover:shadow-[#E21B70]/15 edge-lighting-card-featured'
                    : isPremium
                      ? 'border border-slate-200 bg-slate-50/75 shadow-xs hover:shadow-lg hover:border-slate-300 edge-lighting-card-soft'
                      : 'border border-slate-200 bg-white shadow-xs hover:shadow-lg hover:border-slate-300'
                }`}
              >
                <div className="flex flex-1 flex-col justify-between overflow-hidden rounded-[calc(1rem-1px)]">
                {/* Integrated Top Architectural Strip (Zero Floating Pills) */}
                {isStandard ? (
                  <div className="bg-[#E21B70] text-white px-7 py-2.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.16em]">
                    <span>{t.services.mostPopular}</span>
                    <span className="tabular-nums">02 · {t.services.recommendedBadge}</span>
                  </div>
                ) : isPremium ? (
                  <div className="bg-slate-950 text-white px-7 py-2.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.16em]">
                    <span>{t.services.fullScaleLabel}</span>
                    <span className="tabular-nums">03 · {t.services.allInOneBadge}</span>
                  </div>
                ) : (
                  <div className="bg-slate-100 text-slate-600 border-b border-slate-200/80 px-7 py-2.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.16em]">
                    <span>{t.services.starterLabel}</span>
                    <span className="tabular-nums">01 · {t.services.essentialBadge}</span>
                  </div>
                )}

                {/* Card Body */}
                <div className="p-7 flex-1 flex flex-col">
                  <h4
                    className={`font-display text-lg font-extrabold tracking-tight ${
                      isStandard ? 'text-[#C4145F]' : 'text-slate-950'
                    }`}
                  >
                    {localizedTierName}
                  </h4>

                  {/* Bold Tabular Price Display */}
                  <div className="mt-3.5 flex items-baseline gap-2">
                    <span
                      data-testid={`service-package-price-${tierKey}`}
                      className={`font-display text-4xl sm:text-[42px] font-extrabold leading-none tabular-nums ${
                        isStandard ? 'text-[#E21B70]' : 'text-slate-950'
                      }`}
                    >
                      {formatUsdPrice(tier.price)}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {t.services.perProject}
                    </span>
                  </div>

                  {hasDistinctHeadline && (
                    <p className="mt-3 text-xs font-bold uppercase tracking-wider text-slate-800">
                      {tier.headline}
                    </p>
                  )}

                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{tier.summary}</p>

                  {/* Delivery & Revisions Bar */}
                  <div className="mt-5 py-3 border-y border-slate-200/80 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[#E21B70]" aria-hidden="true" />
                      <span>{formatDeliveryLabel(tier.deliveryDays, lang)}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <RefreshCw className="h-3.5 w-3.5 text-[#E21B70]" aria-hidden="true" />
                      <span>{t.portfolio.revisionsLabel}</span>
                    </span>
                  </div>

                  {/* Full Scannable Feature Checklist */}
                  <div className="mt-5 space-y-3 flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                      {t.services.includedLabel}
                    </p>
                    <ul className="space-y-2.5 text-sm text-slate-700">
                      {tier.included.map((item) => (
                        <li key={item} className="flex items-start gap-2.5">
                          <Check
                            className="h-4 w-4 mt-0.5 shrink-0 text-[#E21B70] stroke-[2.5]"
                            aria-hidden="true"
                          />
                          <span className="leading-snug">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Bottom Aligned Action Buttons */}
                <div className="px-7 pb-7 pt-2 space-y-2.5">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    data-testid={`choose-package-${tierKey}`}
                    onClick={() => handleChooseTier(tierKey)}
                    className={`w-full inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] ${
                      isStandard
                        ? 'bg-[#E21B70] text-white hover:bg-[#C4145F] shadow-sm'
                        : isPremium
                          ? 'bg-slate-950 text-white hover:bg-[#E21B70]'
                          : 'border border-slate-300 bg-white text-slate-900 hover:border-[#E21B70] hover:text-[#C4145F] hover:bg-[#FDF2F7]/40'
                    }`}
                  >
                    <span>
                      {t.services.chooseTierPrefix} {localizedTierName} — {formatUsdPrice(tier.price)}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </motion.button>

                  <a
                    href={
                      activeGig.fiverrUrl === FIVERR_PROFILE_URL
                        ? config.hero.fiverrUrl
                        : activeGig.fiverrUrl
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold text-slate-500 hover:text-[#C4145F] transition-colors whitespace-nowrap"
                  >
                    <span>{t.services.orderFiverrShort}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
                </div>
              </motion.article>
            );
          })}
        </ResponsiveCardSlider>
      </motion.div>

      {/* Bottom Assurance & Budget Estimator Link Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-6 py-4 text-xs text-slate-600 edge-lighting-card edge-lighting-card-soft">
        <span>{t.services.packageAssurance}</span>
        <a
          href="#estimator"
          className="inline-flex items-center gap-1.5 font-bold text-[#C4145F] hover:underline whitespace-nowrap shrink-0"
        >
          <span>{t.services.openEstimatorLink}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
