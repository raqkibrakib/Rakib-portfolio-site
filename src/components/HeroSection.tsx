import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowDownRight, ExternalLink } from 'lucide-react';
import { SectionId } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import { useCms } from '../context/CmsContext';
import { resolveDisplayValue } from '../utils/cmsLogic';
import LottiePlayer from './LottiePlayer';
import { codingStudioLottie } from '../data/lottieAnimations';

interface HeroSectionProps {
  onNavigate: (sectionId: SectionId) => void;
}

export default function HeroSection({ onNavigate }: HeroSectionProps) {
  const { lang, t } = useLanguage();
  const { config, defaultConfig } = useCms();

  const rolesCustomized =
    config.hero.roles.join('|') !== defaultConfig.hero.roles.join('|');
  const roles = rolesCustomized ? config.hero.roles : t.hero.roles;
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState(roles[0]);
  const [isDeleting, setIsDeleting] = useState(false);

  const kicker = resolveDisplayValue(defaultConfig.hero.kicker, t.hero.kicker, config.hero.kicker);
  const greetingPrefix = resolveDisplayValue(
    defaultConfig.hero.greetingPrefix,
    t.hero.greetingPrefix,
    config.hero.greetingPrefix
  );
  const greetingName = resolveDisplayValue(
    defaultConfig.hero.greetingName,
    t.hero.greetingName,
    config.hero.greetingName
  );
  const creativeWord = resolveDisplayValue(
    defaultConfig.hero.creativeWord,
    t.hero.creativeWord,
    config.hero.creativeWord
  );
  const bio = resolveDisplayValue(defaultConfig.hero.bio, t.hero.bio, config.hero.bio);
  const hireCta = resolveDisplayValue(
    defaultConfig.hero.hireCta,
    t.hero.hireCta,
    config.hero.hireCta
  );
  const portfolioCta = resolveDisplayValue(
    defaultConfig.hero.portfolioCta,
    t.hero.portfolioCta,
    config.hero.portfolioCta
  );

  useEffect(() => {
    setRoleIndex(0);
    setDisplayedText(roles[0]);
    setIsDeleting(false);
  }, [lang, roles]);

  useEffect(() => {
    const currentRole = roles[roleIndex % roles.length];
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplayedText(currentRole);
      return;
    }

    let pauseTimeout: ReturnType<typeof setTimeout> | undefined;
    const timeout = setTimeout(
      () => {
        if (!isDeleting) {
          if (displayedText.length < currentRole.length) {
            setDisplayedText(currentRole.slice(0, displayedText.length + 1));
          } else {
            pauseTimeout = setTimeout(() => setIsDeleting(true), 1000);
          }
        } else {
          if (displayedText.length > 0) {
            setDisplayedText(currentRole.slice(0, displayedText.length - 1));
          } else {
            setIsDeleting(false);
            setRoleIndex((prev) => (prev + 1) % roles.length);
          }
        }
      },
      isDeleting ? 28 : 55
    );

    return () => {
      clearTimeout(timeout);
      if (pauseTimeout) clearTimeout(pauseTimeout);
    };
  }, [displayedText, isDeleting, roleIndex, roles]);

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-white pt-24 pb-14 lg:pt-14 lg:pb-16 px-6 sm:px-10 lg:px-14 min-h-[calc(100vh-2rem)] flex items-center"
    >
      {/* Subtle diagonal architectural vector lines matching reference hero */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
        viewBox="0 0 1200 720"
        fill="none"
        preserveAspectRatio="none"
      >
        <line x1="210" y1="0" x2="450" y2="720" stroke="#E2E8F0" strokeWidth="1.2" />
        <line x1="340" y1="0" x2="540" y2="620" stroke="#E2E8F0" strokeWidth="1" />
        <path d="M90 390 L165 445 L110 510 L185 570" stroke="#CBD5E1" strokeWidth="1.5" />
      </svg>

      <div className="relative z-10 mx-auto w-full max-w-6xl space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-xl border border-slate-200/90 bg-white p-1 shadow-xs">
                <LottiePlayer
                  animationData={codingStudioLottie}
                  className="h-12 w-12 sm:h-14 sm:w-14"
                />
              </div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E21B70]">
                {kicker}
              </p>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl xl:text-[52px] font-extrabold leading-[1.15] tracking-tight text-slate-950">
              {greetingPrefix}
              <span className="text-[#E21B70]">{greetingName}</span>
              <br />
              {creativeWord}
              <br />
              <span className="block min-h-[1.4em] leading-[1.2] text-[0.72em] sm:text-[0.72em] lg:text-[0.65em] xl:text-[0.8em] pt-[0.06em]">
                <span className="edge-glitter-text inline pb-[0.08em]">
                  {displayedText || '\u200B'}
                </span>
                <span
                  aria-hidden="true"
                  className="animate-cursor-blink ml-1 inline-block h-[0.88em] w-[3px] bg-slate-950 align-[-0.08em]"
                />
              </span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600">{bio}</p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <motion.a
                whileHover={{ y: -2, scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16 }}
                href={config.hero.fiverrUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="hero-hire-fiverr-btn"
                className="inline-flex items-center gap-2 rounded-md bg-[#E21B70] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#C4145F] transition-colors whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
              >
                <span>{hireCta}</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </motion.a>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.16 }}
                onClick={() => onNavigate('portfolio')}
                className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
              >
                <span>{portfolioCta}</span>
                <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
              </motion.button>

              <a
                href="#estimator"
                className="px-2 py-2 text-sm font-semibold text-[#C4145F] underline underline-offset-4 decoration-[#E21B70]/40 hover:decoration-[#E21B70] transition-colors whitespace-nowrap shrink-0"
              >
                {t.hero.estimateCta}
              </a>
            </div>
          </motion.div>

          {/* Right Portrait Panel matching reference accent vertical backdrop */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[390px] aspect-[3/4]">
              <div
                aria-hidden="true"
                className="animate-float-gentle absolute -top-3 -right-3 bottom-3 left-8 bg-[#E21B70] rounded-sm opacity-95"
              />
              <div className="relative z-10 h-full w-full rounded-md border border-[#E21B70]/40 bg-slate-100 shadow-xl edge-lighting-image">
                <div className="h-full w-full overflow-hidden rounded-[inherit]">
                  <img
                    src={config.hero.portraitUrl}
                    alt="Rakib Hossain — WordPress Website Designer & Elementor Expert"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-[1.02]"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Client Trust & Proof Row Below Hero Split */}
        <div
          data-testid="hero-proof-strip"
          className="grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-slate-200 pt-7"
        >
          {t.hero.proofStrip.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.38, delay: 0.14 + idx * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-1"
            >
              <p className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 tabular-nums">
                {item.value}
              </p>
              <p className="text-xs sm:text-sm font-medium text-slate-600">{item.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
