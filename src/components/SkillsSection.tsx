import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  ChevronsRight,
  Code2,
  Download,
} from 'lucide-react';
import { CodingTechCategory, EDUCATION_CARDS } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import { useCms } from '../context/CmsContext';
import { filterCodingTechnologies, resolveDisplayValue } from '../utils/cmsLogic';
import ResponsiveCardSlider from './ResponsiveCardSlider';
import TechToolsMarquee from './TechToolsMarquee';

type SkillsTab = 'experience' | 'education';
type TechFilter = 'All' | CodingTechCategory;

export default function SkillsSection() {
  const { lang, t } = useLanguage();
  const { config, defaultConfig } = useCms();
  const [activeTab, setActiveTab] = useState<SkillsTab>('experience');
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const [techFilter, setTechFilter] = useState<TechFilter>('All');
  const [showAllTechs, setShowAllTechs] = useState(false);
  const [activePillarId, setActivePillarId] = useState<string>(
    () => config.workPillars[0]?.id ?? ''
  );
  const [showAllPillars, setShowAllPillars] = useState(false);

  const toggleCard = (id: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const visibleTechs = filterCodingTechnologies(config.codingTechnologies, techFilter);
  const allTechs = config.codingTechnologies;
  const previewLimit = 8;

  const getCompactAllTechs = () => {
    const byCategory = {
      Frontend: allTechs.filter((item) => item.category === 'Frontend').slice(0, 3),
      Backend: allTechs.filter((item) => item.category === 'Backend & DB').slice(0, 2),
      Cms: allTechs.filter((item) => item.category === 'CMS & Tooling').slice(0, 3),
    };
    const balanced = [...byCategory.Cms, ...byCategory.Frontend, ...byCategory.Backend];
    if (balanced.length >= Math.min(previewLimit, allTechs.length)) {
      return balanced.slice(0, previewLimit);
    }
    const seen = new Set(balanced.map((item) => item.id));
    for (const item of allTechs) {
      if (balanced.length >= previewLimit) break;
      if (!seen.has(item.id)) {
        balanced.push(item);
        seen.add(item.id);
      }
    }
    return balanced;
  };

  const isCollapsedAllView = techFilter === 'All' && !showAllTechs && visibleTechs.length > previewLimit;
  const displayedTechs = isCollapsedAllView ? getCompactAllTechs() : visibleTechs;
  const hiddenTechCount = Math.max(0, visibleTechs.length - displayedTechs.length);
  const techCounts: Record<TechFilter, number> = {
    All: allTechs.length,
    Frontend: allTechs.filter((item) => item.category === 'Frontend').length,
    'Backend & DB': allTechs.filter((item) => item.category === 'Backend & DB').length,
    'CMS & Tooling': allTechs.filter((item) => item.category === 'CMS & Tooling').length,
  };
  const cvUrl = config.about.cvUrl;

  return (
    <section
      id="skills"
      className="bg-white py-20 lg:py-24 px-6 sm:px-10 lg:px-14 border-t border-slate-200"
    >
      <div className="mx-auto max-w-6xl space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-center max-w-2xl mx-auto space-y-3"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E21B70]">
            {t.skills.kicker}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-slate-950 [text-wrap:balance]">
            {t.skills.heading}
          </h2>
        </motion.div>

        {/* Infinite Animated Web Design & Full-Stack Tool Icons Marquee */}
        <TechToolsMarquee />

        {/* Reference Segmented Tab Buttons: Experience / Education */}
        <div
          role="tablist"
          aria-label="Skills and background view"
          className="flex items-center justify-center gap-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'experience'}
            onClick={() => setActiveTab('experience')}
            className={`px-7 py-3 rounded-md text-sm font-bold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] ${
              activeTab === 'experience'
                ? 'bg-[#E21B70] text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {t.skills.experienceTab}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'education'}
            onClick={() => setActiveTab('education')}
            className={`px-7 py-3 rounded-md text-sm font-bold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] ${
              activeTab === 'education'
                ? 'bg-[#E21B70] text-white shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {t.skills.educationTab}
          </button>
        </div>

        {/* Experience Cards + Coding Technologies + Core Work Pillars */}
        {activeTab === 'experience' ? (
          <motion.div
            key="experience"
            initial={{ opacity: 0.65, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            <ResponsiveCardSlider
              itemsCount={config.skillCards.length}
              ariaLabel="WordPress experience cards"
              desktopGridClass="lg:grid lg:grid-cols-2 lg:gap-6 items-stretch"
              resetKey={activeTab}
              testId="skills-experience-slider"
            >
              {config.skillCards.map((card) => {
                const isExpanded = Boolean(expandedCards[card.id]);
                const visibleItems = isExpanded
                  ? card.items
                  : card.items.slice(0, card.initialVisibleCount);
                const hasMore = card.items.length > card.initialVisibleCount;
                const localizedCard = t.skills.cards[card.id];
                const defaultCard = defaultConfig.skillCards.find((c) => c.id === card.id);
                const displayKicker = resolveDisplayValue(
                  defaultCard?.kicker,
                  localizedCard?.kicker,
                  card.kicker
                );
                const displayTitle = resolveDisplayValue(
                  defaultCard?.title,
                  localizedCard?.title,
                  card.title
                );

                return (
                  <div
                    key={card.id}
                    data-testid={`skill-card-${card.id}`}
                    className="snap-start shrink-0 w-[88%] sm:w-[68%] md:w-[50%] lg:w-auto bg-slate-50 border border-slate-200 rounded-xl p-7 sm:p-8 flex flex-col justify-between space-y-6 shadow-xs edge-lighting-card edge-lighting-card-soft"
                  >
                    <div className="space-y-5">
                      <div className="inline-block border-b border-[#E21B70] pb-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                          <ChevronsRight className="h-4 w-4 text-[#E21B70]" aria-hidden="true" />
                          <span>{displayKicker}</span>
                        </span>
                      </div>

                      <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950">
                        {displayTitle}
                      </h3>

                      <ul className="grid grid-cols-1 gap-2.5 text-sm text-slate-700">
                        {visibleItems.map((skill) => (
                          <li key={skill} className="flex items-start gap-2.5">
                            <Check
                              className="h-4 w-4 mt-0.5 shrink-0 text-[#E21B70]"
                              aria-hidden="true"
                            />
                            <span>{skill}</span>
                          </li>
                        ))}
                      </ul>

                      {hasMore && (
                        <div className="pt-2">
                          <button
                            type="button"
                            onClick={() => toggleCard(card.id)}
                            aria-expanded={isExpanded}
                            className="inline-flex items-center gap-1.5 rounded bg-[#E21B70] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#C4145F] transition-colors whitespace-nowrap"
                          >
                            <span>{isExpanded ? t.skills.showLess : t.skills.readMore}</span>
                            {isExpanded ? (
                              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Performance Progress Bar */}
                    <div className="space-y-2.5 pt-4 border-t border-slate-200">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-700">{t.skills.performance}</span>
                        <span className="text-[#C4145F] font-mono tabular-nums">
                          {card.performance}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          viewport={{ once: true, amount: 0.2 }}
                          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                          className="h-full rounded-full bg-[#E21B70] origin-left"
                          style={{ width: `${card.performance}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </ResponsiveCardSlider>

            {/* Interactive Coding Website Technology Stack Matrix (Compact & User-Friendly) */}
            <div
              data-testid="coding-tech-matrix"
              className="rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6 space-y-4 shadow-xs"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-200 pb-4">
                <div className="space-y-1 min-w-0">
                  <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#C4145F]">
                    <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.skills.codingSection.kicker}</span>
                  </p>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-slate-950">
                    {t.skills.codingSection.heading}
                  </h3>
                </div>

                <div
                  role="group"
                  aria-label="Filter coding technologies"
                  className="flex flex-wrap shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 self-start lg:self-center"
                >
                  {(
                    [
                      { id: 'All', label: t.skills.codingSection.allFilter },
                      { id: 'Frontend', label: t.skills.codingSection.frontendFilter },
                      { id: 'Backend & DB', label: t.skills.codingSection.backendFilter },
                      { id: 'CMS & Tooling', label: t.skills.codingSection.cmsFilter },
                    ] as const
                  ).map((btn) => {
                    const active = techFilter === btn.id;
                    return (
                      <button
                        key={btn.id}
                        type="button"
                        data-testid={`tech-filter-${btn.id.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                        onClick={() => {
                          setTechFilter(btn.id);
                          if (btn.id !== 'All') setShowAllTechs(false);
                        }}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#E21B70] text-white shadow-2xs'
                            : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                        }`}
                      >
                        <span>{btn.label}</span>
                        <span
                          className={`text-[10px] font-mono tabular-nums ${
                            active ? 'text-white/85' : 'text-slate-400'
                          }`}
                        >
                          {techCounts[btn.id]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
                {displayedTechs.map((tech, idx) => (
                  <motion.div
                    key={tech.id}
                    layout
                    initial={{ opacity: 0.75, y: 4 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{ duration: 0.18, delay: Math.min(idx * 0.015, 0.1), ease: [0.16, 1, 0.3, 1] }}
                    whileHover={{ y: -2 }}
                    title={tech.category}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 sm:px-3.5 py-2 sm:py-2.5 space-y-1.5 shadow-2xs hover:border-[#E21B70]/40 hover:shadow-sm transition-shadow edge-lighting-card"
                  >
                    <div className="flex items-center justify-between gap-1 sm:gap-2">
                      <span className="font-display text-[11px] sm:text-[13px] font-bold text-slate-950 truncate">
                        {tech.name}
                      </span>
                      <span className="text-[10px] sm:text-[11px] font-mono font-bold text-[#C4145F] tabular-nums shrink-0">
                        {tech.level}%
                      </span>
                    </div>
                    <div className="h-1 w-full rounded-full bg-slate-100 overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.45, delay: Math.min(idx * 0.015, 0.12), ease: [0.16, 1, 0.3, 1] }}
                        className="h-full rounded-full bg-[#E21B70] origin-left"
                        style={{ width: `${tech.level}%` }}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>

              {techFilter === 'All' && visibleTechs.length > previewLimit && (
                <div className="flex items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-slate-500">
                    {showAllTechs
                      ? lang === 'bn'
                        ? `মোট ${visibleTechs.length}টি স্কিল দেখানো হচ্ছে`
                        : `Showing all ${visibleTechs.length} skills`
                      : lang === 'bn'
                        ? `শীর্ষ ${displayedTechs.length}টি দেখানো হচ্ছে (আরও ${hiddenTechCount}টি আছে)`
                        : `Showing ${displayedTechs.length} core highlights (+${hiddenTechCount} more)`}
                  </p>
                  <button
                    type="button"
                    data-testid="toggle-all-techs"
                    onClick={() => setShowAllTechs((prev) => !prev)}
                    aria-expanded={showAllTechs}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#E21B70]/40 bg-white px-3.5 py-1.5 text-xs font-bold text-[#C4145F] hover:bg-[#E21B70] hover:text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>
                      {showAllTechs
                        ? lang === 'bn'
                          ? 'কম দেখুন'
                          : 'Show Less'
                        : lang === 'bn'
                          ? `সব ${visibleTechs.length}টি দেখুন`
                          : `Show All ${visibleTechs.length}`}
                    </span>
                    {showAllTechs ? (
                      <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* 5 CV Work Experience Pillars (Compact Tab System + Show More) */}
            <div
              data-testid="work-pillars-section"
              className="rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6 space-y-4 shadow-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-200 pb-3.5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#C4145F]">
                    {t.skills.pillarsKicker}
                  </p>
                  <h3 className="mt-0.5 font-display text-lg sm:text-xl font-bold text-slate-950">
                    {t.skills.pillarsTitle}
                  </h3>
                </div>
                <div className="flex items-center gap-3 self-start sm:self-center">
                  <a
                    href={cvUrl}
                    download="Rakib_Hossain_CV.pdf"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C4145F] hover:underline whitespace-nowrap shrink-0"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.skills.downloadFullCv}</span>
                  </a>
                  {config.workPillars.length > 1 && (
                    <button
                      type="button"
                      data-testid="toggle-all-pillars"
                      onClick={() => setShowAllPillars((prev) => !prev)}
                      aria-expanded={showAllPillars}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E21B70]/40 bg-white px-3 py-1.5 text-xs font-bold text-[#C4145F] hover:bg-[#E21B70] hover:text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>
                        {showAllPillars
                          ? lang === 'bn'
                            ? 'কম দেখুন'
                            : 'Show Less'
                          : lang === 'bn'
                            ? `সব ${config.workPillars.length}টি দেখুন`
                            : `Show More (${config.workPillars.length})`}
                      </span>
                      {showAllPillars ? (
                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {showAllPillars ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {config.workPillars.map((pillar) => {
                    const localizedPillar = t.skills.pillars[pillar.id];
                    const defaultPillar = defaultConfig.workPillars.find((p) => p.id === pillar.id);
                    return (
                      <div
                        key={pillar.id}
                        className="rounded-lg border border-slate-200 bg-white p-4 space-y-1.5 shadow-2xs edge-lighting-card"
                      >
                        <p className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#C4145F]">
                          {resolveDisplayValue(
                            defaultPillar?.highlight,
                            localizedPillar?.highlight,
                            pillar.highlight
                          )}
                        </p>
                        <h4 className="font-display text-sm sm:text-base font-bold text-slate-950">
                          {resolveDisplayValue(
                            defaultPillar?.title,
                            localizedPillar?.title,
                            pillar.title
                          )}
                        </h4>
                        <p className="text-xs leading-relaxed text-slate-600">
                          {resolveDisplayValue(
                            defaultPillar?.description,
                            localizedPillar?.description,
                            pillar.description
                          )}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (() => {
                const activePillar =
                  config.workPillars.find((p) => p.id === activePillarId) ??
                  config.workPillars[0];
                if (!activePillar) return null;
                const localizedActive = t.skills.pillars[activePillar.id];
                const defaultActive = defaultConfig.workPillars.find(
                  (p) => p.id === activePillar.id
                );
                return (
                  <div className="space-y-3.5">
                    <div
                      role="tablist"
                      aria-label="Core specialties tabs"
                      className="flex flex-wrap items-center gap-1.5 rounded-lg border border-slate-200 bg-white p-1.5"
                    >
                      {config.workPillars.map((pillar, idx) => {
                        const localizedPillar = t.skills.pillars[pillar.id];
                        const defaultPillar = defaultConfig.workPillars.find(
                          (p) => p.id === pillar.id
                        );
                        const active = pillar.id === activePillar.id;
                        return (
                          <button
                            key={pillar.id}
                            type="button"
                            role="tab"
                            data-testid={`pillar-tab-${pillar.id}`}
                            aria-selected={active}
                            onClick={() => setActivePillarId(pillar.id)}
                            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70] ${
                              active
                                ? 'bg-[#E21B70] text-white shadow-2xs'
                                : 'text-slate-700 hover:bg-slate-100 hover:text-slate-950'
                            }`}
                          >
                            <span
                              className={`text-[10px] font-mono tabular-nums ${
                                active ? 'text-white/85' : 'text-slate-400'
                              }`}
                            >
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <span>
                              {resolveDisplayValue(
                                defaultPillar?.title,
                                localizedPillar?.title,
                                pillar.title
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div
                      role="tabpanel"
                      data-testid="active-pillar-panel"
                      className="rounded-lg border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs edge-lighting-card"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                        <h4 className="font-display text-base sm:text-lg font-bold text-slate-950">
                          {resolveDisplayValue(
                            defaultActive?.title,
                            localizedActive?.title,
                            activePillar.title
                          )}
                        </h4>
                        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-[#C4145F]">
                          {resolveDisplayValue(
                            defaultActive?.highlight,
                            localizedActive?.highlight,
                            activePillar.highlight
                          )}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-600 max-w-3xl">
                        {resolveDisplayValue(
                          defaultActive?.description,
                          localizedActive?.description,
                          activePillar.description
                        )}
                      </p>
                    </div>
                  </div>
                );
              })()}
            </div>
          </motion.div>
        ) : (
          /* Education Cards (Authentic S.S.C. & H.S.C. from CV) */
          <motion.div
            key="education"
            initial={{ opacity: 0.65, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {EDUCATION_CARDS.map((edu) => {
                const localizedEdu = t.skills.education[edu.id];
                return (
                  <div
                    key={edu.id}
                    className="bg-slate-50 border border-slate-200 rounded-xl p-7 sm:p-8 space-y-5 shadow-xs edge-lighting-card edge-lighting-card-soft"
                  >
                    <div className="inline-block border-b border-[#E21B70] pb-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800">
                        <ChevronsRight className="h-4 w-4 text-[#E21B70]" aria-hidden="true" />
                        <span>{edu.kicker}</span>
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-950">
                        {localizedEdu ? localizedEdu.title : edu.title}
                      </h3>
                      <p className="text-sm font-mono font-semibold text-[#C4145F] tabular-nums">
                        {localizedEdu ? localizedEdu.period : edu.period}
                      </p>
                    </div>

                    <ul className="space-y-2.5 text-sm text-slate-700">
                      {(localizedEdu ? localizedEdu.details : edu.details).map((detail) => (
                        <li key={detail} className="leading-relaxed">
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-center">
              <a
                href={cvUrl}
                download="Rakib_Hossain_CV.pdf"
                className="inline-flex items-center gap-2 rounded-md border border-[#E21B70]/50 bg-white px-5 py-2.5 text-sm font-semibold text-[#C4145F] hover:bg-[#E21B70] hover:text-white transition-colors whitespace-nowrap shadow-2xs"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>{t.skills.downloadCompleteCv}</span>
              </a>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
