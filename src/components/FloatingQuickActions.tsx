import { FormEvent, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Link2,
  MessageCircle,
  MessageSquareText,
  RotateCcw,
  Search,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useCms } from '../context/CmsContext';
import { SectionId } from '../data/portfolioData';
import {
  buildSimulatedReply,
  ChatAction,
  ChatMessage,
  createMessageId,
  createTicketId,
  createWelcomeMessage,
  formatChatTime,
  QUICK_REPLIES,
  StoredChatInquiry,
  validateChatInquiry,
} from '../utils/chatSimulation';

interface FloatingQuickActionsProps {
  onOpenSearch: () => void;
  onNavigate?: (sectionId: SectionId) => void;
  onApplyInquiry?: (serviceTitle: string, budgetLabel: string, summaryText: string) => void;
}

const HISTORY_KEY = 'rh_live_chat_history_v1';
const INQUIRIES_KEY = 'rh_live_chat_inquiries_v1';
const SEEN_KEY = 'rh_live_chat_seen_v1';

function loadStoredMessages(lang: 'en' | 'bn'): ChatMessage[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ChatMessage[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [createWelcomeMessage(lang)];
}

function loadStoredInquiries(): StoredChatInquiry[] {
  try {
    const raw = localStorage.getItem(INQUIRIES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredChatInquiry[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

export default function FloatingQuickActions({
  onOpenSearch,
  onNavigate,
  onApplyInquiry,
}: FloatingQuickActionsProps) {
  const { lang } = useLanguage();
  const { config } = useCms();
  const isBn = lang === 'bn';

  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'links'>('chat');
  const [copied, setCopied] = useState(false);
  const [dhakaTime, setDhakaTime] = useState('');
  const [hasSeen, setHasSeen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SEEN_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [messages, setMessages] = useState<ChatMessage[]>(() => loadStoredMessages(lang));
  const [inquiries, setInquiries] = useState<StoredChatInquiry[]>(() => loadStoredInquiries());
  const [draft, setDraft] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  // Inline inquiry form state
  const [showInquiryForm, setShowInquiryForm] = useState(false);
  const [inqName, setInqName] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqMessage, setInqMessage] = useState('');
  const [inqService, setInqService] = useState('Custom WordPress Website Design');
  const [inqError, setInqError] = useState('');
  const [avatarFailed, setAvatarFailed] = useState(false);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const replyTimerRef = useRef<number | null>(null);

  // Keep Dhaka live time updated
  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Dhaka',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        }).format(new Date());
        setDhakaTime(formatted);
      } catch {
        setDhakaTime('');
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  // Persist chat history
  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      // ignore storage quota errors
    }
  }, [messages]);

  // Persist visitor inquiries
  useEffect(() => {
    try {
      localStorage.setItem(INQUIRIES_KEY, JSON.stringify(inquiries.slice(-20)));
    } catch {
      // ignore storage quota errors
    }
  }, [inquiries]);

  // Update welcome text when language toggles if conversation only has welcome message
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome_msg') {
        return [createWelcomeMessage(lang)];
      }
      return prev;
    });
  }, [lang]);

  // Scroll smoothly to newest message
  useEffect(() => {
    if (open && activeTab === 'chat') {
      listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, isTyping, showInquiryForm, open, activeTab]);

  // Focus input on open & handle Escape
  useEffect(() => {
    if (!open) return;
    if (activeTab === 'chat' && !showInquiryForm) {
      const t = window.setTimeout(() => inputRef.current?.focus(), 140);
      return () => window.clearTimeout(t);
    }
  }, [open, activeTab, showInquiryForm]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  // Clean up reply timer on unmount
  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const waHref =
    config.contactInfo.whatsappUrl ||
    `https://wa.me/${config.contactInfo.phoneDisplay.replace(/\D/g, '')}?text=${encodeURIComponent(
      'Hi Rakib, I saw your portfolio and want to discuss a website project!'
    )}`;

  const handleToggleOpen = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next && !hasSeen) {
        setHasSeen(true);
        try {
          localStorage.setItem(SEEN_KEY, '1');
        } catch {
          // ignore
        }
      }
      return next;
    });
  };

  const handleCopyEmail = () => {
    try {
      void navigator.clipboard.writeText(config.contactInfo.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleResetChat = () => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
      replyTimerRef.current = null;
    }
    setIsTyping(false);
    setShowInquiryForm(false);
    setInqError('');
    setMessages([createWelcomeMessage(lang)]);
    setActiveTab('chat');
  };

  const scrollToSection = (sectionId: SectionId, elementId?: string) => {
    if (elementId) {
      const el = document.getElementById(elementId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setOpen(false);
        return;
      }
    }
    if (onNavigate) {
      onNavigate(sectionId);
      setOpen(false);
      return;
    }
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setOpen(false);
    }
  };

  const handleSendMessage = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: createMessageId('user'),
      sender: 'user',
      text: trimmed,
      timestamp: formatChatTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setDraft('');
    setIsTyping(true);
    setActiveTab('chat');

    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }

    replyTimerRef.current = window.setTimeout(() => {
      const reply = buildSimulatedReply(trimmed, lang);
      setMessages((prev) => [...prev, reply]);
      setIsTyping(false);
      if (reply.showInquiryPrompt) {
        setShowInquiryForm(true);
        if (!inqMessage.trim() && trimmed.length >= 8) {
          setInqMessage(trimmed);
        }
      }
      replyTimerRef.current = null;
    }, 680);
  };

  const handleComposerSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSendMessage(draft);
  };

  const handleActionClick = (action: ChatAction) => {
    switch (action.type) {
      case 'navigate_packages':
        scrollToSection('service', 'packages');
        break;
      case 'navigate_portfolio':
        scrollToSection('portfolio');
        break;
      case 'navigate_redesign_lab':
        scrollToSection('portfolio', 'redesign-lab');
        break;
      case 'navigate_contact':
        if (onApplyInquiry && (action.prefillMessage || action.prefillService)) {
          onApplyInquiry(
            action.prefillService || inqService,
            action.prefillBudget || '',
            action.prefillMessage || ''
          );
          setOpen(false);
        } else {
          scrollToSection('contact');
        }
        break;
      case 'open_inquiry_form':
        if (action.prefillService) setInqService(action.prefillService);
        setActiveTab('chat');
        setShowInquiryForm(true);
        setInqError('');
        break;
      case 'open_whatsapp':
        window.open(waHref, '_blank', 'noopener,noreferrer');
        break;
      case 'open_fiverr':
        window.open(config.hero.fiverrUrl, '_blank', 'noopener,noreferrer');
        break;
    }
  };

  const handleInquirySubmit = (e: FormEvent) => {
    e.preventDefault();
    const check = validateChatInquiry(
      { name: inqName, email: inqEmail, message: inqMessage },
      lang
    );
    if (!check.valid) {
      setInqError(check.error || 'Please check your inquiry details.');
      return;
    }

    const ticketId = createTicketId();
    const saved: StoredChatInquiry = {
      ticketId,
      name: inqName.trim(),
      email: inqEmail.trim(),
      message: inqMessage.trim(),
      createdAt: new Date().toISOString(),
    };

    setInquiries((prev) => [saved, ...prev]);
    setInqError('');
    setShowInquiryForm(false);

    const confirmationMsg: ChatMessage = {
      id: createMessageId('bot'),
      sender: 'bot',
      ticketId,
      timestamp: formatChatTime(),
      text: isBn
        ? `ধন্যবাদ ${saved.name}! আপনার ইনকোয়ারিটি সেভ হয়েছে (${ticketId})। রাকিব সাধারণত ১ ঘণ্টার মধ্যে ${saved.email} ঠিকানায় উত্তর দেবেন।`
        : `Thank you, ${saved.name}! Your inquiry is saved (${ticketId}). Rakib typically responds to ${saved.email} within 1 hour.`,
      actions: [
        {
          labelEn: 'Send via Contact Form',
          labelBn: 'কন্টাক্ট ফর্মে পাঠান',
          type: 'navigate_contact',
          prefillService: inqService,
          prefillMessage: `Inquiry ${ticketId} from ${saved.name} (${saved.email}): ${saved.message}`,
        },
        {
          labelEn: 'Chat on WhatsApp',
          labelBn: 'WhatsApp-এ পাঠান',
          type: 'open_whatsapp',
        },
      ],
    };

    setMessages((prev) => [...prev, confirmationMsg]);
    setInqName('');
    setInqEmail('');
    setInqMessage('');
  };

  return (
    <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end gap-2.5">
      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-modal="false"
            aria-label={isBn ? 'লাইভ চ্যাট উইজেট' : 'Live chat widget'}
            data-testid="live-chat-panel"
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="w-[calc(100vw-2.5rem)] sm:w-[370px] h-[min(540px,calc(100vh-6.5rem))] rounded-2xl bg-white shadow-2xl edge-lighting-card edge-lighting-card-featured overflow-hidden flex flex-col"
          >
            {/* Header (always rich dark gradient for crisp contrast in both Light & Dark modes) */}
            <div className="relative z-10 bg-gradient-to-r from-[#0f172a] via-[#1e1b4b] to-[#831843] px-4 pt-3.5 pb-2.5 text-white shrink-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="relative h-10 w-10 shrink-0">
                    {!avatarFailed && config.hero.portraitUrl ? (
                      <img
                        src={config.hero.portraitUrl}
                        alt="Rakib Hossain"
                        onError={() => setAvatarFailed(true)}
                        className="h-10 w-10 rounded-full object-cover border-2 border-white/30"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 border border-white/25 font-display text-xs font-extrabold text-white">
                        RH
                      </div>
                    )}
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#1e1b4b]"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-bold leading-tight truncate text-white">
                        {config.contactInfo.fullName}
                      </p>
                      <span className="rounded-full bg-emerald-400/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-emerald-200">
                        {isBn ? 'অনলাইন' : 'Online'}
                      </span>
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-white/80 truncate">
                      <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>
                        {isBn ? 'সিমুলেটেড চ্যাট' : 'Live Inquiry Chat'}
                        {dhakaTime ? ` · ${dhakaTime}` : ''}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={handleResetChat}
                    aria-label={isBn ? 'চ্যাট রিসেট করুন' : 'Reset chat'}
                    title={isBn ? 'নতুন চ্যাট' : 'New chat'}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-white/80 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label={isBn ? 'চ্যাট বন্ধ করুন' : 'Close chat'}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-white/80 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div
                role="tablist"
                aria-label={isBn ? 'চ্যাট ভিউ ট্যাব' : 'Widget view tabs'}
                className="mt-3 grid grid-cols-2 gap-1 rounded-lg bg-white/10 p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'chat'}
                  onClick={() => setActiveTab('chat')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                    activeTab === 'chat'
                      ? 'bg-[#ffffff] text-[#0f172a] shadow-xs'
                      : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'লাইভ চ্যাট' : 'Live Chat'}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'links'}
                  onClick={() => setActiveTab('links')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-bold transition-colors cursor-pointer ${
                    activeTab === 'links'
                      ? 'bg-[#ffffff] text-[#0f172a] shadow-xs'
                      : 'text-white/85 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'কুইক লিংক' : 'Quick Links'}</span>
                </button>
              </div>
            </div>

            {activeTab === 'chat' ? (
              <div className="relative z-10 flex flex-1 flex-col min-h-0 bg-slate-50">
                {/* Message Thread */}
                <div
                  role="log"
                  aria-live="polite"
                  data-testid="live-chat-messages"
                  className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3"
                >
                  {messages.map((msg) => {
                    const isUser = msg.sender === 'user';
                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs whitespace-pre-line ${
                            isUser
                              ? 'rounded-br-sm bg-gradient-to-r from-[#E21B70] to-[#9333EA] text-white'
                              : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'
                          }`}
                        >
                          {msg.ticketId && (
                            <span className="mb-1.5 inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                              <Check className="h-3 w-3" aria-hidden="true" />
                              {msg.ticketId}
                            </span>
                          )}
                          <p>{msg.text}</p>
                        </div>

                        {msg.actions && msg.actions.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-1.5 max-w-[92%]">
                            {msg.actions.map((action, idx) => (
                              <button
                                key={`${msg.id}_act_${idx}`}
                                type="button"
                                onClick={() => handleActionClick(action)}
                                className="inline-flex items-center gap-1 rounded-full border border-[#E21B70]/40 bg-white px-2.5 py-1 text-[10.5px] font-bold text-[#C4145F] hover:bg-[#E21B70] hover:text-white transition-colors cursor-pointer"
                              >
                                <span>{isBn ? action.labelBn : action.labelEn}</span>
                                <ArrowRight className="h-3 w-3" aria-hidden="true" />
                              </button>
                            ))}
                          </div>
                        )}

                        <span className="mt-1 px-1 text-[10px] text-slate-500 tabular-nums">
                          {msg.timestamp}
                        </span>
                      </div>
                    );
                  })}

                  {isTyping && (
                    <div
                      data-testid="live-chat-typing"
                      className="flex items-start"
                      aria-label={isBn ? 'রাকিব টাইপ করছেন' : 'Assistant is typing'}
                    >
                      <div className="inline-flex items-center gap-1 rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3.5 py-2.5 shadow-xs">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#E21B70] animate-bounce [animation-delay:0ms]" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[#9333EA] animate-bounce [animation-delay:120ms]" />
                        <span className="h-1.5 w-1.5 rounded-full bg-cyan-500 animate-bounce [animation-delay:240ms]" />
                      </div>
                    </div>
                  )}

                  {/* Inline Inquiry Form */}
                  {showInquiryForm && (
                    <form
                      onSubmit={handleInquirySubmit}
                      data-testid="live-chat-inquiry-form"
                      className="rounded-xl border border-[#E21B70]/35 bg-white p-3 space-y-2.5 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-slate-900 inline-flex items-center gap-1.5">
                          <Sparkles className="h-3.5 w-3.5 text-[#E21B70]" aria-hidden="true" />
                          <span>{isBn ? 'প্রজেক্ট ইনকোয়ারি পাঠান' : 'Quick Project Inquiry'}</span>
                        </p>
                        <button
                          type="button"
                          onClick={() => setShowInquiryForm(false)}
                          aria-label={isBn ? 'ফর্ম বন্ধ করুন' : 'Close inquiry form'}
                          className="text-slate-500 hover:text-slate-800 cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <input
                        type="text"
                        value={inqName}
                        onChange={(e) => setInqName(e.target.value)}
                        placeholder={isBn ? 'আপনার নাম *' : 'Your name *'}
                        aria-label={isBn ? 'আপনার নাম' : 'Your name'}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#E21B70] focus:outline-none"
                      />
                      <input
                        type="email"
                        value={inqEmail}
                        onChange={(e) => setInqEmail(e.target.value)}
                        placeholder={isBn ? 'ইমেইল ঠিকানা *' : 'Email address *'}
                        aria-label={isBn ? 'ইমেইল ঠিকানা' : 'Email address'}
                        className="w-full rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#E21B70] focus:outline-none"
                      />
                      <textarea
                        rows={2}
                        value={inqMessage}
                        onChange={(e) => setInqMessage(e.target.value)}
                        placeholder={
                          isBn
                            ? 'কী ধরনের ওয়েবসাইট দরকার লিখুন *'
                            : 'Briefly describe your website or goal *'
                        }
                        aria-label={isBn ? 'প্রজেক্ট বিবরণ' : 'Project details'}
                        className="w-full resize-none rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#E21B70] focus:outline-none"
                      />

                      {inqError && (
                        <p
                          role="alert"
                          data-testid="live-chat-inquiry-error"
                          className="text-[11px] font-semibold text-rose-600 dark:text-rose-400"
                        >
                          {inqError}
                        </p>
                      )}

                      <button
                        type="submit"
                        data-testid="live-chat-inquiry-submit"
                        className="w-full rounded-lg bg-gradient-to-r from-[#E21B70] to-[#9333EA] px-3 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer"
                      >
                        {isBn ? 'ইনকোয়ারি সেভ করুন' : 'Submit Inquiry'}
                      </button>
                    </form>
                  )}

                  <div ref={listEndRef} />
                </div>

                {/* Quick Reply Chips */}
                <div className="border-t border-slate-200 bg-white px-3 pt-2 pb-1.5 shrink-0">
                  <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                    {QUICK_REPLIES.map((chip) => (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => handleSendMessage(isBn ? chip.promptBn : chip.promptEn)}
                        className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10.5px] font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#C4145F] transition-colors cursor-pointer"
                      >
                        {isBn ? chip.labelBn : chip.labelEn}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Composer */}
                <form
                  onSubmit={handleComposerSubmit}
                  className="border-t border-slate-200 bg-white px-3 py-2.5 shrink-0 space-y-1.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      ref={inputRef}
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      data-testid="live-chat-input"
                      placeholder={
                        isBn ? 'প্রশ্ন লিখুন (যেমন: দাম, ই-কমার্স)...' : 'Ask about pricing, stores, speed...'
                      }
                      aria-label={isBn ? 'চ্যাট মেসেজ লিখুন' : 'Type a chat message'}
                      className="flex-1 min-w-0 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#E21B70] focus:outline-none"
                    />
                    <button
                      type="submit"
                      data-testid="live-chat-send"
                      disabled={!draft.trim()}
                      aria-label={isBn ? 'মেসেজ পাঠান' : 'Send message'}
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-[#E21B70] to-[#9333EA] text-white shadow-sm disabled:opacity-40 hover:opacity-95 transition-opacity cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Send className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-center text-[10px] text-slate-500">
                    {isBn
                      ? 'সিমুলেটেড চ্যাট ডেমো · দ্রুত রিপ্লাই পেতে WhatsApp ব্যবহার করুন'
                      : 'Simulated chat assistant · Saved locally in this browser'}
                    {inquiries.length > 0
                      ? isBn
                        ? ` · ${inquiries.length}টি ইনকোয়ারি`
                        : ` · ${inquiries.length} saved`
                      : ''}
                  </p>
                </form>
              </div>
            ) : (
              /* Quick Links Tab (preserves previous Quick Connect functionality) */
              <div className="relative z-10 flex-1 overflow-y-auto bg-slate-50 p-4 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-1">
                  {isBn ? 'সরাসরি যোগাযোগ' : 'Direct Contact'}
                </p>

                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-3 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition-colors"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1">
                    {isBn ? 'WhatsApp-এ মেসেজ করুন' : 'Chat on WhatsApp'}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                </a>

                <a
                  href={config.hero.fiverrUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-xl border border-[#E21B70]/25 bg-[#FDF2F7] px-3.5 py-3 text-xs font-bold text-[#C4145F] hover:bg-pink-500/20 transition-colors"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="flex-1">
                    {isBn ? 'Fiverr-এ অর্ডার করুন' : 'Order on Fiverr'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs font-semibold text-slate-800 hover:border-[#E21B70] transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check className="h-4 w-4 shrink-0 text-emerald-500" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
                  )}
                  <span className="flex-1 text-left">
                    {copied
                      ? isBn
                        ? 'ইমেইল কপি হয়েছে!'
                        : 'Email Copied!'
                      : config.contactInfo.email}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenSearch();
                  }}
                  className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-xs font-semibold text-slate-800 hover:border-indigo-400 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-3">
                    <Search className="h-4 w-4 shrink-0 text-indigo-500" aria-hidden="true" />
                    <span>{isBn ? 'কুইক সার্চ' : 'Quick Search'}</span>
                  </span>
                  <kbd className="rounded border border-slate-300 px-1.5 py-0.5 font-mono text-[10px]">
                    ⌘K
                  </kbd>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('chat');
                    setShowInquiryForm(true);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#E21B70] to-[#9333EA] px-3.5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity cursor-pointer mt-2"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isBn ? 'প্রজেক্ট ইনকোয়ারি ফর্ম খুলুন' : 'Open Quick Inquiry Form'}</span>
                </button>

                {inquiries.length > 0 && (
                  <div className="pt-2 space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 px-1">
                      {isBn ? 'সাম্প্রতিক ইনকোয়ারি' : 'Saved Inquiries'}
                    </p>
                    {inquiries.slice(0, 3).map((inq) => (
                      <div
                        key={inq.ticketId}
                        className="rounded-lg border border-slate-200 bg-white p-2.5 text-[11px]"
                      >
                        <div className="flex items-center justify-between font-bold text-slate-800">
                          <span className="truncate">{inq.name}</span>
                          <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">
                            {inq.ticketId}
                          </span>
                        </div>
                        <p className="mt-0.5 text-slate-500 line-clamp-2">{inq.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Launcher Button with 3-Color Laser Border */}
      <button
        type="button"
        data-testid="quick-connect-fab"
        onClick={handleToggleOpen}
        aria-expanded={open}
        aria-label={isBn ? 'লাইভ চ্যাট উইজেট খুলুন' : 'Open live chat widget'}
        className="btn-admin-glow relative inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold shadow-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E21B70]"
      >
        {open ? (
          <X className="h-4 w-4 text-[#E21B70]" aria-hidden="true" />
        ) : (
          <span className="relative inline-flex">
            <MessageCircle className="h-4 w-4 text-[#E21B70]" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white"
            />
          </span>
        )}
        <span>{open ? (isBn ? 'বন্ধ করুন' : 'Close') : isBn ? 'লাইভ চ্যাট' : 'Live Chat'}</span>
        {!open && !hasSeen && (
          <span
            aria-label={isBn ? '১টি নতুন বার্তা' : '1 unread message'}
            className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#E21B70] px-1 text-[10px] font-extrabold text-white"
          >
            1
          </span>
        )}
      </button>
    </div>
  );
}
