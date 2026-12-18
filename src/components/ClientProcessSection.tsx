import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Gauge,
  LifeBuoy,
  RefreshCw,
  ShieldCheck,
  Video,
} from 'lucide-react';
import {
  CLIENT_GUARANTEES,
  CLIENT_PROCESS_STEPS,
  ProcessStep,
  SectionId,
} from '../data/portfolioData';
import { getProcessStepById } from '../utils/portfolioLogic';
import { useLanguage } from '../context/LanguageContext';
import LottiePlayer from './LottiePlayer';
import {
  codingStudioLottie,
  launchRocketLottie,
  speedGaugeLottie,
  wireframeLayoutLottie,
} from '../data/lottieAnimations';

interface ClientProcessSectionProps {
  onNavigate: (sectionId: SectionId) => void;
}

const GUARANTEE_ICONS = {
  speed: Gauge,
  revisions: RefreshCw,
  ownership: Video,
  support: LifeBuoy,
} as const;

export default function ClientProcessSection({ onNavigate }: ClientProcessSectionProps) {
  const { t } = useLanguage();
  const [activeStepId, setActiveStepId] = useState<ProcessStep['id']>('discovery');

  const activeStep = getProcessStepById(CLIENT_PROCESS_STEPS, activeStepId);
  const localizedStep = t.process.steps[activeStep.id];

  return (
    <section
      id="process"
      aria-labelledby="process-heading"
      className="bg-white py-20 lg:py-24 px-6 sm:px-10 lg:px-14 border-t border-slate-200"
    >
      <div className="mx-auto max-w-6xl space-y-14">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl space-y-3"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E21B70]">
            {t.process.kicker}
          </p>
          <h2
            id="process-heading"
            className="font-display text-3xl sm:text-4xl lg:text-[40px] font-bold leading-tight text-slate-950 [text-wrap:balance]"
          >
            {t.process.heading}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">{t.process.subtitle}</p>
        </motion.div>

        {/* Interactive 4-Step Delivery Workflow */}
        <div>
          <div
            role="tablist"
            aria-label="Client project delivery workflow steps"
            className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar gap-3.5 px-2 pt-3.5 pb-6 -mx-2 lg:overflow-visible lg:px-0 lg:pt-1 lg:pb-7 lg:mx-0 lg:grid lg:grid-cols-4"
          >
            {CLIENT_PROCESS_STEPS.map((step) => {
              const isSelected = step.id === activeStep.id;
              const stepText = t.process.steps[step.id];

              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-testid={`process-step-tab-${step.id}`}
                  onClick={() => setActiveStepId(step.id)}
                  className={`relative snap-start shrink-0 w-[76%] sm:w-[46%] md:w-[42%] lg:w-auto text-left rounded-xl p-4 sm:p-5 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] edge-lighting-card ${
                    isSelected
                      ? '[--edge-card-top:#FFEAF2] [--edge-card-bottom:#FFDCE9] -translate-y-0.5 edge-lighting-card-featured'
                      : '[--edge-card-top:#F8FAFC] [--edge-card-bottom:#F1F5F9] opacity-85 hover:opacity-100 hover:[--edge-card-top:#FFFFFF] hover:[--edge-card-bottom:#F8FAFC] edge-lighting-card-soft'
                  }`}
                >
                  {isSelected && (
                    <>
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-[3px] rounded-[9px] ring-2 ring-inset ring-[#E21B70]/75"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-[3px] bottom-[3px] h-1 rounded-b-[9px] bg-[#E21B70]"
                      />
                    </>
                  )}
                  <div className="relative flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-md px-2 py-0.5 font-mono text-xs font-bold tabular-nums transition-colors ${
                        isSelected
                          ? 'bg-[#E21B70] text-white shadow-xs'
                          : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      {step.number}
                    </span>
                    <span
                      className={`text-[11px] font-medium truncate ${
                        isSelected ? 'text-[#9D124C] font-semibold' : 'text-slate-500'
                      }`}
                    >
                      {stepText.timing}
                    </span>
                  </div>
                  <p
                    className={`relative mt-2.5 font-display text-sm sm:text-base font-bold ${
                      isSelected ? 'text-slate-950' : 'text-slate-700'
                    }`}
                  >
                    {stepText.title}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Active Step Details Panel */}
          <div
            role="tabpanel"
            data-testid="process-step-panel"
            className="rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8 shadow-xs edge-lighting-card edge-lighting-card-soft"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-7 space-y-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-xs font-mono font-bold text-[#C4145F]">
                      {activeStep.number} · {localizedStep.timing}
                    </p>
                    <h3 className="font-display text-2xl font-bold text-slate-950">
                      {localizedStep.title}
                    </h3>
                  </div>
                  <div className="shrink-0 rounded-2xl border border-slate-200/90 bg-white p-2 shadow-xs">
                    <LottiePlayer
                      key={activeStep.id}
                      animationData={
                        activeStep.id === 'staging'
                          ? codingStudioLottie
                          : activeStep.id === 'optimization'
                            ? speedGaugeLottie
                            : activeStep.id === 'launch'
                              ? launchRocketLottie
                              : wireframeLayoutLottie
                      }
                      className="h-24 w-24 sm:h-28 sm:w-28"
                    />
                  </div>
                </div>
                <p className="text-sm sm:text-[15px] leading-relaxed text-slate-700">
                  {localizedStep.summary}
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('contact')}
                    className="inline-flex items-center gap-2 rounded-md bg-[#E21B70] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#C4145F] transition-colors whitespace-nowrap"
                  >
                    <span>{t.process.startStepBtn}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-5 border-t lg:border-t-0 lg:border-l border-slate-200 pt-5 lg:pt-0 lg:pl-8">
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t.process.deliverablesLabel}
                  </p>
                  <ul className="space-y-2.5">
                    {localizedStep.deliverables.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-slate-800">
                        <CheckCircle2
                          className="h-4 w-4 mt-0.5 shrink-0 text-[#E21B70]"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 pt-4 border-t border-slate-200 text-xs">
                  <div>
                    <p className="font-semibold uppercase tracking-wider text-slate-500">
                      {t.process.effortLabel}
                    </p>
                    <p className="mt-1 font-medium text-slate-900">{localizedStep.clientEffort}</p>
                  </div>
                  <div>
                    <p className="font-semibold uppercase tracking-wider text-slate-500">
                      {t.process.guaranteeLabel}
                    </p>
                    <p className="mt-1 font-semibold text-[#C4145F] flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{localizedStep.milestonePromise}</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Client Risk-Reversal Guarantees Strip */}
        <div className="space-y-5 pt-4 border-t border-slate-200">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#C4145F]">
            {t.process.guaranteesKicker}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CLIENT_GUARANTEES.map((item) => {
              const Icon = GUARANTEE_ICONS[item.id as keyof typeof GUARANTEE_ICONS] ?? ShieldCheck;
              const localized = t.process.guarantees[item.id];
              return (
                <div key={item.id} className="space-y-2">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#E21B70]/10 text-[#C4145F]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h4 className="font-display text-sm font-bold text-slate-950">
                    {localized ? localized.title : item.title}
                  </h4>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {localized ? localized.detail : item.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
