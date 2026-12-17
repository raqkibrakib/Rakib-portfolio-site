import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  HelpCircle,
  Minus,
  Plus,
} from 'lucide-react';
import {
  CLIENT_FAQS,
  ESTIMATOR_ADDONS,
  ESTIMATOR_SITE_OPTIONS,
  EstimatorSiteType,
  SPEED_BENCHMARK_METRICS,
} from '../data/portfolioData';
import { calculateProjectEstimate, formatDeliveryLabel, formatUsdPrice } from '../utils/portfolioLogic';
import { useLanguage } from '../context/LanguageContext';
import LottiePlayer from './LottiePlayer';
import { speedGaugeLottie } from '../data/lottieAnimations';
import { useCms } from '../context/CmsContext';

interface InteractiveFeaturesSectionProps {
  onApplyEstimate: (serviceTitle: string, budgetLabel: string, summaryText: string) => void;
}

export default function InteractiveFeaturesSection({
  onApplyEstimate,
}: InteractiveFeaturesSectionProps) {
  const { lang, t } = useLanguage();
  const { config } = useCms();
  const [siteType, setSiteType] = useState<EstimatorSiteType>('business');
  const [pageCount, setPageCount] = useState<number>(5);
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>(['speed-boost']);
  const [speedMode, setSpeedMode] = useState<'before' | 'after'>('after');
  const [openFaqId, setOpenFaqId] = useState<string>(CLIENT_FAQS[0].id);

  const estimate = calculateProjectEstimate({
    siteType,
    pageCount,
    selectedAddonIds,
  });

  const handleSiteChange = (nextType: EstimatorSiteType) => {
    setSiteType(nextType);
    const matching = ESTIMATOR_SITE_OPTIONS.find((opt) => opt.id === nextType);
    if (matching) {
      setPageCount(matching.includedPages);
    }
  };

  const toggleAddon = (addonId: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const activeSiteLocalized = t.estimator.siteOptions[siteType];
  const localizedAddonLabels = ESTIMATOR_ADDONS.filter((addon) =>
    selectedAddonIds.includes(addon.id)
  ).map((addon) => t.estimator.addons[addon.id]?.label ?? addon.label);

  return (
    <section
      id="estimator"
      aria-labelledby="estimator-heading"
      className="bg-white py-20 lg:py-24 px-6 sm:px-10 lg:px-14 border-t border-slate-200"
    >
      <div className="mx-auto max-w-6xl space-y-16">
        {/* Part 1: Interactive WordPress Project Cost & Timeline Estimator */}
        <div className="space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-3xl space-y-3"
          >
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E21B70]">
              {t.estimator.kicker}
            </p>
            <h2
              id="estimator-heading"
              className="font-display text-3xl sm:text-4xl lg:text-[40px] font-bold leading-tight text-slate-950 [text-wrap:balance]"
            >
              {t.estimator.heading}
            </h2>
            <p className="text-sm sm:text-base text-slate-600">{t.estimator.subtitle}</p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Configuration Panel */}
            <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8 space-y-7 shadow-xs edge-lighting-card edge-lighting-card-soft">
              {/* Step 1: Site Type */}
              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  {t.estimator.step1}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ESTIMATOR_SITE_OPTIONS.map((option) => {
                    const isSelected = siteType === option.id;
                    const localizedOpt = t.estimator.siteOptions[option.id];
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => handleSiteChange(option.id)}
                        aria-pressed={isSelected}
                        className={`text-left rounded-lg border p-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] ${
                          isSelected
                            ? 'border-[#E21B70] bg-[#FDF2F7]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-slate-950">
                            {localizedOpt ? localizedOpt.label : option.label}
                          </span>
                          <span className="font-mono text-xs font-bold text-[#C4145F] tabular-nums">
                            {t.estimator.fromPrefix} {formatUsdPrice(option.basePrice)}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                          {localizedOpt ? localizedOpt.summary : option.summary}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Pages Count */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between gap-3">
                  <label
                    htmlFor="estimator-pages-range"
                    className="text-xs font-bold uppercase tracking-wider text-slate-700"
                  >
                    {t.estimator.step2}
                  </label>
                  <div className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white p-1">
                    <button
                      type="button"
                      onClick={() => setPageCount((prev) => Math.max(1, prev - 1))}
                      aria-label="Decrease page count"
                      className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span
                      data-testid="estimator-page-count"
                      className="w-16 text-center font-mono text-sm font-bold text-[#C4145F] tabular-nums"
                    >
                      {pageCount}{' '}
                      {pageCount === 1 ? t.estimator.pageSingular : t.estimator.pagePlural}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPageCount((prev) => Math.min(20, prev + 1))}
                      aria-label="Increase page count"
                      className="inline-flex h-7 w-7 items-center justify-center rounded text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <input
                  id="estimator-pages-range"
                  type="range"
                  min={1}
                  max={20}
                  value={pageCount}
                  onChange={(e) => setPageCount(Number(e.target.value))}
                  className="w-full accent-[#E21B70] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] font-mono text-slate-500 tabular-nums">
                  <span>1 {t.estimator.pageSingular}</span>
                  <span>10 {t.estimator.pagePlural}</span>
                  <span>20 {t.estimator.pagePlural}</span>
                </div>
              </div>

              {/* Step 3: Optional Add-ons */}
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  {t.estimator.step3}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ESTIMATOR_ADDONS.map((addon) => {
                    const checked = selectedAddonIds.includes(addon.id);
                    const localizedAddon = t.estimator.addons[addon.id];
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        onClick={() => toggleAddon(addon.id)}
                        aria-pressed={checked}
                        className={`flex items-start gap-3 text-left rounded-lg border p-3.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] ${
                          checked
                            ? 'border-[#E21B70]/75 bg-[#FDF2F7]'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                            checked
                              ? 'border-[#E21B70] bg-[#E21B70] text-white'
                              : 'border-slate-300 bg-white text-transparent'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-950 truncate">
                              {localizedAddon ? localizedAddon.label : addon.label}
                            </span>
                            <span className="font-mono text-xs font-semibold text-[#C4145F] tabular-nums shrink-0">
                              +{formatUsdPrice(addon.price)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-slate-600 leading-snug">
                            {localizedAddon ? localizedAddon.description : addon.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Live Summary Panel */}
            <div className="lg:col-span-5 rounded-xl border border-[#E21B70]/50 bg-slate-50 p-6 sm:p-8 space-y-6 shadow-sm edge-lighting-card edge-lighting-card-soft edge-lighting-card-featured">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#E21B70]/10 text-[#C4145F]">
                    <Calculator className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      {t.estimator.estimatedInvestment}
                    </p>
                    <p className="font-display text-base font-bold text-slate-950">
                      {activeSiteLocalized.label}
                    </p>
                  </div>
                </div>
                <span
                  data-testid="estimator-total-usd"
                  className="font-display text-3xl font-extrabold text-[#E21B70] tabular-nums"
                >
                  {formatUsdPrice(estimate.totalUsd)}
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between text-slate-700">
                  <span>
                    {t.estimator.basePackage} ({activeSiteLocalized.label})
                  </span>
                  <span className="font-mono font-semibold text-slate-950 tabular-nums">
                    {formatUsdPrice(estimate.basePrice)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-700">
                  <span>
                    {t.estimator.additionalPages} ({estimate.extraPagesCount})
                  </span>
                  <span className="font-mono font-semibold text-slate-950 tabular-nums">
                    +{formatUsdPrice(estimate.extraPagesCost)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-700">
                  <span>
                    {t.estimator.selectedAddons} ({estimate.selectedAddonLabels.length})
                  </span>
                  <span className="font-mono font-semibold text-slate-950 tabular-nums">
                    +{formatUsdPrice(estimate.addonsCost)}
                  </span>
                </div>
              </div>

              {localizedAddonLabels.length > 0 && (
                <div className="rounded-lg bg-white border border-slate-200 p-3.5 space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {t.estimator.includedPowerUps}
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    {localizedAddonLabels.join(' · ')}
                  </p>
                </div>
              )}

              <div className="flex items-center justify-between rounded-lg bg-white border border-slate-200 px-4 py-3 text-xs font-semibold text-slate-800 tabular-nums">
                <span className="inline-flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#E21B70]" aria-hidden="true" />
                  <span>{t.estimator.turnaroundTime}</span>
                </span>
                <span data-testid="estimator-delivery-days" className="text-[#C4145F] font-mono">
                  {formatDeliveryLabel(estimate.estimatedDays, lang)}
                </span>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  data-testid="apply-estimate-btn"
                  onClick={() =>
                    onApplyEstimate(
                      estimate.serviceTitle,
                      estimate.budgetLabel,
                      estimate.summaryText
                    )
                  }
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#E21B70] px-5 py-3.5 text-sm font-bold text-white hover:bg-[#C4145F] transition-colors whitespace-nowrap"
                >
                  <span>{t.estimator.applyBtn}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href={config.hero.fiverrUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-3 text-xs font-semibold text-slate-800 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors whitespace-nowrap"
                >
                  <span>{t.estimator.customOfferBtn}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Part 2: Speed Optimization Benchmark + Client FAQ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Speed Before / After Comparison */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8 space-y-6 shadow-xs edge-lighting-card edge-lighting-card-soft">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
                  <LottiePlayer
                    animationData={speedGaugeLottie}
                    speed={speedMode === 'after' ? 1 : 0.45}
                    className="h-14 w-14"
                  />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#C4145F]">
                    {t.estimator.speedKicker}
                  </p>
                  <h3 className="font-display text-lg font-bold text-slate-950">
                    {t.estimator.speedHeading}
                  </h3>
                </div>
              </div>

              <div
                role="tablist"
                aria-label="Speed optimization comparison view"
                className="inline-flex rounded-md border border-slate-200 bg-white p-1 shrink-0"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={speedMode === 'before'}
                  onClick={() => setSpeedMode('before')}
                  className={`px-3 py-1.5 rounded text-xs font-bold transition-colors whitespace-nowrap ${
                    speedMode === 'before'
                      ? 'bg-amber-100 text-amber-900'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {t.estimator.speedBeforeTab}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={speedMode === 'after'}
                  onClick={() => setSpeedMode('after')}
                  className={`px-3 py-1.5 rounded text-xs font-bold transition-colors whitespace-nowrap ${
                    speedMode === 'after'
                      ? 'bg-[#E21B70] text-white'
                      : 'text-slate-600 hover:text-slate-950'
                  }`}
                >
                  {t.estimator.speedAfterTab}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {SPEED_BENCHMARK_METRICS.map((metric, idx) => {
                const isAfter = speedMode === 'after';
                const displayVal = isAfter ? metric.afterValue : metric.beforeValue;
                const widthPct = isAfter ? metric.afterScore : metric.beforeScore;
                const localizedMetric = t.estimator.speedMetrics[idx];

                return (
                  <div key={metric.label} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-800">
                        {localizedMetric ? localizedMetric.label : metric.label}
                      </span>
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          isAfter ? 'text-[#C4145F]' : 'text-amber-700'
                        }`}
                      >
                        {displayVal}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                      <motion.div
                        animate={{ width: `${widthPct}%` }}
                        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                        className={`h-full rounded-full ${
                          isAfter ? 'bg-[#E21B70]' : 'bg-amber-500'
                        }`}
                      />
                    </div>
                    <p className="text-[11px] text-slate-600">
                      {localizedMetric ? localizedMetric.note : metric.note}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Client FAQ Accordion */}
          <div className="lg:col-span-6 rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8 space-y-5 shadow-xs edge-lighting-card edge-lighting-card-soft">
            <div className="flex items-center gap-2.5 border-b border-slate-200 pb-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#E21B70]/10 text-[#C4145F]">
                <HelpCircle className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#C4145F]">
                  {t.estimator.faqKicker}
                </p>
                <h3 className="font-display text-lg font-bold text-slate-950">
                  {t.estimator.faqHeading}
                </h3>
              </div>
            </div>

            <div className="space-y-3">
              {CLIENT_FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                const localizedFaq = t.estimator.faqs[faq.id];
                return (
                  <div
                    key={faq.id}
                    className="rounded-lg border border-slate-200 bg-white overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-semibold text-slate-950 hover:text-[#E21B70] transition-colors"
                    >
                      <span>{localizedFaq ? localizedFaq.question : faq.question}</span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 shrink-0 text-[#E21B70]" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 text-xs sm:text-sm leading-relaxed text-slate-700 border-t border-slate-100 pt-3">
                        {localizedFaq ? localizedFaq.answer : faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
