import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Mail,
  Package,
  RefreshCw,
  Send,
  X,
} from 'lucide-react';
import { InquirySubmitResult, useCms } from '../context/CmsContext';
import { useLanguage } from '../context/LanguageContext';
import { PRIMARY_ORDER_EMAIL, buildGmailComposeUrl, buildOwnerEmailContent } from '../utils/emailPayload';
import {
  ContactFormErrors,
  ContactFormValues,
  SelectedPackageSnapshot,
  formatDeliveryLabel,
  formatUsdPrice,
  validateContactForm,
} from '../utils/portfolioLogic';

export interface PackageOrderDraft {
  service: string;
  budget: string;
  message: string;
  packageDetails: SelectedPackageSnapshot;
}

interface PackageOrderModalProps {
  orderDraft: PackageOrderDraft | null;
  onClose: () => void;
}

export default function PackageOrderModal({ orderDraft, onClose }: PackageOrderModalProps) {
  const { lang, t } = useLanguage();
  const { config, submitInquiry } = useCms();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitResult, setSubmitResult] = useState<InquirySubmitResult | null>(null);
  const [submittedValues, setSubmittedValues] = useState<{
    values: ContactFormValues;
    phone: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!orderDraft) return;
    setMessage(orderDraft.message);
    setErrors({});
    setSubmitError(null);
    setSubmitResult(null);
    setSubmittedValues(null);
    setCopied(false);

    const timer = window.setTimeout(() => {
      nameInputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [orderDraft]);

  useEffect(() => {
    if (!orderDraft) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [orderDraft, onClose]);

  if (!orderDraft) return null;

  const pkg = orderDraft.packageDetails;
  const targetEmail = submitResult?.targetEmail || PRIMARY_ORDER_EMAIL;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const values: ContactFormValues = {
      name,
      email,
      service: orderDraft.service,
      budget: orderDraft.budget,
      message,
    };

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
        phone: phone.trim() || undefined,
        packageDetails: pkg,
      });
      setSubmitResult(result);
      setSubmittedValues({ values, phone: phone.trim() });
    } catch {
      setSubmitError(
        lang === 'bn'
          ? 'অর্ডারটি পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন অথবা সরাসরি Gmail বাটনে ক্লিক করুন।'
          : 'Unable to submit your package order right now. Please try again or send directly via Gmail below.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopySummary = () => {
    if (!submittedValues) return;
    const content = buildOwnerEmailContent({
      ...submittedValues.values,
      phone: submittedValues.phone || undefined,
      language: lang,
      packageDetails: pkg,
    });
    setCopied(true);
    try {
      const textarea = document.createElement('textarea');
      textarea.value = `To: ${targetEmail}\nSubject: ${content.subject}\n\n${content.text}`;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    } catch {
      // Ignore fallback copy failure
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(`To: ${targetEmail}\nSubject: ${content.subject}\n\n${content.text}`)
        .catch(() => {});
    }
    window.setTimeout(() => setCopied(false), 2200);
  };

  const preSubmitEmail = buildOwnerEmailContent({
    name: name.trim() || 'Interested Client',
    email: email.trim() || 'client@email.com',
    phone: phone.trim() || undefined,
    service: orderDraft.service,
    budget: orderDraft.budget,
    message: message.trim() || orderDraft.message,
    language: lang,
    packageDetails: pkg,
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="package-order-modal-title"
      data-testid="package-order-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="bg-slate-950 text-white px-6 py-5 flex items-start justify-between gap-4 border-b-2 border-[#E21B70]">
          <div className="space-y-1 min-w-0">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#FF7AB3]">
              <Package className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {lang === 'bn'
                  ? `ডাইরেক্ট প্যাকেজ অর্ডার · ${PRIMARY_ORDER_EMAIL}`
                  : `Direct Package Order · ${PRIMARY_ORDER_EMAIL}`}
              </span>
            </p>
            <h2
              id="package-order-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-white leading-snug"
            >
              {pkg.tierLabel} Package — {pkg.gigTitle}
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span
              data-testid="package-order-modal-price"
              className="font-display text-2xl font-extrabold text-[#FF7AB3] tabular-nums"
            >
              {formatUsdPrice(pkg.price)}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'bn' ? 'অর্ডার মডাল বন্ধ করুন' : 'Close order modal'}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 text-slate-300 hover:border-[#E21B70] hover:text-white transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 max-h-[82vh] overflow-y-auto space-y-5">
          {/* Package Specs Summary Bar */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-700 tabular-nums">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#E21B70]" aria-hidden="true" />
                <span>{formatDeliveryLabel(pkg.deliveryDays, lang)}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <RefreshCw className="h-3.5 w-3.5 text-[#E21B70]" aria-hidden="true" />
                <span>{pkg.revisions}</span>
              </span>
              {pkg.headline && (
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#C4145F]">
                  {pkg.headline}
                </span>
              )}
            </div>

            {pkg.included.length > 0 && (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-slate-700 pt-1 border-t border-slate-200/80">
                {pkg.included.map((item) => (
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

          {submittedValues ? (
            <div className="space-y-5 py-2" role="status" aria-live="polite" data-testid="package-order-confirmation">
              <div className="flex items-start gap-3.5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </span>
                <div className="space-y-1">
                  <h3 className="font-display text-xl font-bold text-slate-950">
                    {lang === 'bn'
                      ? 'আপনার প্যাকেজ অর্ডার গ্রহণ করা হয়েছে!'
                      : 'Package Order Confirmed!'}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {lang === 'bn'
                      ? `ধন্যবাদ ${submittedValues.values.name}। আপনার ${pkg.tierLabel} (${formatUsdPrice(pkg.price)}) অর্ডার রাকিবের কাছে সংরক্ষণ করা হয়েছে।`
                      : `Thank you, ${submittedValues.values.name}. Your ${pkg.tierLabel} (${formatUsdPrice(pkg.price)}) package order has been logged for Rakib.`}
                  </p>
                </div>
              </div>

              {submitResult?.emailDelivered ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs sm:text-sm font-medium text-emerald-900">
                  {lang === 'bn'
                    ? `অর্ডারের সম্পূর্ণ বিবরণ স্বয়ংক্রিয়ভাবে সরাসরি ${targetEmail} ইমেইলে পাঠানো হয়েছে।`
                    : `Full package order specifications were automatically emailed directly to ${targetEmail}.`}
                </div>
              ) : (
                <div className="rounded-xl border border-[#E21B70]/25 bg-[#FDF2F7]/60 p-4 space-y-3">
                  <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                    {lang === 'bn' ? (
                      <>
                        অর্ডারটি রাকিবের অ্যাডমিন ড্যাশবোর্ডে সংরক্ষিত হয়েছে। সরাসরি{' '}
                        <strong className="text-slate-950">{targetEmail}</strong> ইমেইলে কপি
                        পাঠাতে নিচের Gmail বাটনে ক্লিক করুন:
                      </>
                    ) : (
                      <>
                        Your order is saved in Rakib&apos;s inbox. Click below to send the direct
                        email copy straight to{' '}
                        <strong className="text-slate-950">{targetEmail}</strong> via Gmail:
                      </>
                    )}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <a
                      href={
                        submitResult?.gmailUrl ||
                        buildGmailComposeUrl(targetEmail, preSubmitEmail.subject, preSubmitEmail.text)
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="order-confirm-gmail-btn"
                      className="inline-flex items-center gap-2 rounded-lg bg-[#E21B70] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#C4145F] transition-colors"
                    >
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {lang === 'bn'
                          ? `${targetEmail}-এ Gmail পাঠান`
                          : `Send via Gmail to ${targetEmail}`}
                      </span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>

                    {submitResult?.mailtoUrl && (
                      <a
                        href={submitResult.mailtoUrl}
                        target="_top"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lang === 'bn' ? 'ইমেইল অ্যাপ' : 'Email App'}</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={handleCopySummary}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#C4145F]" aria-hidden="true" />
                          <span className="text-[#C4145F]">
                            {lang === 'bn' ? 'কপি হয়েছে' : 'Copied'}
                          </span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{lang === 'bn' ? 'তথ্য কপি করুন' : 'Copy Order'}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                <a
                  href={pkg.fiverrUrl || config.hero.fiverrUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#C4145F]"
                >
                  <span>{t.contact.continueFiverr}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg bg-slate-950 px-5 py-2.5 text-xs font-bold text-white hover:bg-[#E21B70] transition-colors"
                >
                  {lang === 'bn' ? 'সম্পন্ন' : 'Done'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {submitError && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
                >
                  {submitError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="order-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                  >
                    {t.contact.yourName}
                  </label>
                  <input
                    ref={nameInputRef}
                    id="order-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                    }}
                    placeholder={t.contact.namePlaceholder}
                    aria-invalid={Boolean(errors.name)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-[#E21B70] focus:outline-none"
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="order-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                  >
                    {t.contact.emailAddress}
                  </label>
                  <input
                    id="order-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                    }}
                    placeholder={t.contact.emailPlaceholder}
                    aria-invalid={Boolean(errors.email)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-[#E21B70] focus:outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="order-phone"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  {lang === 'bn'
                    ? 'হোয়াটসঅ্যাপ / ফোন নম্বর (ঐচ্ছিক)'
                    : 'WhatsApp / Phone Number (Optional)'}
                </label>
                <input
                  id="order-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1XXX-XXXXXX or +1 ..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-[#E21B70] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="order-message"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5"
                >
                  {t.contact.projectDetails}
                </label>
                <textarea
                  id="order-message"
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) setErrors((p) => ({ ...p, message: undefined }));
                  }}
                  aria-invalid={Boolean(errors.message)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-950 placeholder:text-slate-400 focus:border-[#E21B70] focus:outline-none"
                />
                {errors.message && (
                  <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  aria-busy={submitting}
                  data-testid="confirm-package-order-btn"
                  className="flex-1 min-w-[210px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#E21B70] px-5 py-3 text-sm font-bold text-white hover:bg-[#C4145F] disabled:opacity-65 transition-colors whitespace-nowrap"
                >
                  <span>
                    {submitting
                      ? lang === 'bn'
                        ? 'অর্ডার পাঠানো হচ্ছে...'
                        : 'Sending Order...'
                      : lang === 'bn'
                        ? `অর্ডার নিশ্চিত করুন (${formatUsdPrice(pkg.price)})`
                        : `Confirm & Order (${formatUsdPrice(pkg.price)})`}
                  </span>
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>

                <a
                  href={buildGmailComposeUrl(
                    PRIMARY_ORDER_EMAIL,
                    preSubmitEmail.subject,
                    preSubmitEmail.text
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#E21B70]/60 bg-white px-4 py-3 text-xs font-bold text-[#C4145F] hover:bg-[#FDF2F7] transition-colors whitespace-nowrap"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'bn' ? 'সরাসরি Gmail' : 'Direct Gmail'}</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
