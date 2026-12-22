import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, ExternalLink, Monitor, Play, Smartphone } from 'lucide-react';
import { SectionId } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';

interface PromoReelSectionProps {
  onNavigate: (sectionId: SectionId) => void;
}

type VideoTab = 'full' | 'short';

const VIDEOS = {
  full: {
    id: 'CcmZyPk3rrg',
    embedUrl: 'https://www.youtube-nocookie.com/embed/CcmZyPk3rrg?rel=0&modestbranding=1',
    watchUrl: 'https://youtu.be/CcmZyPk3rrg',
    aspectClass: 'aspect-[16/9]',
    frameClass: 'w-full',
    titleEn: 'Rakib Hossain — Full Service Promo Video',
    titleBn: 'রাকিব হোসেন — সম্পূর্ণ সার্ভিস প্রমো ভিডিও',
  },
  short: {
    id: '6mb3IOfpy2Q',
    embedUrl: 'https://www.youtube-nocookie.com/embed/6mb3IOfpy2Q?rel=0&modestbranding=1',
    watchUrl: 'https://youtube.com/shorts/6mb3IOfpy2Q',
    aspectClass: 'aspect-[9/16]',
    frameClass: 'w-full max-w-[320px]',
    titleEn: 'Rakib Hossain — Short Service Reel',
    titleBn: 'রাকিব হোসেন — শর্ট সার্ভিস রিল',
  },
} as const;

export default function PromoReelSection({ onNavigate }: PromoReelSectionProps) {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';
  const [activeTab, setActiveTab] = useState<VideoTab>('full');

  const activeVideo = VIDEOS[activeTab];

  const highlights = isBn
    ? [
        'WordPress, Elementor Pro ও WooCommerce অনলাইন স্টোর',
        'কাস্টম কোডেড ওয়েবসাইট ও অ্যাপ (React, Next.js, Node.js)',
        '৯৫+ স্পিড, মোবাইল-ফ্রেন্ডলি ও ১৪ দিনের ফ্রি সাপোর্ট',
      ]
    : [
        'WordPress, Elementor Pro & WooCommerce online stores',
        'Custom-coded websites & apps (React, Next.js, Node.js)',
        '95+ PageSpeed, mobile-ready & 14-day free support',
      ];

  return (
    <section
      id="intro-video"
      aria-labelledby="intro-video-heading"
      className="relative bg-slate-50/70 py-18 lg:py-24 px-6 sm:px-10 lg:px-14 border-t border-slate-200"
    >
      <div className="mx-auto max-w-6xl space-y-10">
        {/* Top Row: Heading + Format Switcher */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6"
        >
          <div className="space-y-3 max-w-2xl">
            <p
              className={`inline-flex items-center gap-2 text-xs font-bold text-[#E21B70] ${
                isBn ? 'tracking-normal text-sm' : 'uppercase tracking-[0.2em]'
              }`}
            >
              <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>{isBn ? 'পরিচিতি ও সার্ভিস ভিডিও' : 'Watch Intro Videos'}</span>
            </p>
            <h2
              id="intro-video-heading"
              className="font-display text-3xl sm:text-4xl font-bold leading-tight text-slate-950 [text-wrap:balance]"
            >
              {isBn
                ? 'এক নজরে দেখুন আমার সার্ভিস ও কাজের ধরন'
                : 'See My Services, Portfolio & Process in Action'}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label={isBn ? 'ভিডিও ফরম্যাট নির্বাচন করুন' : 'Select video format'}
            className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs self-start md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'full'}
              onClick={() => setActiveTab('full')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-colors ${
                activeTab === 'full'
                  ? 'bg-[#E21B70] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Monitor className="h-4 w-4" aria-hidden="true" />
              <span>{isBn ? 'ফুল ভিডিও (16:9)' : 'Full Video (16:9)'}</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'short'}
              onClick={() => setActiveTab('short')}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs sm:text-sm font-bold transition-colors ${
                activeTab === 'short'
                  ? 'bg-[#E21B70] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Smartphone className="h-4 w-4" aria-hidden="true" />
              <span>{isBn ? 'শর্ট রিল (9:16)' : 'Short Reel (9:16)'}</span>
            </button>
          </div>
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={`${
              activeTab === 'full' ? 'lg:col-span-7' : 'lg:col-span-5'
            } flex justify-center`}
          >
            <div
              className={`${activeVideo.frameClass} rounded-[22px] p-[3px] bg-slate-950 shadow-2xl shadow-slate-900/20 edge-lighting-card`}
            >
              <div
                className={`relative overflow-hidden rounded-[19px] bg-black ${activeVideo.aspectClass}`}
              >
                <iframe
                  key={activeVideo.embedUrl}
                  src={activeVideo.embedUrl}
                  title={isBn ? activeVideo.titleBn : activeVideo.titleEn}
                  className="absolute inset-0 h-full w-full border-0"
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          </motion.div>

          <div
            className={`${
              activeTab === 'full' ? 'lg:col-span-5' : 'lg:col-span-7'
            } space-y-5`}
          >
            <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed">
              {isBn
                ? 'আপনার ব্যবসার জন্য দ্রুত, আকর্ষণীয় ও মোবাইল-ফ্রেন্ডলি ওয়েবসাইট কীভাবে তৈরি করি—তা এই ভিডিওতেই দেখে নিন। ফুল ভিডিও অথবা শর্ট রিল—যেকোনো একটি বেছে নিন।'
                : 'Watch how I help businesses launch fast, conversion-focused websites—from clean WordPress & Elementor Pro builds to custom-coded web apps. Switch anytime between the full widescreen video and the quick vertical reel.'}
            </p>

            <ul className="space-y-2.5">
              {highlights.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-xs"
                >
                  <CheckCircle2
                    className="h-4.5 w-4.5 text-emerald-600 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('contact')}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E21B70] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#c4145f] transition-colors"
              >
                <span>{isBn ? 'প্রজেক্ট শুরু করুন' : 'Start a Project'}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a
                href={activeVideo.watchUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:border-slate-900 transition-colors"
              >
                <span>{isBn ? 'YouTube-এ দেখুন' : 'Watch on YouTube'}</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
