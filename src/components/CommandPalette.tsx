import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Check,
  Copy,
  ExternalLink,
  Home,
  IdCard,
  Languages,
  Mail,
  MessageSquare,
  Moon,
  Paintbrush,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { PortfolioProject, SectionId } from '../data/portfolioData';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useCms } from '../context/CmsContext';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (sectionId: SectionId) => void;
  onOpenProject: (project: PortfolioProject) => void;
}

interface PaletteItem {
  id: string;
  group: string;
  label: string;
  subtitle?: string;
  icon: typeof Home;
  keywords: string;
  accent?: string;
  action: () => void;
}

export default function CommandPalette({
  open,
  onClose,
  onNavigate,
  onOpenProject,
}: CommandPaletteProps) {
  const { lang, toggleLang } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const { config } = useCms();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const isBn = lang === 'bn';

  const copyText = (id: string, text: string) => {
    try {
      void navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore clipboard errors
    }
  };

  const items = useMemo<PaletteItem[]>(() => {
    const navGroup = isBn ? 'নেভিগেশন' : 'Navigation';
    const actGroup = isBn ? 'দ্রুত কাজ' : 'Quick Actions';
    const projGroup = isBn ? 'প্রজেক্ট সমূহ' : 'Portfolio Projects';

    const list: PaletteItem[] = [
      {
        id: 'nav-home',
        group: navGroup,
        label: isBn ? 'হোম সেকশন' : 'Go to Home',
        icon: Home,
        keywords: 'home hero top rakib হোম',
        action: () => {
          onNavigate('home');
          onClose();
        },
      },
      {
        id: 'nav-about',
        group: navGroup,
        label: isBn ? 'আমার সম্পর্কে' : 'About Me',
        icon: IdCard,
        keywords: 'about bio experience সম্পর্কে',
        action: () => {
          onNavigate('about');
          onClose();
        },
      },
      {
        id: 'nav-service',
        group: navGroup,
        label: isBn ? 'সেবাসমূহ ও প্যাকেজ' : 'Services & Packages',
        icon: Briefcase,
        keywords: 'service wordpress elementor pricing package সেবা প্যাকেজ',
        action: () => {
          onNavigate('service');
          onClose();
        },
      },
      {
        id: 'nav-skills',
        group: navGroup,
        label: isBn ? 'দক্ষতা ও টেক স্ট্যাক' : 'Skills & Tech Stack',
        icon: Paintbrush,
        keywords: 'skills react nextjs node wordpress দক্ষতা',
        action: () => {
          onNavigate('skills');
          onClose();
        },
      },
      {
        id: 'nav-portfolio',
        group: navGroup,
        label: isBn ? 'পোর্টফোলিও প্রজেক্ট' : 'Portfolio Showcase',
        icon: Building2,
        keywords: 'portfolio work projects পোর্টফোলিও কাজ',
        action: () => {
          onNavigate('portfolio');
          onClose();
        },
      },
      {
        id: 'nav-lab',
        group: navGroup,
        label: isBn ? 'রিডিজাইন ও রেভিনিউ ল্যাব' : 'Redesign Slider & ROI Lab',
        subtitle: isBn ? 'আগে বনাম পরে তুলনা করুন' : 'Compare Before vs After redesign',
        icon: Sparkles,
        keywords: 'redesign before after roi calculator compare রিডিজাইন',
        action: () => {
          document.getElementById('redesign-lab')?.scrollIntoView({ behavior: 'smooth' });
          onClose();
        },
      },
      {
        id: 'nav-contact',
        group: navGroup,
        label: isBn ? 'যোগাযোগ ও অর্ডার ফর্ম' : 'Contact & Start Project',
        icon: MessageSquare,
        keywords: 'contact message email whatsapp hire যোগাযোগ অর্ডার',
        action: () => {
          onNavigate('contact');
          onClose();
        },
      },
      {
        id: 'act-theme',
        group: actGroup,
        label: isDark
          ? isBn
            ? 'লাইট মোড চালু করুন'
            : 'Switch to Light Mode'
          : isBn
            ? 'ডার্ক মোড চালু করুন'
            : 'Switch to Dark Mode',
        icon: isDark ? Sun : Moon,
        keywords: 'dark light theme mode ডার্ক লাইট থিম',
        action: () => {
          toggleTheme();
          onClose();
        },
      },
      {
        id: 'act-lang',
        group: actGroup,
        label: isBn ? 'Switch Language to English' : 'ভাষা বাংলায় পরিবর্তন করুন',
        icon: Languages,
        keywords: 'language english bangla bengali বাংলা ইংরেজি',
        action: () => {
          toggleLang();
          onClose();
        },
      },
      {
        id: 'act-copy-wa',
        group: actGroup,
        label: copiedId === 'wa' ? (isBn ? 'কপি হয়েছে!' : 'Copied WhatsApp!') : isBn ? 'WhatsApp নম্বর কপি করুন' : 'Copy WhatsApp Number',
        subtitle: config.contactInfo.phoneDisplay,
        icon: copiedId === 'wa' ? Check : Copy,
        keywords: 'whatsapp phone number copy হোয়াটসঅ্যাপ ফোন নম্বর',
        action: () => copyText('wa', config.contactInfo.phoneDisplay),
      },
      {
        id: 'act-copy-email',
        group: actGroup,
        label: copiedId === 'email' ? (isBn ? 'কপি হয়েছে!' : 'Copied Email!') : isBn ? 'ইমেইল কপি করুন' : 'Copy Email Address',
        subtitle: config.contactInfo.email,
        icon: copiedId === 'email' ? Check : Mail,
        keywords: 'email mail copy gmail ইমেইল',
        action: () => copyText('email', config.contactInfo.email),
      },
      {
        id: 'act-fiverr',
        group: actGroup,
        label: isBn ? 'Fiverr প্রোফাইল খুলুন' : 'Hire on Fiverr',
        subtitle: 'fiverr.com',
        icon: ExternalLink,
        keywords: 'fiverr order gig hire ফাইভার',
        action: () => {
          window.open(config.hero.fiverrUrl, '_blank', 'noopener,noreferrer');
          onClose();
        },
      },
    ];

    for (const proj of config.projects.slice(0, 8)) {
      list.push({
        id: `proj-${proj.id}`,
        group: projGroup,
        label: proj.title,
        subtitle: proj.category,
        icon: Building2,
        keywords: `${proj.title} ${proj.category} ${proj.stack.join(' ')}`.toLowerCase(),
        action: () => {
          onOpenProject(proj);
          onClose();
        },
      });
    }

    return list;
  }, [config, copiedId, isBn, isDark, onClose, onNavigate, onOpenProject, toggleLang, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.subtitle?.toLowerCase().includes(q) ?? false) ||
        item.keywords.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length ? (prev - 1 + filtered.length) % filtered.length : 0
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].action();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeIndex, filtered, onClose, open]);

  // Group filtered items preserving order
  const grouped = useMemo(() => {
    const map = new Map<string, Array<{ item: PaletteItem; flatIdx: number }>>();
    filtered.forEach((item, flatIdx) => {
      if (!map.has(item.group)) map.set(item.group, []);
      map.get(item.group)!.push({ item, flatIdx });
    });
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[12vh] sm:pt-[15vh]"
          role="dialog"
          aria-modal="true"
          aria-label={isBn ? 'কুইক সার্চ ও কমান্ড প্লেট' : 'Quick command palette'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onClose}
            aria-hidden="true"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden edge-lighting-card edge-lighting-card-featured"
          >
            <div className="relative z-10 flex flex-col">
              {/* Input Header */}
              <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3.5">
                <Search className="h-5 w-5 shrink-0 text-[#E21B70]" aria-hidden="true" />
                <input
                  ref={inputRef}
                  type="text"
                  data-testid="command-palette-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    isBn
                      ? 'যেকোনো সেকশন, প্রজেক্ট বা কমান্ড খুঁজুন...'
                      : 'Search sections, projects, dark mode, or actions...'
                  }
                  className="w-full bg-transparent text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none border-0 p-0"
                />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close search"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:border-[#E21B70] hover:text-[#E21B70] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {/* Results */}
              <div className="max-h-[380px] overflow-y-auto p-2 space-y-3">
                {grouped.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-500">
                    {isBn ? 'কিছু খুঁজে পাওয়া যায়নি।' : 'No matching commands or projects.'}
                  </p>
                ) : (
                  grouped.map(([groupName, entries]) => (
                    <div key={groupName} className="space-y-1">
                      <p className="px-3 pt-1 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        {groupName}
                      </p>
                      {entries.map(({ item, flatIdx }) => {
                        const Icon = item.icon;
                        const isSelected = flatIdx === activeIndex;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setActiveIndex(flatIdx)}
                            onClick={item.action}
                            className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#FDF2F7] text-[#C4145F]'
                                : 'text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            <span className="flex items-center gap-3 min-w-0">
                              <span
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${
                                  isSelected
                                    ? 'bg-gradient-to-br from-[#E21B70] to-[#6366F1] text-white'
                                    : 'bg-slate-100 text-slate-600'
                                }`}
                              >
                                <Icon className="h-4 w-4" aria-hidden="true" />
                              </span>
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold">
                                  {item.label}
                                </span>
                                {item.subtitle && (
                                  <span className="block truncate text-xs text-slate-500">
                                    {item.subtitle}
                                  </span>
                                )}
                              </span>
                            </span>
                            <ArrowRight
                              className={`h-4 w-4 shrink-0 transition-transform ${
                                isSelected ? 'translate-x-0.5 text-[#E21B70]' : 'opacity-30'
                              }`}
                              aria-hidden="true"
                            />
                          </button>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>

              {/* Footer Shortcuts Hint */}
              <div className="flex items-center justify-between border-t border-slate-200 px-4 py-2 text-[11px] text-slate-500">
                <span className="flex items-center gap-2">
                  <kbd className="rounded border border-slate-300 px-1.5 py-0.5 font-mono text-[10px]">↑↓</kbd>
                  <span>{isBn ? 'নির্বাচন' : 'Navigate'}</span>
                  <kbd className="rounded border border-slate-300 px-1.5 py-0.5 font-mono text-[10px]">Enter</kbd>
                  <span>{isBn ? 'খুলুন' : 'Select'}</span>
                </span>
                <span>
                  <kbd className="rounded border border-slate-300 px-1.5 py-0.5 font-mono text-[10px]">Esc</kbd>{' '}
                  {isBn ? 'বন্ধ' : 'Close'}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
