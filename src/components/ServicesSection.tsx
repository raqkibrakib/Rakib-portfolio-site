import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { ServiceItem } from '../data/portfolioData';
import { SelectedPackageSnapshot } from '../utils/portfolioLogic';
import { useLanguage } from '../context/LanguageContext';
import { useCms } from '../context/CmsContext';
import { resolveDisplayValue } from '../utils/cmsLogic';
import ResponsiveCardSlider from './ResponsiveCardSlider';
import ServicePackagesGrid from './ServicePackagesGrid';

interface ServicesSectionProps {
  onSelectService: (service: ServiceItem) => void;
  onSelectPackage: (
    serviceTitle: string,
    budgetLabel: string,
    messageText: string,
    packageDetails: SelectedPackageSnapshot
  ) => void;
}

export default function ServicesSection({
  onSelectService,
  onSelectPackage,
}: ServicesSectionProps) {
  const { t, lang } = useLanguage();
  const { config, defaultConfig } = useCms();
  const [activeServiceId, setActiveServiceId] = useState<string>(
    () => config.services[0]?.id ?? ''
  );
  const [showAllServices, setShowAllServices] = useState(false);

  const countText =
    config.services.length === defaultConfig.services.length
      ? t.services.countLabel
      : lang === 'bn'
        ? `${config.services.length}টি ওয়ার্ডপ্রেস ও কোডিং সেবা`
        : `${config.services.length} Core Services`;

  const activeServiceIndex = Math.max(
    0,
    config.services.findIndex((s) => s.id === activeServiceId)
  );
  const activeService = config.services[activeServiceIndex] ?? config.services[0];

  return (
    <section
      id="service"
      className="bg-white py-20 lg:py-24 px-6 sm:px-10 lg:px-14 border-t border-slate-200"
    >
      <div className="mx-auto max-w-6xl space-y-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-3xl mx-auto space-y-3"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E21B70]">
            {t.services.kicker}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-slate-950 [text-wrap:balance]">
            {t.services.heading}
          </h2>
        </motion.div>

        {/* Main Service Card matching reference anchored square checkmark badge */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          data-testid="services-offer-card"
          className="relative bg-slate-50 border border-slate-200 rounded-xl p-6 sm:p-8 pt-9 shadow-sm"
        >
          <div
            aria-hidden="true"
            className="absolute -top-5 left-6 sm:left-8 z-10 flex h-10 w-10 items-center justify-center rounded-md bg-[#E21B70] text-white shadow-lg"
          >
            <Check className="h-5 w-5 stroke-[2.75]" />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-200">
            <div>
              <h3 className="font-display text-2xl font-bold text-slate-950">
                {t.services.offerTitle}
              </h3>
              <p className="mt-1 text-sm text-slate-600">{t.services.offerSubtitle}</p>
            </div>
            <div className="flex items-center gap-3 self-start sm:self-auto">
              <span className="text-xs font-semibold text-[#C4145F] tabular-nums whitespace-nowrap">
                {countText}
              </span>
              {config.services.length > 1 && (
                <button
                  type="button"
                  data-testid="toggle-all-services"
                  onClick={() => setShowAllServices((prev) => !prev)}
                  aria-expanded={showAllServices}
                  className="inline-flex items-center gap-1 rounded-md border border-[#E21B70]/40 bg-white px-3 py-1.5 text-xs font-bold text-[#C4145F] hover:bg-[#E21B70] hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <span>
                    {showAllServices
                      ? lang === 'bn'
                        ? 'কম দেখুন'
                        : 'Show Less'
                      : lang === 'bn'
                        ? `সব ${config.services.length}টি দেখুন`
                        : `Show All (${config.services.length})`}
                  </span>
                  {showAllServices ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="mt-6">
            {showAllServices ? (
              <ResponsiveCardSlider
                itemsCount={config.services.length}
                ariaLabel="WordPress and web design services"
                desktopGridClass="lg:grid lg:grid-cols-2 lg:gap-5"
                testId="services-slider"
              >
                {config.services.map((service, index) => {
                  const localized = t.services.items[service.id];
                  const defaultSvc = defaultConfig.services.find((s) => s.id === service.id);
                  const title = resolveDisplayValue(defaultSvc?.title, localized?.title, service.title);
                  const description = resolveDisplayValue(
                    defaultSvc?.description,
                    localized?.description,
                    service.description
                  );
                  const hint = resolveDisplayValue(
                    defaultSvc?.deliverableHint,
                    localized?.deliverableHint,
                    service.deliverableHint
                  );

                  return (
                    <motion.button
                      key={service.id}
                      type="button"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.25,
                        delay: Math.min(index * 0.03, 0.16),
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      whileHover={{ y: -3 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => onSelectService(service)}
                      className="snap-start shrink-0 w-[86%] sm:w-[58%] md:w-[48%] lg:w-auto group flex flex-col justify-between text-left rounded-lg border border-slate-200 bg-white p-5 hover:border-[#E21B70]/60 hover:bg-[#FDF2F7]/30 transition-colors duration-150 shadow-2xs hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] edge-lighting-card"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#E21B70]/10 text-[#C4145F] text-xs font-mono font-bold tabular-nums">
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <h4 className="font-display text-base font-bold text-slate-950 group-hover:text-[#E21B70] transition-colors">
                              {title}
                            </h4>
                          </div>
                          <ArrowUpRight
                            className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-[#E21B70] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="text-sm leading-relaxed text-slate-600">{description}</p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                        <span>{hint}</span>
                        <span className="font-semibold text-[#C4145F]">{t.services.requestQuote}</span>
                      </div>
                    </motion.button>
                  );
                })}
              </ResponsiveCardSlider>
            ) : (
              activeService && (() => {
                const localized = t.services.items[activeService.id];
                const defaultSvc = defaultConfig.services.find((s) => s.id === activeService.id);
                const activeTitle = resolveDisplayValue(
                  defaultSvc?.title,
                  localized?.title,
                  activeService.title
                );
                const activeDescription = resolveDisplayValue(
                  defaultSvc?.description,
                  localized?.description,
                  activeService.description
                );
                const activeHint = resolveDisplayValue(
                  defaultSvc?.deliverableHint,
                  localized?.deliverableHint,
                  activeService.deliverableHint
                );

                return (
                  <div className="space-y-5">
                    <div
                      role="tablist"
                      aria-label="WordPress and web design services"
                      className="grid grid-cols-2 lg:grid-cols-4 gap-2"
                    >
                      {config.services.map((service, index) => {
                        const isActive = service.id === activeService.id;
                        const loc = t.services.items[service.id];
                        const def = defaultConfig.services.find((s) => s.id === service.id);
                        const tabTitle = resolveDisplayValue(def?.title, loc?.title, service.title);

                        return (
                          <button
                            key={service.id}
                            type="button"
                            role="tab"
                            data-testid={`service-tab-${service.id}`}
                            aria-selected={isActive}
                            onClick={() => setActiveServiceId(service.id)}
                            className={`flex items-start gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-semibold leading-snug transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] ${
                              isActive
                                ? 'bg-[#E21B70] text-white shadow-sm ring-1 ring-[#E21B70]'
                                : 'bg-white text-slate-700 border border-slate-200 hover:border-[#E21B70]/50 hover:bg-[#FDF2F7]/50 hover:text-slate-950'
                            }`}
                          >
                            <span
                              className={`mt-px inline-flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono text-[10px] font-bold tabular-nums ${
                                isActive
                                  ? 'bg-white/20 text-white'
                                  : 'bg-slate-100 text-slate-500'
                              }`}
                            >
                              {String(index + 1).padStart(2, '0')}
                            </span>
                            <span className="line-clamp-2">{tabTitle}</span>
                          </button>
                        );
                      })}
                    </div>

                    <div
                      role="tabpanel"
                      data-testid="active-service-panel"
                      className="rounded-xl border border-slate-200 bg-white p-5 sm:p-7 shadow-2xs edge-lighting-card"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                        <div className="space-y-2.5 max-w-3xl">
                          <div className="flex items-center gap-2.5">
                            <span className="inline-flex items-center rounded-md bg-[#E21B70] px-2.5 py-0.5 font-mono text-xs font-bold text-white tabular-nums">
                              {String(activeServiceIndex + 1).padStart(2, '0')}
                            </span>
                            <h4 className="font-display text-lg sm:text-xl font-bold text-slate-950">
                              {activeTitle}
                            </h4>
                          </div>
                          <p className="text-sm sm:text-[15px] leading-relaxed text-slate-600">
                            {activeDescription}
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                          <Check className="h-3.5 w-3.5 text-[#E21B70] shrink-0" aria-hidden="true" />
                          <span>{activeHint}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => onSelectService(activeService)}
                          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#E21B70] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#C4145F] transition-colors whitespace-nowrap self-start sm:self-auto"
                        >
                          <span>{t.services.requestQuote}</span>
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        </motion.div>

        {/* Basic, Standard & Premium Service Packages Comparison */}
        <ServicePackagesGrid onSelectPackage={onSelectPackage} />
      </div>
    </section>
  );
}
