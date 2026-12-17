import { motion } from 'motion/react';
import { Award, Quote, Star } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCms } from '../context/CmsContext';
import { resolveDisplayValue } from '../utils/cmsLogic';
import ResponsiveCardSlider from './ResponsiveCardSlider';

export default function TestimonialsSection() {
  const { t } = useLanguage();
  const { config, defaultConfig } = useCms();

  return (
    <section
      aria-labelledby="reviews-heading"
      className="bg-white py-20 lg:py-24 px-6 sm:px-10 lg:px-14 border-t border-slate-200"
    >
      <div className="mx-auto max-w-6xl space-y-14">
        {/* Work Experience & Achievements Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {config.achievements.map((stat, idx) => {
            const localizedStat = t.testimonials.stats[idx];
            const defaultStat = defaultConfig.achievements[idx];
            const label = resolveDisplayValue(defaultStat?.label, localizedStat?.label, stat.label);
            const context = resolveDisplayValue(
              defaultStat?.context,
              localizedStat?.context,
              stat.context
            );
            return (
              <div
                key={`${stat.label}-${idx}`}
                className="rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6 space-y-1.5 shadow-2xs edge-lighting-card edge-lighting-card-soft"
              >
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#E21B70] tabular-nums">
                  {stat.value}
                </p>
                <p className="text-sm font-bold text-slate-950">{label}</p>
                <p className="text-xs text-slate-600">{context}</p>
              </div>
            );
          })}
        </div>

        {/* Client Testimonials & Fiverr Trust Indicators */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E21B70]">
              {t.testimonials.kicker}
            </p>
            <h2
              id="reviews-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-slate-950 [text-wrap:balance]"
            >
              {t.testimonials.heading}
            </h2>
          </div>

          <a
            href={config.hero.fiverrUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#C4145F] hover:underline whitespace-nowrap shrink-0"
          >
            <Award className="h-4 w-4" aria-hidden="true" />
            <span>{t.testimonials.verifiedBadge}</span>
          </a>
        </motion.div>

        <ResponsiveCardSlider
          itemsCount={config.reviews.length}
          ariaLabel="Client testimonials"
          desktopGridClass="lg:grid lg:grid-cols-3 lg:gap-6"
          testId="testimonials-slider"
        >
          {config.reviews.map((review) => (
            <blockquote
              key={review.id}
              className="snap-start shrink-0 w-[88%] sm:w-[66%] md:w-[48%] lg:w-auto rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-7 flex flex-col justify-between space-y-6 shadow-xs edge-lighting-card edge-lighting-card-soft"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: Math.max(1, Math.min(5, review.rating)) }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-[#E21B70] text-[#E21B70]"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <Quote className="h-5 w-5 text-slate-300" aria-hidden="true" />
                </div>

                <p className="text-sm leading-relaxed text-slate-700">&ldquo;{review.quote}&rdquo;</p>
              </div>

              <footer className="pt-4 border-t border-slate-200 space-y-1">
                <p className="font-display text-sm font-bold text-slate-950">{review.clientName}</p>
                <p className="text-xs text-slate-600">
                  {review.role} · {review.country}
                </p>
                <p className="text-xs font-semibold text-[#C4145F]">{review.projectType}</p>
              </footer>
            </blockquote>
          ))}
        </ResponsiveCardSlider>
      </div>
    </section>
  );
}
