import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  Gauge,
  Globe,
  LayoutDashboard,
  ShoppingCart,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface AwesomeShowcaseSectionProps {
  onApplyBlueprint: (serviceTitle: string, budgetLabel: string, summaryText: string) => void;
}

type BlueprintId = 'business' | 'ecommerce' | 'landing' | 'webapp';

interface BlueprintOption {
  id: BlueprintId;
  labelEn: string;
  labelBn: string;
  stack: string;
  daysEn: string;
  daysBn: string;
  price: string;
  icon: typeof Globe;
  serviceTitle: string;
  featuresEn: string[];
  featuresBn: string[];
}

const BLUEPRINTS: BlueprintOption[] = [
  {
    id: 'business',
    labelEn: 'Business Site',
    labelBn: 'বিজনেস সাইট',
    stack: 'WordPress + Elementor Pro',
    daysEn: '4–6 Days',
    daysBn: '৪–৬ দিন',
    price: '$80+',
    icon: Globe,
    serviceTitle: 'Business Website Development',
    featuresEn: ['5–8 custom pages', 'SEO & 95+ Speed', 'WhatsApp & Inquiry form'],
    featuresBn: ['৫–৮টি কাস্টম পেজ', 'SEO ও ৯৫+ স্পিড', 'WhatsApp ও অর্ডার ফর্ম'],
  },
  {
    id: 'ecommerce',
    labelEn: 'E-Commerce',
    labelBn: 'ই-কমার্স স্টোর',
    stack: 'WooCommerce / Custom Shop',
    daysEn: '6–10 Days',
    daysBn: '৬–১০ দিন',
    price: '$120+',
    icon: ShoppingCart,
    serviceTitle: 'WooCommerce E-commerce Websites',
    featuresEn: ['bKash, Nagad & Card', 'Inventory & Coupons', 'Order Tracking & Invoice'],
    featuresBn: ['বিকাশ, নগদ ও কার্ড', 'স্টক ও কুপন ম্যানেজমেন্ট', 'অর্ডার ট্র্যাকিং ও ইনভয়েস'],
  },
  {
    id: 'landing',
    labelEn: 'Landing Page',
    labelBn: 'ল্যান্ডিং পেজ',
    stack: 'Elementor / React Fast Build',
    daysEn: '2–3 Days',
    daysBn: '২–৩ দিন',
    price: '$25+',
    icon: Zap,
    serviceTitle: 'Landing Page Design',
    featuresEn: ['High-converting layout', 'Pixel / GA4 ready', 'Ultra-fast mobile load'],
    featuresBn: ['হাই-কনভার্টিং ডিজাইন', 'Facebook Pixel ও GA4', 'মোবাইলে আল্ট্রা-ফাস্ট'],
  },
  {
    id: 'webapp',
    labelEn: 'Custom Web App',
    labelBn: 'কাস্টম ওয়েব অ্যাপ',
    stack: 'React + Node.js + Firebase',
    daysEn: '10–18 Days',
    daysBn: '১০–১৮ দিন',
    price: '$180+',
    icon: LayoutDashboard,
    serviceTitle: 'Custom Coded Website Development',
    featuresEn: ['Admin & User Dashboard', 'Auth & Real-time DB', 'Custom API & Hosting'],
    featuresBn: ['অ্যাডমিন ও ইউজার প্যানেল', 'লগইন ও রিয়েল-টাইম ডেটাবেস', 'কাস্টম API ও হোস্টিং'],
  },
];

export default function AwesomeShowcaseSection({ onApplyBlueprint }: AwesomeShowcaseSectionProps) {
  const { lang } = useLanguage();
  const isBn = lang === 'bn';

  // Feature 1: Interactive Before vs After Redesign Split Slider
  const [splitPct, setSplitPct] = useState(46);

  // Feature 2: Smart Blueprint Preview + ROI Growth Simulator
  const [selectedBp, setSelectedBp] = useState<BlueprintId>('ecommerce');
  const [visitors, setVisitors] = useState(4000);
  const [avgOrder, setAvgOrder] = useState(45);

  const activeBp = BLUEPRINTS.find((b) => b.id === selectedBp) ?? BLUEPRINTS[0];

  // Realistic conversion uplift estimate (1.2% slow outdated -> 2.8% fast modern)
  const beforeMonthly = Math.round(visitors * 0.012 * avgOrder);
  const afterMonthly = Math.round(visitors * 0.028 * avgOrder);
  const extraMonthly = afterMonthly - beforeMonthly;

  const formatMoney = (val: number) => `$${val.toLocaleString('en-US')}`;

  return (
    <section
      id="redesign-lab"
      aria-labelledby="redesign-lab-heading"
      className="bg-slate-50 py-14 lg:py-16 px-6 sm:px-10 lg:px-14 border-t border-slate-200"
    >
      <div className="mx-auto max-w-6xl space-y-7">
        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-3xl space-y-3"
        >
          <p
            className={`text-xs font-bold text-[#E21B70] inline-flex items-center gap-2 ${
              isBn ? 'tracking-normal text-sm' : 'uppercase tracking-[0.2em]'
            }`}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>{isBn ? 'ইন্টারেক্টিভ রিডিজাইন ও গ্রোথ ল্যাব' : 'Interactive Redesign & Growth Lab'}</span>
          </p>
          <h2
            id="redesign-lab-heading"
            className="font-display text-3xl sm:text-4xl lg:text-[40px] font-bold leading-tight text-slate-950 [text-wrap:balance]"
          >
            {isBn
              ? 'সাধারণ সাইট বনাম প্রফেশনাল রিডিজাইনের পার্থক্য দেখুন'
              : 'See the Difference a Modern Redesign & Speed Boost Makes'}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">
            {isBn
              ? 'স্লাইডার টেনে আগে ও পরের ডিজাইন তুলনা করুন এবং আপনার ব্যবসার সম্ভাব্য অতিরিক্ত সেল হিসাব করুন।'
              : 'Drag the split slider to compare an outdated site vs my modern redesign, then estimate your monthly revenue lift.'}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Interactive Before / After Comparison Slider */}
          <div className="lg:col-span-7 rounded-2xl bg-white p-5 sm:p-6 shadow-xs edge-lighting-card edge-lighting-card-soft flex flex-col justify-between gap-4">
            <div className="relative z-10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                <ArrowLeftRight className="h-4 w-4 text-[#E21B70]" aria-hidden="true" />
                <span>{isBn ? 'Before / After রিডিজাইন স্লাইডার' : 'Drag to Compare: Before vs After'}</span>
              </div>
              <span className="font-mono text-xs font-bold text-[#E21B70] tabular-nums">
                {splitPct}%
              </span>
            </div>

            <div className="relative z-10 w-full aspect-[16/10] rounded-xl overflow-hidden border border-slate-200 select-none">
              {/* AFTER Layer (Modern, High-Converting Redesign) */}
              <div className="absolute inset-0 bg-gradient-to-br from-[#090d1a] via-[#101830] to-[#0a1326] p-5 sm:p-7 flex flex-col justify-between text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                    <span className="font-display text-xs sm:text-sm font-bold tracking-wide">
                      BRAND<span className="text-[#ff5ca3]">PRO.</span>
                    </span>
                  </div>
                  <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-[10px] sm:text-xs font-bold text-emerald-300">
                    {isBn ? 'পরে · PageSpeed 97' : 'AFTER · PageSpeed 97'}
                  </span>
                </div>

                <div className="space-y-2.5 max-w-[78%]">
                  <span className="inline-block rounded bg-pink-500/20 px-2 py-0.5 text-[10px] font-bold text-pink-300">
                    {isBn ? 'নতুন মডার্ন ডিজাইন' : 'Conversion-Optimized UI'}
                  </span>
                  <p className="font-display text-lg sm:text-2xl font-extrabold leading-tight">
                    {isBn
                      ? 'দ্রুত লোডিং ও প্রিমিয়াম ব্র্যান্ড লুক — ৩.২x বেশি সেল!'
                      : 'Fast, Mobile-First & Built to Convert Visitors.'}
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <span className="rounded-md bg-gradient-to-r from-[#E21B70] to-[#6366F1] px-3 py-1.5 text-[11px] font-bold shadow-md">
                      {isBn ? 'এখনই অর্ডার করুন →' : 'Order Now →'}
                    </span>
                    <span className="rounded-md border border-white/20 px-3 py-1.5 text-[11px] font-semibold text-slate-200">
                      0.8s Load
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2">
                  {[
                    { k: 'LCP', v: '0.8s' },
                    { k: 'Mobile', v: '100%' },
                    { k: 'SEO', v: '98/100' },
                  ].map((m) => (
                    <div
                      key={m.k}
                      className="rounded-lg bg-white/8 border border-white/12 px-2.5 py-2 text-center"
                    >
                      <p className="font-mono text-xs sm:text-sm font-extrabold text-cyan-300 tabular-nums">
                        {m.v}
                      </p>
                      <p className="text-[10px] text-slate-300">{m.k}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* BEFORE Layer (Clipped by slider %) */}
              <div
                className="absolute inset-0 bg-[#e5e7eb] p-5 sm:p-7 flex flex-col justify-between text-[#1e293b]"
                style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
              >
                <div className="flex items-center justify-between border-b-2 border-[#94a3b8] pb-2">
                  <span className="font-serif text-xs sm:text-sm font-bold text-[#334155]">
                    OldCompanySite2018
                  </span>
                  <span className="bg-[#fde68a] border border-[#f59e0b] px-2 py-0.5 text-[10px] sm:text-xs font-bold text-[#451a03]">
                    {isBn ? 'আগে · স্পিড 41' : 'BEFORE · Score 41'}
                  </span>
                </div>

                <div className="space-y-2 max-w-[82%] font-serif">
                  <p className="text-base sm:text-xl font-bold text-[#1e293b] leading-snug">
                    {isBn
                      ? 'পুরনো ডিজাইন, ধীর লোডিং এবং মোবাইলে ভেঙে যাওয়া লেআউট'
                      : 'Cluttered Layout, Slow Loading & Low Trust.'}
                  </p>
                  <p className="text-[11px] sm:text-xs text-[#475569]">
                    {isBn
                      ? '৬.৪ সেকেন্ড লোড টাইম · কোনো ক্লিয়ার CTA নেই'
                      : '6.4s load time · Weak mobile UX · No clear CTA'}
                  </p>
                  <div className="pt-1">
                    <span className="inline-block border border-[#64748b] bg-[#cbd5e1] px-2.5 py-1 text-[11px] text-[#1e293b]">
                      Click here...
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2">
                  {[
                    { k: 'LCP', v: '6.4s' },
                    { k: 'Mobile', v: '52%' },
                    { k: 'SEO', v: '48/100' },
                  ].map((m) => (
                    <div
                      key={m.k}
                      className="border border-[#94a3b8] bg-[#d1d5db] px-2.5 py-2 text-center"
                    >
                      <p className="font-mono text-xs sm:text-sm font-bold text-[#78350f] tabular-nums">
                        {m.v}
                      </p>
                      <p className="text-[10px] text-[#334155]">{m.k}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Divider Line & Draggable Handle */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 w-[3px] bg-gradient-to-b from-[#ff2e93] via-white to-[#00e5ff] shadow-[0_0_12px_rgba(0,229,255,0.8)]"
                style={{ left: `calc(${splitPct}% - 1.5px)` }}
              >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white text-slate-900 border-2 border-[#E21B70] shadow-lg">
                  <ArrowLeftRight className="h-4 w-4" />
                </div>
              </div>

              {/* Native Accessible Range Overlay for silky mouse + touch + keyboard dragging */}
              <input
                type="range"
                min={8}
                max={92}
                value={splitPct}
                onChange={(e) => setSplitPct(Number(e.target.value))}
                aria-label="Compare before and after website redesign"
                data-testid="redesign-split-slider"
                className="absolute inset-0 h-full w-full opacity-0 cursor-ew-resize"
              />
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Gauge className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                {isBn ? 'গড় স্পিড বৃদ্ধি: 41 → 97' : 'Avg. PageSpeed Gain: 41 → 97'}
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <TrendingUp className="h-4 w-4 text-[#E21B70]" aria-hidden="true" />
                {isBn ? 'গড় কনভার্শন গ্রোথ: ২.৩x+' : 'Typical Conversion Lift: 2.3x+'}
              </span>
            </div>
          </div>

          {/* Right Card: Blueprint Switcher + Live ROI Revenue Simulator */}
          <div className="lg:col-span-5 rounded-2xl bg-white p-5 sm:p-6 shadow-xs edge-lighting-card edge-lighting-card-featured flex flex-col justify-between gap-5">
            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#E21B70]">
                  {isBn ? 'ওয়েবসাইট ব্লুপ্রিন্ট ও ROI ক্যালকুলেটর' : 'Blueprint & Revenue Simulator'}
                </p>
                <span className="font-mono text-xs font-extrabold text-slate-950">
                  {activeBp.price}
                </span>
              </div>

              {/* 4 Type Selector Tabs */}
              <div className="grid grid-cols-2 gap-2">
                {BLUEPRINTS.map((bp) => {
                  const Icon = bp.icon;
                  const active = bp.id === selectedBp;
                  return (
                    <button
                      key={bp.id}
                      type="button"
                      onClick={() => setSelectedBp(bp.id)}
                      aria-pressed={active}
                      className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? 'border-[#E21B70] bg-gradient-to-r from-[#E21B70] to-[#9333EA] text-white shadow-sm'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#E21B70]/50'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{isBn ? bp.labelBn : bp.labelEn}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Blueprint Details */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-bold text-[#C4145F]">{activeBp.stack}</span>
                  <span className="font-semibold text-slate-600">
                    {isBn ? activeBp.daysBn : activeBp.daysEn}
                  </span>
                </div>
                <div className="space-y-1">
                  {(isBn ? activeBp.featuresBn : activeBp.featuresEn).map((feat) => (
                    <p key={feat} className="flex items-center gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" aria-hidden="true" />
                      <span>{feat}</span>
                    </p>
                  ))}
                </div>
              </div>

              {/* Live ROI Sliders */}
              <div className="space-y-3 pt-1">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-700">
                      {isBn ? 'মাসিক ভিজিটর' : 'Monthly Visitors'}
                    </span>
                    <span className="font-mono font-bold text-slate-950 tabular-nums">
                      {visitors.toLocaleString('en-US')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={500}
                    max={25000}
                    step={500}
                    value={visitors}
                    onChange={(e) => setVisitors(Number(e.target.value))}
                    className="w-full accent-[#E21B70] cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-semibold text-slate-700">
                      {isBn ? 'গড় অর্ডার মূল্য' : 'Avg. Order / Lead Value'}
                    </span>
                    <span className="font-mono font-bold text-slate-950 tabular-nums">
                      {formatMoney(avgOrder)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={500}
                    step={5}
                    value={avgOrder}
                    onChange={(e) => setAvgOrder(Number(e.target.value))}
                    className="w-full accent-[#6366F1] cursor-pointer"
                  />
                </div>
              </div>

              {/* Estimated Monthly Lift Result */}
              <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/10 p-3.5 flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    {isBn ? 'সম্ভাব্য অতিরিক্ত মাসিক আয়' : 'Est. Extra Monthly Revenue'}
                  </p>
                  <p className="text-[10px] text-slate-600 tabular-nums">
                    {formatMoney(beforeMonthly)} → {formatMoney(afterMonthly)}/mo
                  </p>
                </div>
                <span
                  data-testid="roi-extra-revenue"
                  className="font-display text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums"
                >
                  +{formatMoney(extraMonthly)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onApplyBlueprint(
                  activeBp.serviceTitle,
                  activeBp.price,
                  `Hi Rakib, I'd like to build a ${activeBp.labelEn} (${activeBp.stack}) with estimated delivery ${activeBp.daysEn}.`
                )
              }
              className="btn-fiverr-glow relative z-10 w-full inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-xs sm:text-sm font-bold text-white cursor-pointer"
            >
              <span>{isBn ? 'এই প্রজেক্ট শুরু করুন' : 'Start This Blueprint'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
