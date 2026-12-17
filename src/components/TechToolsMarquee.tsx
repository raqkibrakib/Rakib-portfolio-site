import { ReactNode } from 'react';
import { useLanguage } from '../context/LanguageContext';

interface ToolBadgeItem {
  id: string;
  name: string;
  subtitle: string;
  accentBg: string;
  renderIcon: () => ReactNode;
}

const DESIGN_AND_CMS_TOOLS: ToolBadgeItem[] = [
  {
    id: 'html5',
    name: 'HTML5',
    subtitle: 'Semantic Markup',
    accentBg: 'bg-[#E34F26]/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path fill="#E34F26" d="M3 2l1.6 18L12 22l7.4-2L21 2H3z" />
        <path fill="#EF652A" d="M12 3.6v16.7l6-1.6L19.3 3.6H12z" />
        <path
          fill="#FFFFFF"
          d="M12 10.2H8.4l-.2-2.2H12V5.8H5.8l.6 6.6H12v-2.2zm0 5.7l-2.8-.8-.2-2H6.8l.3 3.8 4.9 1.4V15.9zm0-5.7v2.2h2.9l-.3 2.8-2.6.7v2.3l4.7-1.3.7-7.7H12zm0-4.4V8h5.7l.2-2.2H12z"
        />
      </svg>
    ),
  },
  {
    id: 'css3',
    name: 'CSS3',
    subtitle: 'Modern Layouts',
    accentBg: 'bg-[#1572B6]/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path fill="#1572B6" d="M3 2l1.6 18L12 22l7.4-2L21 2H3z" />
        <path fill="#33A9DC" d="M12 3.6v16.7l6-1.6L19.3 3.6H12z" />
        <path
          fill="#FFFFFF"
          d="M12 10.1H6.5l.2 2.1H12v2.2l-2.7-.7-.2-1.8H6.9l.3 3.6 4.8 1.3 4.8-1.3.7-7.6H6l.2-2.1h11.6L18 3.6H6l.2 2.2H12v4.3z"
        />
      </svg>
    ),
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    subtitle: 'ES6+ Interactive',
    accentBg: 'bg-[#F7DF1E]/25',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#F7DF1E" />
        <path
          fill="#0F172A"
          d="M11.1 16.9c0 1.4-.8 2.2-2.2 2.2-1 0-1.7-.5-2.1-1.3l1.3-.8c.2.4.5.6.9.6.5 0 .8-.2.8-.9V11h1.3v5.9zm6.2-.1c0 1.5-1.1 2.3-2.7 2.3-1.3 0-2.3-.6-2.8-1.6l1.3-.8c.3.6.8.9 1.5.9.7 0 1.1-.3 1.1-.8 0-.6-.5-.8-1.3-1.2l-.4-.2c-1.3-.5-2-1.2-2-2.5 0-1.3 1-2.2 2.5-2.2 1.1 0 1.9.4 2.4 1.3l-1.2.8c-.3-.5-.6-.7-1.1-.7-.5 0-.9.3-.9.7 0 .5.3.7 1.1 1.1l.4.2c1.4.6 2.1 1.3 2.1 2.4z"
        />
      </svg>
    ),
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    subtitle: 'Type-Safe Code',
    accentBg: 'bg-[#3178C6]/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#3178C6" />
        <path
          fill="#FFFFFF"
          d="M11.6 12.1H9.7v6.6H8v-6.6H6.1v-1.4h5.5v1.4zm6.4 4.3c0 1.5-1.1 2.4-2.8 2.4-1.2 0-2.1-.4-2.7-1.1l.9-1.2c.5.5 1.1.8 1.8.8.7 0 1.1-.3 1.1-.8 0-.5-.4-.7-1.3-1l-.5-.2c-1.3-.5-2-1.2-2-2.4 0-1.4 1.1-2.3 2.6-2.3 1 0 1.9.3 2.5.9l-.8 1.2c-.5-.4-1-.6-1.6-.6-.6 0-1 .3-1 .7 0 .5.4.7 1.2 1l.5.2c1.4.5 2 1.2 2 2.4z"
        />
      </svg>
    ),
  },
  {
    id: 'wordpress',
    name: 'WordPress',
    subtitle: 'CMS Architecture',
    accentBg: 'bg-[#21759B]/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#21759B" />
        <path
          fill="#FFFFFF"
          d="M6.4 8.2l3.1 8.5 1.4-4.1-1.9-5.1c-.9.1-1.8.4-2.6.7zm5.1-.8l2.7 8.1 1.3-4.3c.4-1.1.5-2 .2-2.7-.3-.6-.6-1-.7-1.3h-3.5zm5.8 1.2c.3 1 .2 2.2-.3 3.7l-1.9 5.5c2.2-1.3 3.7-3.7 3.7-6.5 0-.9-.2-1.9-.5-2.7h-1zm-5.3 5l-1.5 4.4c.5.1 1 .2 1.5.2.6 0 1.2-.1 1.7-.2l-1.7-4.4z"
        />
      </svg>
    ),
  },
  {
    id: 'elementor',
    name: 'Elementor Pro',
    subtitle: 'Visual Builder',
    accentBg: 'bg-[#92003B]/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" fill="#92003B" />
        <rect x="7" y="7" width="2.4" height="10" fill="#FFFFFF" />
        <rect x="11" y="7" width="6" height="2.3" fill="#FFFFFF" />
        <rect x="11" y="10.8" width="5" height="2.3" fill="#FFFFFF" />
        <rect x="11" y="14.7" width="6" height="2.3" fill="#FFFFFF" />
      </svg>
    ),
  },
  {
    id: 'woocommerce',
    name: 'WooCommerce',
    subtitle: 'E-Commerce Store',
    accentBg: 'bg-[#7F54B3]/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path
          fill="#7F54B3"
          d="M4 5h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-5l-3 3v-3H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"
        />
        <path
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M5.5 8.5l1.3 5 1.7-3.6 1.7 3.6 1.3-5M14.2 10.3a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4zm4.3 0a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4z"
        />
      </svg>
    ),
  },
  {
    id: 'tailwind',
    name: 'Tailwind CSS',
    subtitle: 'Utility Styling',
    accentBg: 'bg-[#06B6D4]/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path
          fill="#06B6D4"
          d="M12 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3.9 1 2 2 4.1 2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3-.9-1-2-2-4.1-2zm-5 6c-2.7 0-4.3 1.3-5 4 1-1.3 2.2-1.8 3.5-1.5.8.2 1.3.7 1.9 1.3.9 1 2 2 4.1 2 2.7 0 4.3-1.3 5-4-1 1.3-2.2 1.8-3.5 1.5-.8-.2-1.3-.7-1.9-1.3-.9-1-2-2-4.1-2z"
        />
      </svg>
    ),
  },
  {
    id: 'figma',
    name: 'Figma',
    subtitle: 'UI/UX to Web',
    accentBg: 'bg-[#F24E1E]/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path fill="#F24E1E" d="M8.5 3h3.5v6H8.5a3 3 0 0 1 0-6z" />
        <path fill="#FF7262" d="M12 3h3.5a3 3 0 0 1 0 6H12V3z" />
        <path fill="#A259FF" d="M8.5 9H12v6H8.5a3 3 0 0 1 0-6z" />
        <circle cx="15" cy="12" r="3" fill="#1ABCFE" />
        <path fill="#0ACF83" d="M8.5 15H12v3a3 3 0 1 1-3.5-3z" />
      </svg>
    ),
  },
];

const FULLSTACK_AND_DB_TOOLS: ToolBadgeItem[] = [
  {
    id: 'react',
    name: 'React.js',
    subtitle: 'Component UI',
    accentBg: 'bg-[#0EA5E9]/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <circle cx="12" cy="12" r="2.2" fill="#0EA5E9" />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.2"
          fill="none"
          stroke="#0EA5E9"
          strokeWidth="1.6"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.2"
          transform="rotate(60 12 12)"
          fill="none"
          stroke="#0EA5E9"
          strokeWidth="1.6"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.2"
          transform="rotate(120 12 12)"
          fill="none"
          stroke="#0EA5E9"
          strokeWidth="1.6"
        />
      </svg>
    ),
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    subtitle: 'App Router & SSR',
    accentBg: 'bg-slate-900/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#0F172A" />
        <path
          fill="#FFFFFF"
          d="M8.5 16.5V7.5h1.6l5.9 7.8V7.5h1.5v9h-1.6l-5.9-7.8v7.8H8.5z"
        />
      </svg>
    ),
  },
  {
    id: 'nodejs',
    name: 'Node.js',
    subtitle: 'Server Runtime',
    accentBg: 'bg-[#339933]/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path
          fill="#339933"
          d="M12 2l8.6 5v10L12 22l-8.6-5V7L12 2z"
        />
        <path
          fill="#FFFFFF"
          d="M9.5 15.2V8.8h1.5l3.2 4.1V8.8h1.4v6.4h-1.4L11 11.1v4.1H9.5z"
        />
      </svg>
    ),
  },
  {
    id: 'expressjs',
    name: 'Express.js',
    subtitle: 'REST API Server',
    accentBg: 'bg-slate-800/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <rect x="2" y="4" width="20" height="16" rx="4" fill="#1E293B" />
        <text
          x="12"
          y="15"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="8.5"
          fontWeight="700"
          fontFamily="monospace"
        >
          EX
        </text>
      </svg>
    ),
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    subtitle: 'NoSQL Database',
    accentBg: 'bg-[#47A248]/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path
          fill="#47A248"
          d="M12.2 2.2c.2.6 4.8 4.9 4.8 10.3 0 4-2.5 6.8-4.3 8.1l-.5.4-.1 1.2h-.7l-.1-1.2-.5-.4C9 19.3 6.5 16.5 6.5 12.5c0-5.4 4.6-9.7 4.8-10.3l.4-.8.5.8z"
        />
        <path fill="#B8E986" d="M12 4.2v15.4c1.7-1.2 3.8-3.8 3.8-7.2 0-4.2-2.8-7.2-3.8-8.2z" />
      </svg>
    ),
  },
  {
    id: 'php',
    name: 'PHP',
    subtitle: 'WP Hooks & Backend',
    accentBg: 'bg-[#777BB4]/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <ellipse cx="12" cy="12" rx="10.5" ry="6.5" fill="#777BB4" />
        <text
          x="12"
          y="14.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="7.8"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          PHP
        </text>
      </svg>
    ),
  },
  {
    id: 'firebase',
    name: 'Firebase',
    subtitle: 'Firestore & Auth',
    accentBg: 'bg-[#F59E0B]/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path fill="#FFA000" d="M4.5 18.2L7 4.4c.1-.6.9-.7 1.2-.2l2.6 4.9-6.3 9.1z" />
        <path fill="#F57C00" d="M4.5 18.2l8.5-7.9-2.2-1.2-6.3 9.1z" />
        <path fill="#FFCA28" d="M19.5 18.2l-2.3-13c-.1-.5-.7-.7-1.1-.3L4.5 18.2l7.2 3.6c.2.1.4.1.6 0l7.2-3.6z" />
      </svg>
    ),
  },
  {
    id: 'mysql',
    name: 'MySQL',
    subtitle: 'Relational Data',
    accentBg: 'bg-[#00758F]/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <ellipse cx="12" cy="6" rx="7.5" ry="3" fill="#00758F" />
        <path fill="#00758F" d="M4.5 6v4.5c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6c0 1.7-3.4 3-7.5 3S4.5 7.7 4.5 6z" />
        <path fill="#F29111" d="M4.5 12.2v5c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-5c0 1.7-3.4 3-7.5 3s-7.5-1.3-7.5-3z" />
      </svg>
    ),
  },
  {
    id: 'github',
    name: 'Git & GitHub',
    subtitle: 'Version Control',
    accentBg: 'bg-slate-900/10',
    renderIcon: () => (
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
        <path
          fill="#181717"
          d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.36-1.34-3.36-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03A9.56 9.56 0 0 1 12 6.84c.85 0 1.71.11 2.51.33 1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z"
        />
      </svg>
    ),
  },
];

function MarqueeTile({ item }: { item: ToolBadgeItem }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200/90 bg-white px-4 py-2.5 shadow-2xs hover:border-[#E21B70]/50 hover:shadow-sm transition-all shrink-0 select-none">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.accentBg}`}
      >
        {item.renderIcon()}
      </span>
      <div className="min-w-0">
        <p className="font-display text-sm font-bold text-slate-950 leading-tight whitespace-nowrap">
          {item.name}
        </p>
        <p className="text-[11px] font-medium text-slate-500 leading-tight whitespace-nowrap">
          {item.subtitle}
        </p>
      </div>
    </div>
  );
}

export default function TechToolsMarquee() {
  const { t } = useLanguage();

  return (
    <div
      data-testid="tech-tools-marquee"
      className="rounded-2xl border border-slate-200 bg-slate-50/75 py-5 sm:py-6 space-y-4 edge-lighting-card edge-lighting-card-soft"
    >
      <div className="px-5 sm:px-7 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C4145F]">
          {t.skills.codingSection.marqueeKicker}
        </p>
        <span className="text-xs text-slate-500">{t.skills.codingSection.marqueeHint}</span>
      </div>

      {/* Row 1: Web Design, Frontend & WordPress Ecosystem */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16 bg-gradient-to-r from-[#f9fafb] to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-16 bg-gradient-to-l from-[#f9fafb] to-transparent z-10"
        />
        <div className="animate-marquee-slow">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1}
              className="flex items-center gap-3.5 pr-3.5"
            >
              {DESIGN_AND_CMS_TOOLS.map((tool) => (
                <MarqueeTile key={`${dup}-${tool.id}`} item={tool} />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Row 2: Full-Stack Frameworks, APIs & Databases */}
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-16 bg-gradient-to-r from-[#f9fafb] to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-16 bg-gradient-to-l from-[#f9fafb] to-transparent z-10"
        />
        <div className="animate-marquee-reverse">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1}
              className="flex items-center gap-3.5 pr-3.5"
            >
              {FULLSTACK_AND_DB_TOOLS.map((tool) => (
                <MarqueeTile key={`${dup}-${tool.id}`} item={tool} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
