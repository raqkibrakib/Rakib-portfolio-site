import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Package,
  Phone,
  RefreshCw,
  Send,
  X,
} from 'lucide-react';
import { QUICK_BRIEF_TEMPLATES } from '../data/portfolioData';
import {
  ContactFormErrors,
  ContactFormValues,
  SelectedPackageSnapshot,
  formatDeliveryLabel,
  formatUsdPrice,
  getBriefStarterValues,
  validateContactForm,
} from '../utils/portfolioLogic';
import { buildGmailComposeUrl, buildOwnerEmailContent } from '../utils/emailPayload';
import { useLanguage } from '../context/LanguageContext';
import { InquirySubmitResult, useCms } from '../context/CmsContext';
import { resolveDisplayValue } from '../utils/cmsLogic';
import LottiePlayer from './LottiePlayer';
import { successCheckLottie } from '../data/lottieAnimations';

interface ContactSectionProps {
  preselectedService: string;
  preselectedBudget: string;
  preselectedMessage?: string;
  preselectedPackage?: SelectedPackageSnapshot | null;
  onClearPackage?: () => void;
}

export default function ContactSection({
  preselectedService,
  preselectedBudget,
  preselectedMessage = '',
  preselectedPackage = null,
  onClearPackage,
}: ContactSectionProps) {
  const { lang, t } = useLanguage();
  const { config, defaultConfig, submitInquiry } = useCms();

  const contactInfo = config.contactInfo;
  const fiverrUrl = config.hero.fiverrUrl;
  const defaultServiceTitle = config.services[0]?.title ?? 'Custom WordPress Website Design';
  const availabilityNote = resolveDisplayValue(
    defaultConfig.contactInfo.availabilityNote,
    t.contact.availabilityNote,
    contactInfo.availabilityNote
  );

  const [values, setValues] = useState<ContactFormValues>({
    name: '',
    email: '',
    service: preselectedService || defaultServiceTitle,
    budget: preselectedBudget || t.contact.budgetOptions[1],
    message: preselectedMessage || '',
  });
  const [selectedPackage, setSelectedPackage] = useState<SelectedPackageSnapshot | null>(
    preselectedPackage
  );
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submittedData, setSubmittedData] = useState<ContactFormValues | null>(null);
  const [submitResult, setSubmitResult] = useState<InquirySubmitResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [emailCopied, setEmailCopied] = useState(false);
  const [orderCopied, setOrderCopied] = useState(false);
  const [activeBriefId, setActiveBriefId] = useState<string>('');
  const [showServiceFields, setShowServiceFields] = useState(false);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (preselectedService || preselectedBudget || preselectedMessage || preselectedPackage) {
      setValues((prev) => ({
        ...prev,
        service: preselectedService || prev.service,
        budget: preselectedBudget || prev.budget,
        message: preselectedMessage || prev.message,
      }));
      setSelectedPackage(preselectedPackage ?? null);
      setShowServiceFields(false);
      setSubmittedData(null);
      setSubmitResult(null);
      setSubmitError(null);
      if (preselectedPackage) {
        window.setTimeout(() => {
          nameInputRef.current?.focus({ preventScroll: true });
        }, 420);
      }
    }
  }, [preselectedService, preselectedBudget, preselectedMessage, preselectedPackage]);

  const handleChange = (field: keyof ContactFormValues, nextValue: string) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (submitError) {
      setSubmitError(null);
    }
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm(values, lang);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSubmitting(true);

    try {
      const result = await submitInquiry(values, {
        language: lang,
        packageDetails: selectedPackage,
      });
      setSubmitResult(result);
      setSubmittedData(values);
    } catch {
      setSubmitError(
        lang === 'bn'
          ? 'বার্তাটি ব্যাকএন্ডে সংরক্ষণ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন অথবা সরাসরি ইমেইল বা Fiverr ব্যবহার করুন।'
          : 'Unable to send your inquiry right now. Please try again or reach out directly via email or Fiverr.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmittedData(null);
    setSubmitResult(null);
    setSubmitError(null);
    setActiveBriefId('');
    setSelectedPackage(null);
    onClearPackage?.();
    setValues({
      name: '',
      email: '',
      service: defaultServiceTitle,
      budget: t.contact.budgetOptions[1],
      message: '',
    });
    setErrors({});
  };

  const handleCopyEmail = () => {
    setEmailCopied(true);
    try {
      const textarea = document.createElement('textarea');
      textarea.value = contactInfo.email;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    } catch {
      // Ignore fallback errors in restricted environments
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(contactInfo.email).catch(() => {});
    }
    window.setTimeout(() => setEmailCopied(false), 2200);
  };

  const handleCopyOrderSummary = () => {
    if (!submittedData) return;
    const summaryLines = [
      `To: ${submitResult?.targetEmail || contactInfo.email}`,
      `Client: ${submittedData.name} (${submittedData.email})`,
      `Service: ${submittedData.service}`,
      `Budget: ${submittedData.budget}`,
      ...(selectedPackage
        ? [
            `Package: ${selectedPackage.tierLabel} — ${selectedPackage.gigTitle} ($${selectedPackage.price}, ${selectedPackage.deliveryDays}d, ${selectedPackage.revisions})`,
            `Included: ${selectedPackage.included.join(', ')}`,
          ]
        : []),
      `Details: ${submittedData.message}`,
    ].join('\n');

    setOrderCopied(true);
    try {
      const textarea = document.createElement('textarea');
      textarea.value = summaryLines;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    } catch {
      // Ignore fallback errors
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(summaryLines).catch(() => {});
    }
    window.setTimeout(() => setOrderCopied(false), 2200);
  };

  const handleApplyBriefStarter = (templateId: string) => {
    const prefill = getBriefStarterValues(templateId, lang);
    if (!prefill) return;
    setActiveBriefId(templateId);
    setSelectedPackage(null);
    onClearPackage?.();
    setSubmittedData(null);
    setSubmitResult(null);
    setSubmitError(null);
    setValues((prev) => ({
      ...prev,
      service: prefill.service,
      budget: prefill.budget,
      message: prefill.message,
    }));
    setErrors((prev) => {
      const copy = { ...prev };
      delete copy.service;
      delete copy.message;
      return copy;
    });
  };

  return (
    <section
      id="contact"
      className="bg-white py-20 lg:py-24 px-6 sm:px-10 lg:px-14 border-t border-slate-200"
    >
      <div className="mx-auto max-w-6xl space-y-12">
        <div className="max-w-2xl space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E21B70]">
            {t.contact.kicker}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold leading-tight text-slate-950 [text-wrap:balance]">
            {t.contact.heading}
          </h2>
          <p className="text-sm sm:text-base text-slate-600">{t.contact.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Live Editable Contact Details & Socials */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 space-y-5 shadow-xs edge-lighting-card edge-lighting-card-soft">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#E21B70]/10 text-[#C4145F]">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t.contact.directEmail}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2">
                    <a
                      href={`mailto:${contactInfo.email}`}
                      className="text-sm font-semibold text-slate-950 hover:text-[#E21B70] transition-colors truncate"
                    >
                      {contactInfo.email}
                    </a>
                    <button
                      type="button"
                      data-testid="copy-email-btn"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors whitespace-nowrap shrink-0"
                    >
                      {emailCopied ? (
                        <>
                          <Check className="h-3 w-3 text-[#C4145F]" aria-hidden="true" />
                          <span className="text-[#C4145F]">{t.contact.copiedEmail}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                          <span>{t.contact.copyEmail}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#E21B70]/10 text-[#C4145F]">
                  <Phone className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t.contact.phoneWhatsapp}
                  </p>
                  <a
                    href={contactInfo.phoneHref}
                    className="mt-0.5 block text-sm font-semibold text-slate-950 hover:text-[#E21B70] transition-colors tabular-nums"
                  >
                    {contactInfo.phoneDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#E21B70]/10 text-[#C4145F]">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {t.contact.locationAvailability}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-950">
                    {contactInfo.address}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">{availabilityNote}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {t.contact.platformsSocials}
                </p>
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={fiverrUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#1DBF73] px-4 py-2 text-xs font-bold text-white hover:bg-[#18A563] transition-colors"
                  >
                    <span>Fiverr</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <a
                    href={contactInfo.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#E21B70]/50 bg-white px-3.5 py-2 text-xs font-semibold text-[#C4145F] hover:bg-[#E21B70] hover:text-white transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.contact.whatsappBtn}</span>
                  </a>

                  {contactInfo.socials.map((social, idx) => {
                    const isBehance = social.label.trim().toLowerCase() === 'behance';
                    return (
                      <a
                        key={`${social.label}-${idx}`}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={
                          isBehance
                            ? 'inline-flex items-center gap-1.5 rounded-md bg-[#1769FF] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0050E0] transition-colors'
                            : 'inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors'
                        }
                      >
                        <span>{social.label}</span>
                        {isBehance && <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />}
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Validated Contact Form (persisted to Firestore inquiries) */}
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8 shadow-xs edge-lighting-card edge-lighting-card-soft">
            {submittedData ? (
              <div className="space-y-5 py-6" role="status" aria-live="polite">
                <div className="inline-flex h-24 w-24 items-center justify-center rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xs">
                  <LottiePlayer
                    animationData={successCheckLottie}
                    loop={false}
                    className="h-20 w-20"
                  />
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-2xl font-bold text-slate-950">
                    {t.contact.receivedTitle}
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {t.contact.receivedBodyPrefix}{' '}
                    <strong className="text-slate-950">{submittedData.name}</strong>.{' '}
                    {t.contact.receivedBodyMiddle}{' '}
                    <strong className="text-[#C4145F]">{submittedData.service}</strong> (
                    {submittedData.budget}) {t.contact.receivedBodyEnd}{' '}
                    <span className="text-slate-950 underline">{submittedData.email}</span>.
                  </p>
                </div>

                {selectedPackage && (
                  <div className="rounded-xl border border-[#E21B70]/25 bg-white p-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#C4145F]">
                        {selectedPackage.tierLabel} — {selectedPackage.gigTitle}
                      </span>
                      <span className="font-display text-base font-extrabold text-slate-950 tabular-nums">
                        {formatUsdPrice(selectedPackage.price)} ·{' '}
                        {formatDeliveryLabel(selectedPackage.deliveryDays, lang)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      {selectedPackage.included.join(' · ')}
                    </p>
                  </div>
                )}

                {submitResult?.emailDelivered ? (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs sm:text-sm font-medium text-emerald-800">
                    {lang === 'bn'
                      ? `প্যাকেজের সব তথ্য সফলভাবে ${submitResult.targetEmail || contactInfo.email} ঠিকানায় ইমেইল করা হয়েছে।`
                      : `Complete package details have been automatically emailed to ${submitResult.targetEmail || contactInfo.email}.`}
                  </div>
                ) : (
                  (submitResult?.gmailUrl || submitResult?.mailtoUrl) && (
                    <div className="rounded-lg border border-slate-200 bg-white p-4 space-y-3">
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {lang === 'bn'
                          ? 'আপনার প্যাকেজ অনুরোধ রাকিবের ড্যাশবোর্ডে সংরক্ষিত হয়েছে। সরাসরি ইমেইলে পাঠাতে নিচের Gmail বা ইমেইল অ্যাপ বাটনে ক্লিক করুন:'
                          : 'Your full package selection has been saved to Rakib’s inbox. Send a direct email copy right now via Gmail or your email app:'}
                      </p>
                      <div className="flex flex-wrap items-center gap-2.5">
                        {submitResult?.gmailUrl && (
                          <a
                            href={submitResult.gmailUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            data-testid="send-via-gmail-btn"
                            className="inline-flex items-center gap-2 rounded-md border border-[#E21B70] bg-[#FDF2F7] px-4 py-2 text-xs font-bold text-[#C4145F] hover:bg-[#E21B70] hover:text-white transition-colors"
                          >
                            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {lang === 'bn' ? 'Gmail-এ পাঠান' : 'Send via Gmail'}
                            </span>
                            <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          </a>
                        )}
                        {submitResult?.mailtoUrl && (
                          <a
                            href={submitResult.mailtoUrl}
                            target="_top"
                            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors"
                          >
                            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{lang === 'bn' ? 'ইমেইল অ্যাপ' : 'Email App'}</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={handleCopyOrderSummary}
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors"
                        >
                          {orderCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-[#C4145F]" aria-hidden="true" />
                              <span className="text-[#C4145F]">
                                {lang === 'bn' ? 'কপি হয়েছে' : 'Copied'}
                              </span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{lang === 'bn' ? 'তথ্য কপি করুন' : 'Copy Details'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <a
                    href={fiverrUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md bg-[#E21B70] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#C4145F] transition-colors"
                  >
                    <span>{t.contact.continueFiverr}</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors"
                  >
                    {t.contact.sendAnother}
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Selected Package Order Summary Banner */}
                {selectedPackage && (
                  <div
                    data-testid="selected-package-summary"
                    className="rounded-xl border-2 border-[#E21B70]/40 bg-white p-5 space-y-3.5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
                      <div className="space-y-1">
                        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#C4145F]">
                          <Package className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>
                            {lang === 'bn'
                              ? 'নির্বাচিত প্যাকেজ — সব তথ্য রাকিবের ইমেইলে পাঠানো হবে'
                              : 'Selected Package — Full Specs Will Be Emailed to Rakib'}
                          </span>
                        </p>
                        <h3 className="font-display text-base sm:text-lg font-bold text-slate-950">
                          {selectedPackage.tierLabel} · {selectedPackage.gigTitle}
                        </h3>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-display text-2xl font-extrabold text-[#E21B70] tabular-nums">
                          {formatUsdPrice(selectedPackage.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPackage(null);
                            onClearPackage?.();
                          }}
                          aria-label={lang === 'bn' ? 'প্যাকেজ বাতিল করুন' : 'Clear selected package'}
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-[#E21B70]" aria-hidden="true" />
                        <span>{formatDeliveryLabel(selectedPackage.deliveryDays, lang)}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <RefreshCw className="h-3.5 w-3.5 text-[#E21B70]" aria-hidden="true" />
                        <span>{selectedPackage.revisions}</span>
                      </span>
                      {selectedPackage.headline && (
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                          {selectedPackage.headline}
                        </span>
                      )}
                    </div>

                    {selectedPackage.included.length > 0 && (
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-700 pt-1">
                        {selectedPackage.included.map((item) => (
                          <li key={item} className="flex items-start gap-1.5">
                            <Check
                              className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#E21B70]"
                              aria-hidden="true"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {/* 1-Click Quick Brief Starters (only needed when no package is preselected) */}
                {!selectedPackage && (
                  <div className="space-y-2 pb-4 border-b border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#C4145F]">
                        {t.contact.quickBriefLabel}
                      </span>
                      <span className="text-xs text-slate-500">{t.contact.quickBriefHint}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {QUICK_BRIEF_TEMPLATES.map((tpl) => {
                        const active = activeBriefId === tpl.id;
                        return (
                          <button
                            key={tpl.id}
                            type="button"
                            data-testid={`quick-brief-${tpl.id}`}
                            onClick={() => handleApplyBriefStarter(tpl.id)}
                            aria-pressed={active}
                            className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                              active
                                ? 'border-[#E21B70] bg-[#E21B70] text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70]'
                            }`}
                          >
                            {t.contact.briefLabels[tpl.id] ?? tpl.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-medium text-rose-700"
                  >
                    {submitError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2"
                    >
                      {t.contact.yourName}
                    </label>
                    <input
                      ref={nameInputRef}
                      id="contact-name"
                      type="text"
                      value={values.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      placeholder={t.contact.namePlaceholder}
                      aria-invalid={Boolean(errors.name)}
                      className="w-full rounded-md border border-slate-300 bg-white px-4 py-3 text-sm text-slate-950 placeholder:text-slate-400 focus:border-[#E21B70] focus:outline-none"
                    />
                    {errors.name && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2"
                    >
                      {t.contact.emailAddress}
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={values.email}
                      onChange={(e) => handleChange('email', e.target.value)}
                      placeholder={t.contact.emailPlaceholder}
                      aria-invalid={Boolean(errors.email)}
                      className="w-full rounded-md border border-slate-300 bg-white px-4 py-3 text-sm text-slate-950 placeholder:text-slate-400 focus:border-[#E21B70] focus:outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                        {errors.email}
                      </p>
                    )}
                  </div>
                </div>

                {selectedPackage && !showServiceFields ? (
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {lang === 'bn'
                        ? `সার্ভিস ও বাজেট অটো-সিলেক্টেড: ${values.service} (${values.budget})`
                        : `Service & budget pre-filled: ${values.service} (${values.budget})`}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowServiceFields(true)}
                      className="font-semibold text-[#C4145F] hover:underline"
                    >
                      {lang === 'bn' ? 'পরিবর্তন করুন' : 'Change'}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-service"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2"
                      >
                        {t.contact.serviceNeeded}
                      </label>
                      <select
                        id="contact-service"
                        value={values.service}
                        onChange={(e) => handleChange('service', e.target.value)}
                        aria-invalid={Boolean(errors.service)}
                        className="w-full rounded-md border border-slate-300 bg-white px-4 py-3 text-sm text-slate-950 focus:border-[#E21B70] focus:outline-none"
                      >
                        {config.services.map((service) => {
                          const defaultSvc = defaultConfig.services.find((s) => s.id === service.id);
                          const label = resolveDisplayValue(
                            defaultSvc?.title,
                            t.services.items[service.id]?.title,
                            service.title
                          );
                          return (
                            <option key={service.id} value={service.title}>
                              {label}
                            </option>
                          );
                        })}
                        {!config.services.some((s) => s.title === values.service) && values.service && (
                          <option value={values.service}>{values.service}</option>
                        )}
                      </select>
                      {errors.service && (
                        <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                          {errors.service}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-budget"
                        className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2"
                      >
                        {t.contact.estimatedBudget}
                      </label>
                      <select
                        id="contact-budget"
                        value={values.budget}
                        onChange={(e) => handleChange('budget', e.target.value)}
                        className="w-full rounded-md border border-slate-300 bg-white px-4 py-3 text-sm text-slate-950 focus:border-[#E21B70] focus:outline-none"
                      >
                        {t.contact.budgetOptions.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                        {!t.contact.budgetOptions.includes(values.budget) && values.budget && (
                          <option value={values.budget}>{values.budget}</option>
                        )}
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-2"
                  >
                    {t.contact.projectDetails}
                  </label>
                  <textarea
                    id="contact-message"
                    rows={selectedPackage ? 3 : 4}
                    value={values.message}
                    onChange={(e) => handleChange('message', e.target.value)}
                    placeholder={t.contact.messagePlaceholder}
                    aria-invalid={Boolean(errors.message)}
                    className="w-full rounded-md border border-slate-300 bg-white px-4 py-3 text-sm text-slate-950 placeholder:text-slate-400 focus:border-[#E21B70] focus:outline-none"
                  />
                  {errors.message && (
                    <p className="mt-1.5 text-xs font-medium text-rose-600" role="alert">
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    aria-busy={submitting}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-[#E21B70] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#C4145F] disabled:opacity-65 transition-colors whitespace-nowrap"
                  >
                    <span>
                      {submitting
                        ? lang === 'bn'
                          ? 'পাঠানো হচ্ছে...'
                          : 'Sending...'
                        : selectedPackage
                        ? lang === 'bn'
                          ? `এক ক্লিকে অর্ডার পাঠান (${formatUsdPrice(selectedPackage.price)})`
                          : `Send ${selectedPackage.tierLabel} Order (${formatUsdPrice(selectedPackage.price)})`
                        : t.contact.sendMessageBtn}
                    </span>
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>

                  {selectedPackage && (
                    <a
                      href={(() => {
                        const content = buildOwnerEmailContent({
                          name: values.name.trim() || 'Interested Client',
                          email: values.email.trim() || 'client@email.com',
                          service: values.service,
                          budget: values.budget,
                          message: values.message,
                          language: lang,
                          packageDetails: selectedPackage,
                        });
                        return buildGmailComposeUrl(
                          contactInfo.email,
                          content.subject,
                          content.text
                        );
                      })()}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="one-click-gmail-pre-submit"
                      className="inline-flex items-center justify-center gap-2 rounded-md border border-[#E21B70] bg-white px-5 py-3.5 text-sm font-bold text-[#C4145F] hover:bg-[#FDF2F7] transition-colors whitespace-nowrap"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {lang === 'bn'
                          ? '১-ক্লিকে Gmail দিয়ে পাঠান'
                          : '1-Click Send via Gmail'}
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
