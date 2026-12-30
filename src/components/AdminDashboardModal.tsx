import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ExternalLink,
  Globe,
  ImagePlus,
  Inbox,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useCms } from '../context/CmsContext';
import {
  CodingTechCategory,
  GigTierKey,
  PortfolioCategory,
} from '../data/portfolioData';
import {
  InquiryStatus,
  OWNER_ADMIN_EMAIL,
  PortfolioCmsConfig,
  createSafeId,
  moveArrayItemById,
  normalizePortfolioImageUrl,
  removeArrayItemById,
  upsertArrayItem,
} from '../utils/cmsLogic';
import { uploadPortfolioImageFile } from '../utils/portfolioImageClient';
import PromoVideoPanel from './PromoVideoPanel';
import BulkEmailPanel from './BulkEmailPanel';

type AdminTab =
  | 'hero'
  | 'about'
  | 'skills'
  | 'services'
  | 'projects'
  | 'gigs'
  | 'reviews'
  | 'contact'
  | 'seo'
  | 'promo'
  | 'inquiries'
  | 'bulk-email';

const ADMIN_TABS: { id: AdminTab; label: string }[] = [
  { id: 'hero', label: 'Hero & CTA' },
  { id: 'about', label: 'About & CV' },
  { id: 'skills', label: 'Coding & Skills' },
  { id: 'services', label: 'Services' },
  { id: 'projects', label: 'Portfolio Projects' },
  { id: 'gigs', label: 'Packages & Gigs' },
  { id: 'reviews', label: 'Reviews & KPIs' },
  { id: 'contact', label: 'Contact & Socials' },
  { id: 'seo', label: 'SEO & Meta' },
  { id: 'promo', label: 'Promo Videos' },
  { id: 'inquiries', label: 'Inquiries Inbox' },
  { id: 'bulk-email', label: 'Bulk Email' },
];

const PROJECT_CATEGORIES: Exclude<PortfolioCategory, 'All'>[] = [
  'Business',
  'WooCommerce',
  'Restaurant',
  'Real Estate',
  'Landing Page',
];

const PROJECT_IMAGE_PRESETS: { label: string; value: string }[] = [
  { label: 'ClientVault Showcase', value: '/assets/aistudio/image_26205fa8.png' },
  { label: 'BazarBD Studio Mockup', value: '/src/assets/images/portfolio_bazarbd_app_1797410999866.jpg' },
  { label: 'Foodron BD Studio Mockup', value: '/src/assets/images/portfolio_foodron_bd_1797410779819.jpg' },
  { label: 'Corporate Business Mockup', value: '/src/assets/images/portfolio_business_site_1797145180101.jpg' },
  { label: 'WooCommerce Store Mockup', value: '/src/assets/images/portfolio_ecommerce_site_1797145181928.jpg' },
  { label: 'Restaurant Booking Mockup', value: '/src/assets/images/portfolio_restaurant_site_1797145181982.jpg' },
  { label: 'Real Estate Directory Mockup', value: '/src/assets/images/portfolio_realestate_site_1797145182895.jpg' },
  { label: 'HD Gig: WordPress Responsive', value: '/src/assets/images/gig_wordpress_hd_1797686145002.jpg' },
  { label: 'HD Gig: Landing Page Design', value: '/src/assets/images/gig_landing_hd_1797686147256.jpg' },
  { label: 'HD Gig: WooCommerce Store', value: '/src/assets/images/gig_woocommerce_hd_1797686147609.jpg' },
  { label: 'HD Gig: Restaurant Website', value: '/src/assets/images/gig_restaurant_hd_1797686146136.jpg' },
];

const TECH_CATEGORIES: CodingTechCategory[] = ['Frontend', 'Backend & DB', 'CMS & Tooling'];

export default function AdminDashboardModal() {
  const {
    backendMode,
    config,
    defaultConfig,
    authReady,
    user,
    isAdmin,
    adminOpen,
    setAdminOpen,
    saving,
    lastSavedAt,
    authError,
    authNotice,
    otpSent,
    signingIn,
    signInAsAdmin,
    signInWithPassword,
    sendSupabaseEmailOtp,
    verifySupabaseEmailOtp,
    signOutAdmin,
    saveCmsConfig,
    resetCmsDefaults,
    getAdminIdToken,
    inquiries,
    loadingInquiries,
    loadInquiries,
    updateInquiryStatus,
    deleteInquiry,
  } = useCms();

  const [supabaseLoginMethod, setSupabaseLoginMethod] = useState<'otp' | 'password'>('otp');
  const [adminEmail, setAdminEmail] = useState(OWNER_ADMIN_EMAIL);
  const [adminOtpCode, setAdminOtpCode] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [activeTab, setActiveTab] = useState<AdminTab>('hero');
  const [draft, setDraft] = useState<PortfolioCmsConfig>(config);
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );
  const [confirmReset, setConfirmReset] = useState(false);

  // Quick-add state for new coding technology
  const [newTechName, setNewTechName] = useState('');
  const [newTechCategory, setNewTechCategory] = useState<CodingTechCategory>('Frontend');
  const [newTechLevel, setNewTechLevel] = useState(90);
  const [emailStatus, setEmailStatus] = useState<{
    configured: boolean;
    provider: string;
    recipients: string[];
    keyWarning?: string | null;
    lastError?: string | null;
  } | null>(null);
  const [testingEmail, setTestingEmail] = useState(false);
  const [testEmailNotice, setTestEmailNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [uploadingProjectId, setUploadingProjectId] = useState<string | null>(null);
  const [imageNoticeByProject, setImageNoticeByProject] = useState<
    Record<string, { type: 'success' | 'error'; text: string }>
  >({});
  const [brokenPreviewIds, setBrokenPreviewIds] = useState<Record<string, boolean>>({});
  const [bulkImportFilter, setBulkImportFilter] = useState<'all' | 'new' | null>(null);

  useEffect(() => {
    if (adminOpen) {
      setDraft(config);
      setExpandedProjectId(null);
      setFeedback(null);
      setConfirmReset(false);
    }
  }, [adminOpen, config]);

  useEffect(() => {
    if (adminOpen && isAdmin && activeTab === 'inquiries') {
      void loadInquiries();
      fetch('/api/inquiries/email-status')
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) setEmailStatus(data);
        })
        .catch(() => {});
    }
  }, [adminOpen, isAdmin, activeTab, loadInquiries]);

  useEffect(() => {
    if (!adminOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAdminOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [adminOpen, setAdminOpen]);

  if (!adminOpen) return null;

  const handleSave = async () => {
    setFeedback(null);
    try {
      await saveCmsConfig(draft);
      setFeedback({
        type: 'success',
        text: `All portfolio changes saved live to ${
          backendMode === 'supabase' ? 'Supabase' : 'Firestore'
        }.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save changes.',
      });
    }
  };

  const handleReset = async () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    setFeedback(null);
    setConfirmReset(false);
    try {
      await resetCmsDefaults();
      setFeedback({ type: 'success', text: 'Portfolio reset to default content.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to reset defaults.',
      });
    }
  };

  const handleAddCodingTech = () => {
    const trimmed = newTechName.trim();
    if (!trimmed) return;
    const nextItem = {
      id: createSafeId('tech'),
      name: trimmed,
      category: newTechCategory,
      level: Math.max(1, Math.min(100, newTechLevel)),
    };
    setDraft((prev) => ({
      ...prev,
      codingTechnologies: upsertArrayItem(prev.codingTechnologies, nextItem),
    }));
    setNewTechName('');
    setNewTechLevel(90);
  };

  const handleAddService = () => {
    const nextService = {
      id: createSafeId('svc'),
      title: 'New Web Development Service',
      description: 'Describe deliverables, turnaround speed, and business value.',
      deliverableHint: 'Custom responsive build',
      relatedGigId: 'gig-responsive-wp',
    };
    setDraft((prev) => ({
      ...prev,
      services: upsertArrayItem(prev.services, nextService),
    }));
  };

  const handleAddProject = () => {
    const nextProj = {
      id: createSafeId('proj'),
      title: 'New Client Website Project',
      category: 'Business' as Exclude<PortfolioCategory, 'All'>,
      client: 'International Client',
      year: '2026',
      loadSpeed: '98 PageSpeed · 1.0s LCP',
      imageUrl: '/src/assets/images/portfolio_business_site_1797145180101.jpg',
      summary: 'Custom website built with responsive architecture and performance optimization.',
      stack: ['WordPress', 'Elementor Pro', 'Tailwind CSS'],
      outcomes: [
        '98 mobile PageSpeed score & sub-second LCP load time',
        'Responsive desktop, tablet, and mobile experience',
      ],
      beforeAfter: {
        metricLabel: 'Load Speed & Conversion',
        beforeValue: '4.5s Load',
        afterValue: '1.0s · +120% Leads',
      },
      liveUrl: draft.hero.fiverrUrl,
    };
    setDraft((prev) => ({
      ...prev,
      projects: [nextProj, ...prev.projects].slice(0, 30),
    }));
    setExpandedProjectId(nextProj.id);
  };

  const handleUploadProjectImage = async (projectId: string, file: File | undefined) => {
    if (!file) return;
    setUploadingProjectId(projectId);
    setImageNoticeByProject((prev) => {
      const next = { ...prev };
      delete next[projectId];
      return next;
    });
    try {
      const idToken = await getAdminIdToken();
      const uploadedUrl = await uploadPortfolioImageFile(file, idToken);
      setDraft((prev) => ({
        ...prev,
        projects: prev.projects.map((item) =>
          item.id === projectId ? { ...item, imageUrl: uploadedUrl } : item
        ),
      }));
      setBrokenPreviewIds((prev) => ({ ...prev, [projectId]: false }));
      setImageNoticeByProject((prev) => ({
        ...prev,
        [projectId]: {
          type: 'success',
          text: 'Image uploaded! Click Save Changes to publish it live.',
        },
      }));
    } catch (err) {
      setImageNoticeByProject((prev) => ({
        ...prev,
        [projectId]: {
          type: 'error',
          text: err instanceof Error ? err.message : 'Unable to upload image.',
        },
      }));
    } finally {
      setUploadingProjectId(null);
    }
  };

  const handleSyncFeaturedProjects = () => {
    setDraft((prev) => {
      const existingIds = new Set(prev.projects.map((p) => p.id));
      const missingDefaults = defaultConfig.projects.filter((p) => !existingIds.has(p.id));
      if (missingDefaults.length === 0) return prev;
      return {
        ...prev,
        projects: [...missingDefaults, ...prev.projects].slice(0, 30),
      };
    });
    setFeedback({
      type: 'success',
      text: 'Synced missing featured projects into your draft. Click Save Changes to publish.',
    });
  };

  const handleAddReview = () => {
    const nextRev = {
      id: createSafeId('rev'),
      clientName: 'New Client Name',
      role: 'Founder',
      country: 'United States',
      rating: 5,
      projectType: 'WordPress & Coding Build',
      quote: 'Clean architecture, fast communication, and responsive design on every device.',
    };
    setDraft((prev) => ({
      ...prev,
      reviews: upsertArrayItem(prev.reviews, nextRev),
    }));
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-studio-title"
      data-testid="admin-backend-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 sm:p-6 backdrop-blur-xs"
      onClick={() => setAdminOpen(false)}
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] rounded-xl border border-slate-200 bg-white shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Admin Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#E21B70] text-white">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="admin-studio-title"
                className="font-display text-base sm:text-lg font-bold text-slate-950"
              >
                RHportfolio Backend CMS Studio
              </h2>
              <p className="text-xs text-slate-600">
                {isAdmin && user
                  ? `Signed in as ${user.email} (${
                      backendMode === 'supabase' ? 'Supabase' : 'Firebase'
                    })${lastSavedAt ? ` · Saved at ${lastSavedAt}` : ''}`
                  : `Owner Access (${OWNER_ADMIN_EMAIL}) · ${
                      backendMode === 'supabase' ? 'Supabase' : 'Firebase'
                    }`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors disabled:opacity-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{confirmReset ? 'Confirm Reset?' : 'Reset Defaults'}</span>
                </button>

                <button
                  type="button"
                  data-testid="admin-save-btn"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#E21B70] px-4 py-2 text-xs font-bold text-white hover:bg-[#C4145F] transition-colors disabled:opacity-50"
                >
                  <Save className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void signOutAdmin()}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setAdminOpen(false)}
              aria-label="Close Backend CMS Studio"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Auth Gate or Full Editor */}
        {!authReady ? (
          <div className="p-12 text-center text-sm text-slate-600">
            Checking authentication status...
          </div>
        ) : !user ? (
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center max-w-lg mx-auto space-y-5">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#E21B70]/10 text-[#C4145F]">
              <Lock className="h-7 w-7" aria-hidden="true" />
            </span>
            <div className="space-y-2">
              <h3 className="font-display text-2xl font-bold text-slate-950">
                Sign In to Edit Portfolio
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {backendMode === 'supabase'
                  ? 'Sign in with your Supabase owner credentials ('
                  : 'Sign in with your Google owner account ('}
                <span className="font-mono text-xs font-semibold text-slate-900">
                  {OWNER_ADMIN_EMAIL}
                </span>
                ) to edit hero copy, coding &amp; WordPress skills, services, projects, Fiverr gig
                pricing, testimonials, contact links, read client inquiries, and send bulk client
                emails.
              </p>
            </div>

            {authError && (
              <p className="w-full rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {authError}
              </p>
            )}

            {authNotice && (
              <p className="w-full rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                {authNotice}
              </p>
            )}

            {backendMode === 'supabase' ? (
              <div className="w-full space-y-4 text-left">
                <div
                  role="tablist"
                  aria-label="Supabase admin sign-in method"
                  className="grid grid-cols-2 gap-1.5 rounded-lg border border-slate-200 bg-slate-100 p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={supabaseLoginMethod === 'otp'}
                    onClick={() => setSupabaseLoginMethod('otp')}
                    className={`rounded-md px-3 py-2 text-xs font-bold transition-colors ${
                      supabaseLoginMethod === 'otp'
                        ? 'bg-white text-[#C4145F] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Email Code / Link
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={supabaseLoginMethod === 'password'}
                    onClick={() => setSupabaseLoginMethod('password')}
                    className={`rounded-md px-3 py-2 text-xs font-bold transition-colors ${
                      supabaseLoginMethod === 'password'
                        ? 'bg-white text-[#C4145F] shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Email &amp; Password
                  </button>
                </div>

                {supabaseLoginMethod === 'otp' ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (otpSent && adminOtpCode.trim().length > 0) {
                        void verifySupabaseEmailOtp(adminEmail, adminOtpCode);
                      } else {
                        void sendSupabaseEmailOtp(adminEmail);
                      }
                    }}
                    className="space-y-3.5"
                  >
                    <div>
                      <label
                        htmlFor="admin-otp-email"
                        className="block text-xs font-bold text-slate-700 mb-1"
                      >
                        Authorized Owner Email
                      </label>
                      <input
                        id="admin-otp-email"
                        type="email"
                        required
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder={OWNER_ADMIN_EMAIL}
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#E21B70] focus:outline-hidden"
                      />
                    </div>

                    {otpSent && (
                      <div>
                        <label
                          htmlFor="admin-otp-code"
                          className="block text-xs font-bold text-slate-700 mb-1"
                        >
                          6-Digit Email Code (or click Magic Link in Gmail)
                        </label>
                        <input
                          id="admin-otp-code"
                          type="text"
                          inputMode="numeric"
                          value={adminOtpCode}
                          onChange={(e) => setAdminOtpCode(e.target.value)}
                          placeholder="e.g. 123456"
                          className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm font-mono tracking-widest text-slate-900 focus:border-[#E21B70] focus:outline-hidden"
                        />
                      </div>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="submit"
                        data-testid="admin-supabase-otp-btn"
                        disabled={signingIn}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-md bg-[#E21B70] px-5 py-3 text-sm font-bold text-white hover:bg-[#C4145F] disabled:opacity-60 transition-colors shadow-sm whitespace-nowrap"
                      >
                        <LogIn className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {signingIn
                            ? 'Sending...'
                            : otpSent && adminOtpCode.trim().length > 0
                              ? 'Verify Code & Sign In'
                              : otpSent
                                ? 'Resend Email Link / Code'
                                : 'Send Email Login Link / Code'}
                        </span>
                      </button>
                    </div>
                  </form>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      void signInWithPassword(adminEmail, adminPassword);
                    }}
                    className="space-y-3.5"
                  >
                    <div>
                      <label
                        htmlFor="admin-login-email"
                        className="block text-xs font-bold text-slate-700 mb-1"
                      >
                        Owner Email
                      </label>
                      <input
                        id="admin-login-email"
                        type="email"
                        required
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        placeholder={OWNER_ADMIN_EMAIL}
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#E21B70] focus:outline-hidden"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="admin-login-password"
                        className="block text-xs font-bold text-slate-700 mb-1"
                      >
                        Password
                      </label>
                      <input
                        id="admin-login-password"
                        type="password"
                        required
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        placeholder="Enter your Supabase admin password"
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#E21B70] focus:outline-hidden"
                      />
                    </div>
                    <button
                      type="submit"
                      data-testid="admin-supabase-signin-btn"
                      disabled={signingIn}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-[#E21B70] px-6 py-3 text-sm font-bold text-white hover:bg-[#C4145F] disabled:opacity-60 transition-colors shadow-sm whitespace-nowrap"
                    >
                      <LogIn className="h-4 w-4" aria-hidden="true" />
                      <span>{signingIn ? 'Signing in...' : 'Sign In with Email & Password'}</span>
                    </button>
                  </form>
                )}

                <div className="pt-1 text-center">
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={() => void signInAsAdmin()}
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] disabled:opacity-60 transition-colors whitespace-nowrap"
                  >
                    <span>Or continue with Google (OAuth)</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="w-full space-y-4 flex flex-col items-center">
                <button
                  type="button"
                  data-testid="admin-google-signin-btn"
                  disabled={signingIn}
                  onClick={() => void signInAsAdmin()}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-[#E21B70] px-6 py-3 text-sm font-bold text-white hover:bg-[#C4145F] disabled:opacity-60 transition-colors shadow-sm whitespace-nowrap shrink-0"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>{signingIn ? 'Opening Google...' : 'Sign in with Google'}</span>
                </button>
                <p className="w-full rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600 leading-relaxed">
                  Using Firebase Auth right now. To switch to{' '}
                  <strong className="text-slate-900">Supabase Email Authorization Sign-In</strong> on
                  Vercel, set <code className="font-mono font-semibold">VITE_SUPABASE_URL</code>{' '}
                  and <code className="font-mono font-semibold">VITE_SUPABASE_ANON_KEY</code> in
                  Vercel Environment Variables and redeploy.
                </p>
              </div>
            )}
          </div>
        ) : !isAdmin ? (
          <div className="p-8 sm:p-12 flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-5">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <AlertCircle className="h-7 w-7" aria-hidden="true" />
            </span>
            <div className="space-y-2">
              <h3 className="font-display text-xl font-bold text-slate-950">
                Owner Access Required
              </h3>
              <p className="text-sm text-slate-600">
                You are signed in as <strong>{user.email}</strong>, which does not have administrator
                editing permission. Please sign in with <strong>{OWNER_ADMIN_EMAIL}</strong>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:border-[#E21B70] hover:text-[#E21B70]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Switch Account</span>
            </button>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Section Navigation Tabs */}
            <div
              role="tablist"
              aria-label="Backend CMS sections"
              className="flex flex-wrap gap-1.5 border-b border-slate-200 bg-white px-5 py-3"
            >
              {ADMIN_TABS.map((tab) => {
                const active = activeTab === tab.id;
                const newCount =
                  tab.id === 'inquiries'
                    ? inquiries.filter((i) => i.status === 'new').length
                    : 0;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#E21B70] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <span>{tab.label}</span>
                    {newCount > 0 && (
                      <span className="rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">
                        {newCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {feedback && (
              <div
                className={`mx-5 mt-4 flex items-center gap-2 rounded-md border px-4 py-2.5 text-xs font-semibold ${
                  feedback.type === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-rose-200 bg-rose-50 text-rose-700'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Scrollable Editor Body */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 bg-white">
              {/* TAB 1: HERO */}
              {activeTab === 'hero' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Top Kicker
                    </label>
                    <input
                      type="text"
                      value={draft.hero.kicker}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, hero: { ...p.hero, kicker: e.target.value } }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Greeting Prefix
                    </label>
                    <input
                      type="text"
                      value={draft.hero.greetingPrefix}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, greetingPrefix: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Highlighted Name
                    </label>
                    <input
                      type="text"
                      value={draft.hero.greetingName}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, greetingName: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Headline Word (e.g. CREATIVE)
                    </label>
                    <input
                      type="text"
                      value={draft.hero.creativeWord}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, creativeWord: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Typewriter Roles (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={draft.hero.roles.join(', ')}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          hero: {
                            ...p.hero,
                            roles: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Hero Bio Description
                    </label>
                    <textarea
                      rows={4}
                      value={draft.hero.bio}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, hero: { ...p.hero, bio: e.target.value } }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Portrait Image URL
                    </label>
                    <input
                      type="text"
                      value={draft.hero.portraitUrl}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, portraitUrl: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="admin-hero-fiverr-url"
                      className="block text-xs font-bold text-slate-700 mb-1.5"
                    >
                      Fiverr Profile / Gig URL
                    </label>
                    <input
                      id="admin-hero-fiverr-url"
                      type="text"
                      value={draft.hero.fiverrUrl}
                      placeholder="https://www.fiverr.com/your-username"
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, fiverrUrl: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                    <p className="mt-1 text-[11px] text-slate-500">
                      Updates all Hire on Fiverr buttons across Sidebar, Hero, Pricing, and Footer.
                    </p>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Primary CTA Label
                    </label>
                    <input
                      type="text"
                      value={draft.hero.hireCta}
                      onChange={(e) =>
                        setDraft((p) => ({ ...p, hero: { ...p.hero, hireCta: e.target.value } }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Secondary CTA Label
                    </label>
                    <input
                      type="text"
                      value={draft.hero.portfolioCta}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          hero: { ...p.hero, portfolioCta: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: ABOUT & CV */}
              {activeTab === 'about' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={draft.about.heading}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          about: { ...p.about, heading: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Ambition Title
                    </label>
                    <input
                      type="text"
                      value={draft.about.ambitionTitle}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          about: { ...p.about, ambitionTitle: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      About Paragraph 1
                    </label>
                    <textarea
                      rows={3}
                      value={draft.about.paragraph1}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          about: { ...p.about, paragraph1: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      About Paragraph 2
                    </label>
                    <textarea
                      rows={3}
                      value={draft.about.paragraph2}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          about: { ...p.about, paragraph2: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Experience Badge
                    </label>
                    <input
                      type="text"
                      value={draft.about.yearsBadge}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          about: { ...p.about, yearsBadge: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Websites Count Badge
                    </label>
                    <input
                      type="text"
                      value={draft.about.websitesBadge}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          about: { ...p.about, websitesBadge: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Rating Badge
                    </label>
                    <input
                      type="text"
                      value={draft.about.ratingBadge}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          about: { ...p.about, ratingBadge: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      CV PDF Link / Path
                    </label>
                    <input
                      type="text"
                      value={draft.about.cvUrl}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          about: { ...p.about, cvUrl: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                </div>
              )}

              {/* TAB 3: CODING & SKILLS */}
              {activeTab === 'skills' && (
                <div className="space-y-8">
                  {/* Coding Tech Stack Manager */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-display text-base font-bold text-slate-950">
                          Coding Website Technologies ({draft.codingTechnologies.length}/32)
                        </h3>
                        <p className="text-xs text-slate-600">
                          Add, update proficiency %, or remove frontend, backend &amp; CMS stacks.
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end bg-white p-3.5 rounded-md border border-slate-200">
                      <div className="sm:col-span-5">
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Technology Name
                        </label>
                        <input
                          type="text"
                          value={newTechName}
                          onChange={(e) => setNewTechName(e.target.value)}
                          placeholder="e.g. GraphQL, Docker, Vue.js"
                          className="w-full rounded border border-slate-300 px-3 py-2 text-xs"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Category
                        </label>
                        <select
                          value={newTechCategory}
                          onChange={(e) =>
                            setNewTechCategory(e.target.value as CodingTechCategory)
                          }
                          className="w-full rounded border border-slate-300 px-2.5 py-2 text-xs bg-white"
                        >
                          {TECH_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Level (%)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={100}
                          value={newTechLevel}
                          onChange={(e) => setNewTechLevel(Number(e.target.value))}
                          className="w-full rounded border border-slate-300 px-2.5 py-2 text-xs"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <button
                          type="button"
                          onClick={handleAddCodingTech}
                          className="w-full inline-flex items-center justify-center gap-1 rounded bg-[#E21B70] px-3 py-2 text-xs font-bold text-white hover:bg-[#C4145F]"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Add Tech</span>
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {draft.codingTechnologies.map((tech) => (
                        <div
                          key={tech.id}
                          className="flex items-center gap-2 rounded-md border border-slate-200 bg-white p-2.5"
                        >
                          <input
                            type="text"
                            aria-label="Tech name"
                            value={tech.name}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                codingTechnologies: upsertArrayItem(p.codingTechnologies, {
                                  ...tech,
                                  name: e.target.value,
                                }),
                              }))
                            }
                            className="flex-1 min-w-0 rounded border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                          />
                          <select
                            aria-label="Tech category"
                            value={tech.category}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                codingTechnologies: upsertArrayItem(p.codingTechnologies, {
                                  ...tech,
                                  category: e.target.value as CodingTechCategory,
                                }),
                              }))
                            }
                            className="rounded border border-slate-200 px-2 py-1.5 text-xs bg-white"
                          >
                            {TECH_CATEGORIES.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                          <input
                            type="number"
                            aria-label="Tech proficiency"
                            min={1}
                            max={100}
                            value={tech.level}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                codingTechnologies: upsertArrayItem(p.codingTechnologies, {
                                  ...tech,
                                  level: Number(e.target.value),
                                }),
                              }))
                            }
                            className="w-16 rounded border border-slate-200 px-2 py-1.5 text-xs text-center font-mono"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((p) => ({
                                ...p,
                                codingTechnologies: removeArrayItemById(
                                  p.codingTechnologies,
                                  tech.id
                                ),
                              }))
                            }
                            aria-label={`Remove ${tech.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-200 text-slate-500 hover:border-rose-500 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Skill Cards Editor */}
                  <div className="space-y-4">
                    <h3 className="font-display text-base font-bold text-slate-950">
                      Skill Cards ({draft.skillCards.length})
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {draft.skillCards.map((card) => (
                        <div
                          key={card.id}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3"
                        >
                          <div className="grid grid-cols-3 gap-2">
                            <div className="col-span-2">
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Card Kicker
                              </label>
                              <input
                                type="text"
                                value={card.kicker}
                                onChange={(e) =>
                                  setDraft((p) => ({
                                    ...p,
                                    skillCards: upsertArrayItem(p.skillCards, {
                                      ...card,
                                      kicker: e.target.value,
                                    }),
                                  }))
                                }
                                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                Score %
                              </label>
                              <input
                                type="number"
                                min={1}
                                max={100}
                                value={card.performance}
                                onChange={(e) =>
                                  setDraft((p) => ({
                                    ...p,
                                    skillCards: upsertArrayItem(p.skillCards, {
                                      ...card,
                                      performance: Number(e.target.value),
                                    }),
                                  }))
                                }
                                className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                              />
                            </div>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              Card Title
                            </label>
                            <input
                              type="text"
                              value={card.title}
                              onChange={(e) =>
                                setDraft((p) => ({
                                  ...p,
                                  skillCards: upsertArrayItem(p.skillCards, {
                                    ...card,
                                    title: e.target.value,
                                  }),
                                }))
                              }
                              className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-700 mb-1">
                              Skill Items (one per line)
                            </label>
                            <textarea
                              rows={5}
                              value={card.items.join('\n')}
                              onChange={(e) =>
                                setDraft((p) => ({
                                  ...p,
                                  skillCards: upsertArrayItem(p.skillCards, {
                                    ...card,
                                    items: e.target.value.split('\n'),
                                  }),
                                }))
                              }
                              className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: SERVICES */}
              {activeTab === 'services' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-slate-950">
                      Services ({draft.services.length}/20)
                    </h3>
                    <button
                      type="button"
                      onClick={handleAddService}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#E21B70] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#C4145F]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Service</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {draft.services.map((service) => (
                      <div
                        key={service.id}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            value={service.title}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                services: upsertArrayItem(p.services, {
                                  ...service,
                                  title: e.target.value,
                                }),
                              }))
                            }
                            className="flex-1 rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((p) => ({
                                ...p,
                                services: removeArrayItemById(p.services, service.id),
                              }))
                            }
                            aria-label={`Delete ${service.title}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-white text-slate-500 hover:border-rose-500 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={service.deliverableHint}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              services: upsertArrayItem(p.services, {
                                ...service,
                                deliverableHint: e.target.value,
                              }),
                            }))
                          }
                          placeholder="Deliverable highlight"
                          className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />
                        <textarea
                          rows={2}
                          value={service.description}
                          onChange={(e) =>
                            setDraft((p) => ({
                              ...p,
                              services: upsertArrayItem(p.services, {
                                ...service,
                                description: e.target.value,
                              }),
                            }))
                          }
                          className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: PORTFOLIO PROJECTS */}
              {activeTab === 'projects' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-950">
                        Portfolio Projects ({draft.projects.length}/30)
                      </h3>
                      <p className="text-xs text-slate-600">
                        Add new live sites, click Edit on any card to update mockups, live URLs, and
                        outcomes, then click Save Changes.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleSyncFeaturedProjects}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Sync Featured</span>
                      </button>
                      <button
                        type="button"
                        data-testid="admin-add-project-btn"
                        onClick={handleAddProject}
                        disabled={draft.projects.length >= 30}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#E21B70] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#C4145F] disabled:opacity-50"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add Project</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {draft.projects.map((proj, projIndex) => {
                      const isExpanded = expandedProjectId === proj.id;
                      return (
                        <div
                          key={proj.id}
                          className={`rounded-lg border transition-colors ${
                            isExpanded
                              ? 'border-[#E21B70]/50 bg-slate-50'
                              : 'border-slate-200 bg-white hover:border-slate-300'
                          } p-4 space-y-3.5`}
                        >
                          {/* Project Card Summary Row */}
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              <div className="h-12 w-16 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-100">
                                {proj.imageUrl ? (
                                  <img
                                    src={proj.imageUrl}
                                    alt={proj.title}
                                    referrerPolicy="no-referrer"
                                    className="h-full w-full object-cover object-top"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-[10px] font-bold text-slate-400">
                                    NO IMG
                                  </div>
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                                  <span className="rounded bg-[#FDF2F7] px-2 py-0.5 font-bold text-[#C4145F]">
                                    {proj.category}
                                  </span>
                                  <span className="text-slate-500 font-medium">{proj.client}</span>
                                  <span className="text-slate-400">·</span>
                                  <span className="font-mono text-slate-500">{proj.year}</span>
                                </div>
                                <p className="font-display text-sm font-bold text-slate-950 truncate mt-0.5">
                                  {proj.title}
                                </p>
                                <p className="text-[11px] font-mono text-slate-500 truncate">
                                  {proj.liveUrl}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((p) => ({
                                    ...p,
                                    projects: moveArrayItemById(p.projects, proj.id, 'up'),
                                  }))
                                }
                                disabled={projIndex === 0}
                                aria-label={`Move ${proj.title} up`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-white text-slate-600 hover:border-[#E21B70] hover:text-[#E21B70] disabled:opacity-40"
                              >
                                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((p) => ({
                                    ...p,
                                    projects: moveArrayItemById(p.projects, proj.id, 'down'),
                                  }))
                                }
                                disabled={projIndex === draft.projects.length - 1}
                                aria-label={`Move ${proj.title} down`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-white text-slate-600 hover:border-[#E21B70] hover:text-[#E21B70] disabled:opacity-40"
                              >
                                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                data-testid={`admin-edit-project-${proj.id}`}
                                onClick={() =>
                                  setExpandedProjectId(isExpanded ? null : proj.id)
                                }
                                className={`inline-flex items-center gap-1 rounded border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                  isExpanded
                                    ? 'border-[#E21B70] bg-[#E21B70] text-white'
                                    : 'border-slate-300 bg-white text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70]'
                                }`}
                              >
                                <Pencil className="h-3 w-3" aria-hidden="true" />
                                <span>{isExpanded ? 'Done' : 'Edit'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setDraft((p) => ({
                                    ...p,
                                    projects: removeArrayItemById(p.projects, proj.id),
                                  }))
                                }
                                aria-label={`Delete ${proj.title}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-white text-slate-500 hover:border-rose-500 hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>

                          {/* Expanded Project Editor */}
                          {isExpanded && (
                            <div className="pt-3 border-t border-slate-200 space-y-3.5">
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <div className="md:col-span-2">
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    Project Title
                                  </label>
                                  <input
                                    type="text"
                                    value={proj.title}
                                    onChange={(e) =>
                                      setDraft((p) => ({
                                        ...p,
                                        projects: upsertArrayItem(p.projects, {
                                          ...proj,
                                          title: e.target.value,
                                        }),
                                      }))
                                    }
                                    className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    Category
                                  </label>
                                  <select
                                    value={proj.category}
                                    onChange={(e) =>
                                      setDraft((p) => ({
                                        ...p,
                                        projects: upsertArrayItem(p.projects, {
                                          ...proj,
                                          category: e.target.value as Exclude<
                                            PortfolioCategory,
                                            'All'
                                          >,
                                        }),
                                      }))
                                    }
                                    className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                                  >
                                    {PROJECT_CATEGORIES.map((c) => (
                                      <option key={c} value={c}>
                                        {c}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    Client / Brand Name
                                  </label>
                                  <input
                                    type="text"
                                    value={proj.client}
                                    onChange={(e) =>
                                      setDraft((p) => ({
                                        ...p,
                                        projects: upsertArrayItem(p.projects, {
                                          ...proj,
                                          client: e.target.value,
                                        }),
                                      }))
                                    }
                                    placeholder="Client Name"
                                    className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    Year
                                  </label>
                                  <input
                                    type="text"
                                    value={proj.year}
                                    onChange={(e) =>
                                      setDraft((p) => ({
                                        ...p,
                                        projects: upsertArrayItem(p.projects, {
                                          ...proj,
                                          year: e.target.value,
                                        }),
                                      }))
                                    }
                                    placeholder="2026"
                                    className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    Speed Badge
                                  </label>
                                  <input
                                    type="text"
                                    value={proj.loadSpeed}
                                    onChange={(e) =>
                                      setDraft((p) => ({
                                        ...p,
                                        projects: upsertArrayItem(p.projects, {
                                          ...proj,
                                          loadSpeed: e.target.value,
                                        }),
                                      }))
                                    }
                                    placeholder="98 PageSpeed · 1.0s LCP"
                                    className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    Live Website URL (Visit Live Website)
                                  </label>
                                  <input
                                    type="url"
                                    value={proj.liveUrl}
                                    onChange={(e) =>
                                      setDraft((p) => ({
                                        ...p,
                                        projects: upsertArrayItem(p.projects, {
                                          ...proj,
                                          liveUrl: e.target.value,
                                        }),
                                      }))
                                    }
                                    placeholder="https://example.vercel.app/"
                                    className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    Tech Stack (comma-separated)
                                  </label>
                                  <input
                                    type="text"
                                    value={proj.stack.join(', ')}
                                    onChange={(e) =>
                                      setDraft((p) => ({
                                        ...p,
                                        projects: upsertArrayItem(p.projects, {
                                          ...proj,
                                          stack: e.target.value
                                            .split(',')
                                            .map((s) => s.trim())
                                            .filter(Boolean),
                                        }),
                                      }))
                                    }
                                    placeholder="React.js, TypeScript, Tailwind CSS"
                                    className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                                  />
                                </div>
                              </div>

                              <div className="rounded-lg border border-slate-200 bg-white p-3.5 space-y-3">
                                <div className="flex flex-col sm:flex-row gap-3.5">
                                  <div className="relative aspect-[16/10] w-full sm:w-44 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100">
                                    {proj.imageUrl && !brokenPreviewIds[proj.id] ? (
                                      <img
                                        src={proj.imageUrl}
                                        alt={proj.title}
                                        referrerPolicy="no-referrer"
                                        onError={() =>
                                          setBrokenPreviewIds((prev) => ({
                                            ...prev,
                                            [proj.id]: true,
                                          }))
                                        }
                                        onLoad={() =>
                                          setBrokenPreviewIds((prev) => ({
                                            ...prev,
                                            [proj.id]: false,
                                          }))
                                        }
                                        className="h-full w-full object-cover object-top"
                                      />
                                    ) : (
                                      <div className="flex h-full w-full flex-col items-center justify-center gap-1 px-2 text-center text-[11px] font-semibold text-slate-400">
                                        <ImagePlus className="h-5 w-5" aria-hidden="true" />
                                        <span>
                                          {brokenPreviewIds[proj.id]
                                            ? 'Image failed to load'
                                            : 'No image yet'}
                                        </span>
                                      </div>
                                    )}
                                  </div>

                                  <div className="flex-1 min-w-0 space-y-2.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <label
                                        className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                                          uploadingProjectId === proj.id
                                            ? 'bg-slate-200 text-slate-600 cursor-wait'
                                            : 'bg-[#E21B70] text-white hover:bg-[#C4145F] cursor-pointer'
                                        }`}
                                      >
                                        {uploadingProjectId === proj.id ? (
                                          <>
                                            <Loader2
                                              className="h-3.5 w-3.5 animate-spin"
                                              aria-hidden="true"
                                            />
                                            <span>Uploading...</span>
                                          </>
                                        ) : (
                                          <>
                                            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                                            <span>Upload Image</span>
                                          </>
                                        )}
                                        <input
                                          type="file"
                                          accept="image/png,image/jpeg,image/webp,image/gif"
                                          data-testid={`project-image-upload-${proj.id}`}
                                          disabled={uploadingProjectId === proj.id}
                                          onChange={(e) => {
                                            const picked = e.target.files?.[0];
                                            e.currentTarget.value = '';
                                            void handleUploadProjectImage(proj.id, picked);
                                          }}
                                          className="sr-only"
                                        />
                                      </label>

                                      <select
                                        value=""
                                        aria-label="Select preset mockup"
                                        onChange={(e) => {
                                          if (!e.target.value) return;
                                          setDraft((p) => ({
                                            ...p,
                                            projects: upsertArrayItem(p.projects, {
                                              ...proj,
                                              imageUrl: e.target.value,
                                            }),
                                          }));
                                          setBrokenPreviewIds((prev) => ({
                                            ...prev,
                                            [proj.id]: false,
                                          }));
                                          setImageNoticeByProject((prev) => ({
                                            ...prev,
                                            [proj.id]: {
                                              type: 'success',
                                              text: 'Preset mockup applied. Click Save Changes to publish.',
                                            },
                                          }));
                                        }}
                                        className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700"
                                      >
                                        <option value="">Or pick preset mockup...</option>
                                        {PROJECT_IMAGE_PRESETS.map((preset) => (
                                          <option key={preset.value} value={preset.value}>
                                            {preset.label}
                                          </option>
                                        ))}
                                      </select>

                                      {proj.imageUrl && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setDraft((p) => ({
                                              ...p,
                                              projects: upsertArrayItem(p.projects, {
                                                ...proj,
                                                imageUrl: null,
                                              }),
                                            }));
                                            setBrokenPreviewIds((prev) => ({
                                              ...prev,
                                              [proj.id]: false,
                                            }));
                                            setImageNoticeByProject((prev) => {
                                              const next = { ...prev };
                                              delete next[proj.id];
                                              return next;
                                            });
                                          }}
                                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                          <span>Remove</span>
                                        </button>
                                      )}
                                    </div>

                                    <div>
                                      <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                        Or Paste Image URL / Google Drive / Dropbox Link
                                      </label>
                                      <input
                                        type="text"
                                        data-testid={`project-image-url-${proj.id}`}
                                        value={proj.imageUrl ?? ''}
                                        onChange={(e) => {
                                          const rawVal = e.target.value;
                                          setBrokenPreviewIds((prev) => ({
                                            ...prev,
                                            [proj.id]: false,
                                          }));
                                          setDraft((p) => ({
                                            ...p,
                                            projects: upsertArrayItem(p.projects, {
                                              ...proj,
                                              imageUrl: rawVal || null,
                                            }),
                                          }));
                                        }}
                                        onBlur={(e) => {
                                          const rawVal = e.target.value.trim();
                                          if (!rawVal) return;
                                          const normalized = normalizePortfolioImageUrl(rawVal);
                                          if (!normalized) {
                                            setImageNoticeByProject((prev) => ({
                                              ...prev,
                                              [proj.id]: {
                                                type: 'error',
                                                text: 'Invalid image link. Please upload a PNG/JPG/WebP file or paste a valid https:// / Google Drive link.',
                                              },
                                            }));
                                            return;
                                          }
                                          if (normalized !== rawVal) {
                                            setDraft((p) => ({
                                              ...p,
                                              projects: upsertArrayItem(p.projects, {
                                                ...proj,
                                                imageUrl: normalized,
                                              }),
                                            }));
                                            setBrokenPreviewIds((prev) => ({
                                              ...prev,
                                              [proj.id]: false,
                                            }));
                                            setImageNoticeByProject((prev) => ({
                                              ...prev,
                                              [proj.id]: {
                                                type: 'success',
                                                text: 'Link converted automatically to a direct image URL.',
                                              },
                                            }));
                                          } else {
                                            setImageNoticeByProject((prev) => {
                                              const next = { ...prev };
                                              delete next[proj.id];
                                              return next;
                                            });
                                          }
                                        }}
                                        placeholder="https://... or Google Drive share link"
                                        className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                                      />
                                    </div>

                                    {imageNoticeByProject[proj.id] ? (
                                      <p
                                        className={`text-[11px] font-medium ${
                                          imageNoticeByProject[proj.id].type === 'error'
                                            ? 'text-rose-600'
                                            : 'text-emerald-700'
                                        }`}
                                      >
                                        {imageNoticeByProject[proj.id].text}
                                      </p>
                                    ) : brokenPreviewIds[proj.id] ? (
                                      <p className="text-[11px] font-medium text-rose-600">
                                        Could not load this image link. Make sure Google Drive sharing is set to &ldquo;Anyone with the link&rdquo;, or click Upload Image above.
                                      </p>
                                    ) : (
                                      <p className="text-[11px] text-slate-500">
                                        Supports PNG, JPG, WebP, or GIF (auto-compressed for fast loading).
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                  Project Overview / Summary
                                </label>
                                <textarea
                                  rows={2}
                                  value={proj.summary}
                                  onChange={(e) =>
                                    setDraft((p) => ({
                                      ...p,
                                      projects: upsertArrayItem(p.projects, {
                                        ...proj,
                                        summary: e.target.value,
                                      }),
                                    }))
                                  }
                                  className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                                />
                              </div>

                              <div>
                                <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                  Key Results &amp; Deliverables (1 per line)
                                </label>
                                <textarea
                                  rows={3}
                                  value={proj.outcomes.join('\n')}
                                  onChange={(e) =>
                                    setDraft((p) => ({
                                      ...p,
                                      projects: upsertArrayItem(p.projects, {
                                        ...proj,
                                        outcomes: e.target.value.split('\n'),
                                      }),
                                    }))
                                  }
                                  className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                                />
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    Impact Metric Label
                                  </label>
                                  <input
                                    type="text"
                                    value={proj.beforeAfter.metricLabel}
                                    onChange={(e) =>
                                      setDraft((p) => ({
                                        ...p,
                                        projects: upsertArrayItem(p.projects, {
                                          ...proj,
                                          beforeAfter: {
                                            ...proj.beforeAfter,
                                            metricLabel: e.target.value,
                                          },
                                        }),
                                      }))
                                    }
                                    placeholder="Impact Metric Label"
                                    className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    Before Value
                                  </label>
                                  <input
                                    type="text"
                                    value={proj.beforeAfter.beforeValue}
                                    onChange={(e) =>
                                      setDraft((p) => ({
                                        ...p,
                                        projects: upsertArrayItem(p.projects, {
                                          ...proj,
                                          beforeAfter: {
                                            ...proj.beforeAfter,
                                            beforeValue: e.target.value,
                                          },
                                        }),
                                      }))
                                    }
                                    placeholder="Before Value"
                                    className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                    After Value
                                  </label>
                                  <input
                                    type="text"
                                    value={proj.beforeAfter.afterValue}
                                    onChange={(e) =>
                                      setDraft((p) => ({
                                        ...p,
                                        projects: upsertArrayItem(p.projects, {
                                          ...proj,
                                          beforeAfter: {
                                            ...proj.beforeAfter,
                                            afterValue: e.target.value,
                                          },
                                        }),
                                      }))
                                    }
                                    placeholder="After Value"
                                    className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 6: SERVICE PACKAGES & FIVERR GIGS */}
              {activeTab === 'gigs' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display text-base font-bold text-slate-950">
                        Basic, Standard &amp; Premium Packages ({draft.fiverrGigs.length}/12)
                      </h3>
                      <p className="text-xs text-slate-600">
                        Updates both the Service Packages pricing cards and Fiverr Gig showcase live.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const newGig = {
                          id: createSafeId('gig'),
                          title: 'New Website Package Track',
                          badgeTag: 'CUSTOM PACKAGE',
                          bannerSubtitle: 'WEB DESIGN',
                          bannerAccent: 'indigo' as const,
                          previewImageUrl: '/assets/aistudio/wordpress-website_3e5e4532.jpg',
                          fiverrUrl: draft.hero.fiverrUrl,
                          tiers: {
                            basic: {
                              label: 'Basic',
                              headline: 'STARTER PACKAGE',
                              price: 60,
                              summary: 'Clean starter website setup with responsive design.',
                              deliveryDays: 3,
                              revisions: 'Unlimited Revisions',
                              included: ['Responsive layout', '3 pages', 'Contact form'],
                            },
                            standard: {
                              label: 'Standard',
                              headline: 'STANDARD BUSINESS PACKAGE',
                              price: 120,
                              summary: 'Complete business website with SEO and speed optimization.',
                              deliveryDays: 5,
                              revisions: 'Unlimited Revisions',
                              included: ['Responsive layout', '6 pages', 'Speed & SEO setup', 'CMS editing'],
                            },
                            premium: {
                              label: 'Premium',
                              headline: 'PREMIUM FULL SUITE',
                              price: 240,
                              summary: 'Full enterprise website with custom features and priority support.',
                              deliveryDays: 8,
                              revisions: 'Unlimited Revisions',
                              included: ['10+ custom pages', 'Full e-commerce / API', '95+ PageSpeed', '14-day support'],
                            },
                          },
                        };
                        setDraft((p) => ({
                          ...p,
                          fiverrGigs: upsertArrayItem(p.fiverrGigs, newGig),
                        }));
                      }}
                      className="inline-flex items-center gap-1.5 rounded-md bg-[#E21B70] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#C4145F]"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add Package Track</span>
                    </button>
                  </div>

                  {draft.fiverrGigs.map((gig) => (
                    <div
                      key={gig.id}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-4"
                    >
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                        <div className="md:col-span-5">
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Package / Gig Title
                          </label>
                          <input
                            type="text"
                            value={gig.title}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                fiverrGigs: upsertArrayItem(p.fiverrGigs, {
                                  ...gig,
                                  title: e.target.value,
                                }),
                              }))
                            }
                            className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold"
                          />
                        </div>
                        <div className="md:col-span-3">
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Category Tab Label
                          </label>
                          <input
                            type="text"
                            value={gig.badgeTag}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                fiverrGigs: upsertArrayItem(p.fiverrGigs, {
                                  ...gig,
                                  badgeTag: e.target.value,
                                }),
                              }))
                            }
                            className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold"
                          />
                        </div>
                        <div className="md:col-span-3">
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Fiverr Gig URL
                          </label>
                          <input
                            type="url"
                            value={gig.fiverrUrl}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                fiverrGigs: upsertArrayItem(p.fiverrGigs, {
                                  ...gig,
                                  fiverrUrl: e.target.value,
                                }),
                              }))
                            }
                            className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-xs"
                          />
                        </div>
                        <div className="md:col-span-1 flex justify-end">
                          {draft.fiverrGigs.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((p) => ({
                                  ...p,
                                  fiverrGigs: removeArrayItemById(p.fiverrGigs, gig.id),
                                }))
                              }
                              aria-label={`Delete ${gig.title}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-white text-slate-500 hover:border-rose-500 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {(['basic', 'standard', 'premium'] as GigTierKey[]).map((tierKey) => {
                          const tier = gig.tiers[tierKey];
                          return (
                            <div
                              key={tierKey}
                              className="rounded border border-slate-200 bg-white p-3 space-y-2.5"
                            >
                              <p className="text-xs font-bold uppercase text-[#C4145F]">
                                {tier.label} Tier
                              </p>
                              <div>
                                <label className="block text-[10px] font-semibold text-slate-600">
                                  Headline
                                </label>
                                <input
                                  type="text"
                                  value={tier.headline}
                                  onChange={(e) =>
                                    setDraft((p) => ({
                                      ...p,
                                      fiverrGigs: upsertArrayItem(p.fiverrGigs, {
                                        ...gig,
                                        tiers: {
                                          ...gig.tiers,
                                          [tierKey]: { ...tier, headline: e.target.value },
                                        },
                                      }),
                                    }))
                                  }
                                  className="w-full rounded border border-slate-300 px-2 py-1 text-xs font-semibold"
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-[10px] font-semibold text-slate-600">
                                    Price ($)
                                  </label>
                                  <input
                                    type="number"
                                    min={5}
                                    value={tier.price}
                                    onChange={(e) =>
                                      setDraft((p) => ({
                                        ...p,
                                        fiverrGigs: upsertArrayItem(p.fiverrGigs, {
                                          ...gig,
                                          tiers: {
                                            ...gig.tiers,
                                            [tierKey]: { ...tier, price: Number(e.target.value) },
                                          },
                                        }),
                                      }))
                                    }
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs font-mono"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] font-semibold text-slate-600">
                                    Days
                                  </label>
                                  <input
                                    type="number"
                                    min={1}
                                    value={tier.deliveryDays}
                                    onChange={(e) =>
                                      setDraft((p) => ({
                                        ...p,
                                        fiverrGigs: upsertArrayItem(p.fiverrGigs, {
                                          ...gig,
                                          tiers: {
                                            ...gig.tiers,
                                            [tierKey]: {
                                              ...tier,
                                              deliveryDays: Number(e.target.value),
                                            },
                                          },
                                        }),
                                      }))
                                    }
                                    className="w-full rounded border border-slate-300 px-2 py-1 text-xs font-mono"
                                  />
                                </div>
                              </div>
                              <div>
                                <label className="block text-[10px] font-semibold text-slate-600">
                                  Summary
                                </label>
                                <textarea
                                  rows={2}
                                  value={tier.summary}
                                  onChange={(e) =>
                                    setDraft((p) => ({
                                      ...p,
                                      fiverrGigs: upsertArrayItem(p.fiverrGigs, {
                                        ...gig,
                                        tiers: {
                                          ...gig.tiers,
                                          [tierKey]: { ...tier, summary: e.target.value },
                                        },
                                      }),
                                    }))
                                  }
                                  className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-semibold text-slate-600">
                                  Included Deliverables (1 per line)
                                </label>
                                <textarea
                                  rows={4}
                                  value={tier.included.join('\n')}
                                  onChange={(e) =>
                                    setDraft((p) => ({
                                      ...p,
                                      fiverrGigs: upsertArrayItem(p.fiverrGigs, {
                                        ...gig,
                                        tiers: {
                                          ...gig.tiers,
                                          [tierKey]: {
                                            ...tier,
                                            included: e.target.value.split('\n'),
                                          },
                                        },
                                      }),
                                    }))
                                  }
                                  className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* TAB 7: REVIEWS & KPIS */}
              {activeTab === 'reviews' && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <h3 className="font-display text-base font-bold text-slate-950">
                      Achievement Stats ({draft.achievements.length})
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {draft.achievements.map((stat, idx) => (
                        <div
                          key={`${stat.label}-${idx}`}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2"
                        >
                          <input
                            type="text"
                            value={stat.value}
                            onChange={(e) =>
                              setDraft((p) => {
                                const copy = [...p.achievements];
                                copy[idx] = { ...stat, value: e.target.value };
                                return { ...p, achievements: copy };
                              })
                            }
                            className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-bold text-[#E21B70]"
                          />
                          <input
                            type="text"
                            value={stat.label}
                            onChange={(e) =>
                              setDraft((p) => {
                                const copy = [...p.achievements];
                                copy[idx] = { ...stat, label: e.target.value };
                                return { ...p, achievements: copy };
                              })
                            }
                            className="w-full rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                          />
                          <input
                            type="text"
                            value={stat.context}
                            onChange={(e) =>
                              setDraft((p) => {
                                const copy = [...p.achievements];
                                copy[idx] = { ...stat, context: e.target.value };
                                return { ...p, achievements: copy };
                              })
                            }
                            className="w-full rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-base font-bold text-slate-950">
                        Client Testimonials ({draft.reviews.length}/24)
                      </h3>
                      <button
                        type="button"
                        onClick={handleAddReview}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#E21B70] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#C4145F]"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add Testimonial</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {draft.reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <input
                              type="text"
                              value={rev.clientName}
                              onChange={(e) =>
                                setDraft((p) => ({
                                  ...p,
                                  reviews: upsertArrayItem(p.reviews, {
                                    ...rev,
                                    clientName: e.target.value,
                                  }),
                                }))
                              }
                              className="flex-1 rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setDraft((p) => ({
                                  ...p,
                                  reviews: removeArrayItemById(p.reviews, rev.id),
                                }))
                              }
                              aria-label={`Delete review by ${rev.clientName}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-200 bg-white text-slate-500 hover:border-rose-500 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <input
                              type="text"
                              value={rev.role}
                              onChange={(e) =>
                                setDraft((p) => ({
                                  ...p,
                                  reviews: upsertArrayItem(p.reviews, {
                                    ...rev,
                                    role: e.target.value,
                                  }),
                                }))
                              }
                              placeholder="Role"
                              className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
                            />
                            <input
                              type="text"
                              value={rev.country}
                              onChange={(e) =>
                                setDraft((p) => ({
                                  ...p,
                                  reviews: upsertArrayItem(p.reviews, {
                                    ...rev,
                                    country: e.target.value,
                                  }),
                                }))
                              }
                              placeholder="Country"
                              className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
                            />
                            <input
                              type="text"
                              value={rev.projectType}
                              onChange={(e) =>
                                setDraft((p) => ({
                                  ...p,
                                  reviews: upsertArrayItem(p.reviews, {
                                    ...rev,
                                    projectType: e.target.value,
                                  }),
                                }))
                              }
                              placeholder="Project Type"
                              className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={rev.quote}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                reviews: upsertArrayItem(p.reviews, {
                                  ...rev,
                                  quote: e.target.value,
                                }),
                              }))
                            }
                            className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 8: CONTACT & SOCIALS */}
              {activeTab === 'contact' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={draft.contactInfo.fullName}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contactInfo: { ...p.contactInfo, fullName: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Brand Name
                    </label>
                    <input
                      type="text"
                      value={draft.contactInfo.brandName}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contactInfo: { ...p.contactInfo, brandName: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Public Contact Email
                    </label>
                    <input
                      type="email"
                      value={draft.contactInfo.email}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contactInfo: { ...p.contactInfo, email: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Phone Display
                    </label>
                    <input
                      type="text"
                      value={draft.contactInfo.phoneDisplay}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contactInfo: { ...p.contactInfo, phoneDisplay: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      WhatsApp URL
                    </label>
                    <input
                      type="url"
                      value={draft.contactInfo.whatsappUrl}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contactInfo: { ...p.contactInfo, whatsappUrl: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Address
                    </label>
                    <input
                      type="text"
                      value={draft.contactInfo.address}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contactInfo: { ...p.contactInfo, address: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Availability Note
                    </label>
                    <input
                      type="text"
                      value={draft.contactInfo.availabilityNote}
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          contactInfo: { ...p.contactInfo, availabilityNote: e.target.value },
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                    />
                  </div>

                  <div className="md:col-span-2 space-y-2.5 pt-2 border-t border-slate-200">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700">Social Links</span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            contactInfo: {
                              ...p.contactInfo,
                              socials: [
                                ...p.contactInfo.socials,
                                { label: 'GitHub', href: 'https://github.com/' },
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1 rounded bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-200"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Add Social</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {draft.contactInfo.socials.map((soc, idx) => (
                        <div key={`${soc.label}-${idx}`} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={soc.label}
                            onChange={(e) =>
                              setDraft((p) => {
                                const copy = [...p.contactInfo.socials];
                                copy[idx] = { ...soc, label: e.target.value };
                                return {
                                  ...p,
                                  contactInfo: { ...p.contactInfo, socials: copy },
                                };
                              })
                            }
                            className="w-28 rounded border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
                          />
                          <input
                            type="url"
                            value={soc.href}
                            onChange={(e) =>
                              setDraft((p) => {
                                const copy = [...p.contactInfo.socials];
                                copy[idx] = { ...soc, href: e.target.value };
                                return {
                                  ...p,
                                  contactInfo: { ...p.contactInfo, socials: copy },
                                };
                              })
                            }
                            className="flex-1 rounded border border-slate-300 px-2.5 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setDraft((p) => ({
                                ...p,
                                contactInfo: {
                                  ...p.contactInfo,
                                  socials: p.contactInfo.socials.filter((_, i) => i !== idx),
                                },
                              }))
                            }
                            aria-label={`Remove ${soc.label}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 text-slate-500 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 9: SEO & SOCIAL METADATA */}
              {activeTab === 'seo' && (
                <div className="space-y-6">
                  {/* Live Google Search Snippet Preview */}
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#C4145F]">
                        <Search className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Google Search Result Preview</span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500">
                        Schema.org JSON-LD + OpenGraph Active
                      </span>
                    </div>
                    <div className="rounded-md border border-slate-200 bg-white p-4 space-y-1 max-w-2xl">
                      <div className="flex items-center gap-1.5 text-xs text-slate-600">
                        <Globe className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        <span className="truncate">
                          {draft.seo.canonicalUrl.trim() ||
                            (typeof window !== 'undefined'
                              ? window.location.origin
                              : 'https://rhportfolio.vercel.app')}
                        </span>
                      </div>
                      <p className="text-lg font-medium text-[#1a0dab] leading-snug truncate">
                        {draft.seo.siteTitle}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                        {draft.seo.metaDescription}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="md:col-span-2">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          SEO Page Title (&lt;title&gt;)
                        </label>
                        <span
                          className={`text-[11px] font-mono ${
                            draft.seo.siteTitle.length >= 30 && draft.seo.siteTitle.length <= 65
                              ? 'text-emerald-700'
                              : 'text-amber-600'
                          }`}
                        >
                          {draft.seo.siteTitle.length} chars (ideal 30–60)
                        </span>
                      </div>
                      <input
                        type="text"
                        data-testid="admin-seo-title-input"
                        value={draft.seo.siteTitle}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            seo: { ...p.seo, siteTitle: e.target.value },
                          }))
                        }
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-slate-700">
                          Meta Description
                        </label>
                        <span
                          className={`text-[11px] font-mono ${
                            draft.seo.metaDescription.length >= 110 &&
                            draft.seo.metaDescription.length <= 165
                              ? 'text-emerald-700'
                              : 'text-amber-600'
                          }`}
                        >
                          {draft.seo.metaDescription.length} chars (ideal 120–160)
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        data-testid="admin-seo-description-input"
                        value={draft.seo.metaDescription}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            seo: { ...p.seo, metaDescription: e.target.value },
                          }))
                        }
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Focus Keywords (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={draft.seo.keywords}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            seo: { ...p.seo, keywords: e.target.value },
                          }))
                        }
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Search Engine Indexing (Robots)
                      </label>
                      <select
                        value={draft.seo.robots}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            seo: { ...p.seo, robots: e.target.value },
                          }))
                        }
                        className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
                      >
                        <option value="index, follow">index, follow (Public Search)</option>
                        <option value="noindex, follow">noindex, follow</option>
                        <option value="noindex, nofollow">noindex, nofollow (Private)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Canonical URL (leave blank for auto-detect)
                      </label>
                      <input
                        type="url"
                        value={draft.seo.canonicalUrl}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            seo: { ...p.seo, canonicalUrl: e.target.value },
                          }))
                        }
                        placeholder="https://rhportfolio.vercel.app/"
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        OpenGraph / Social Share Title
                      </label>
                      <input
                        type="text"
                        value={draft.seo.ogTitle}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            seo: { ...p.seo, ogTitle: e.target.value },
                          }))
                        }
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Site Name (og:site_name)
                      </label>
                      <input
                        type="text"
                        value={draft.seo.siteName}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            seo: { ...p.seo, siteName: e.target.value },
                          }))
                        }
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Social Share Image URL (og:image)
                      </label>
                      <input
                        type="text"
                        value={draft.seo.ogImageUrl}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            seo: { ...p.seo, ogImageUrl: e.target.value },
                          }))
                        }
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm font-mono"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Social Share Description (og:description)
                      </label>
                      <textarea
                        rows={2}
                        value={draft.seo.ogDescription}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            seo: { ...p.seo, ogDescription: e.target.value },
                          }))
                        }
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        Schema.org Services List (comma-separated JSON-LD)
                      </label>
                      <input
                        type="text"
                        value={draft.seo.schemaServiceType}
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            seo: { ...p.seo, schemaServiceType: e.target.value },
                          }))
                        }
                        className="w-full rounded-md border border-slate-300 px-3.5 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 10: CLIENT INQUIRIES INBOX */}
              {activeTab === 'inquiries' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-base font-bold text-slate-950">
                      Client Project Inquiries ({inquiries.length})
                    </h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setBulkImportFilter('all');
                          setActiveTab('bulk-email');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-md bg-[#0f172a] px-3 py-1.5 text-xs font-semibold text-[#ffffff] hover:bg-[#E21B70] transition-colors cursor-pointer"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Bulk Email Clients</span>
                      </button>
                      <button
                        type="button"
                        disabled={testingEmail}
                        onClick={async () => {
                          setTestingEmail(true);
                          setTestEmailNotice(null);
                          try {
                            const res = await fetch('/api/inquiries/notify', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                name: 'RHportfolio Test Order',
                                email: 'raqkibrony@gmail.com',
                                service: 'Direct Gmail Delivery Verification',
                                budget: 'Test Order ($0)',
                                message:
                                  'Test package order from RHportfolio Admin Studio to verify direct Gmail delivery.',
                                language: 'en',
                              }),
                            });
                            const data = (await res.json().catch(() => null)) as {
                              delivered?: boolean;
                              configured?: boolean;
                              provider?: string;
                              recipients?: string[];
                              error?: string;
                            } | null;

                            if (data?.delivered) {
                              setTestEmailNotice({
                                type: 'success',
                                text: `Test email sent via ${String(data.provider || 'smtp').toUpperCase()} to ${(
                                  data.recipients || ['raqkibrony@gmail.com']
                                ).join(', ')}! Check your Gmail inbox.`,
                              });
                            } else if (!data?.configured) {
                              setTestEmailNotice({
                                type: 'error',
                                text: 'Gmail SMTP (SMTP_USER & SMTP_PASS) is not added in Vercel Environment Variables yet.',
                              });
                            } else {
                              setTestEmailNotice({
                                type: 'error',
                                text:
                                  data?.error ||
                                  'Email delivery failed. Verify SMTP_USER and your 16-letter Gmail App Password.',
                              });
                            }

                            const refreshed = await fetch('/api/inquiries/email-status')
                              .then((r) => (r.ok ? r.json() : null))
                              .catch(() => null);
                            if (refreshed) setEmailStatus(refreshed);
                          } catch {
                            setTestEmailNotice({
                              type: 'error',
                              text: 'Unable to reach /api/inquiries/notify right now.',
                            });
                          } finally {
                            setTestingEmail(false);
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#E21B70]/40 bg-[#FDF2F7] px-3 py-1.5 text-xs font-semibold text-[#C4145F] hover:bg-[#E21B70] hover:text-white disabled:opacity-60 transition-colors"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{testingEmail ? 'Testing...' : 'Test Direct Gmail'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void loadInquiries()}
                        disabled={loadingInquiries}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70]"
                      >
                        <RefreshCw
                          className={`h-3.5 w-3.5 ${loadingInquiries ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        <span>Refresh</span>
                      </button>
                    </div>
                  </div>

                  {testEmailNotice && (
                    <div
                      role="status"
                      className={`rounded-lg border px-4 py-2.5 text-xs font-medium ${
                        testEmailNotice.type === 'success'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : 'border-rose-200 bg-rose-50 text-rose-800'
                      }`}
                    >
                      {testEmailNotice.text}
                    </div>
                  )}

                  {emailStatus && (
                    <div
                      className={`rounded-lg border px-4 py-3 text-xs leading-relaxed space-y-1.5 ${
                        emailStatus.configured && !emailStatus.keyWarning && !emailStatus.lastError
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                          : 'border-amber-200 bg-amber-50 text-amber-900'
                      }`}
                    >
                      {emailStatus.configured ? (
                        <>
                          <p>
                            <strong>Auto-Email Provider ({emailStatus.provider.toUpperCase()}):</strong>{' '}
                            Configured to deliver inquiries to{' '}
                            <strong>{emailStatus.recipients.join(', ')}</strong>.
                          </p>
                          {(emailStatus.keyWarning || emailStatus.lastError) && (
                            <p className="font-semibold text-rose-700">
                              Issue detected: {emailStatus.keyWarning || emailStatus.lastError}
                            </p>
                          )}
                        </>
                      ) : (
                        <p>
                          <strong>Direct Gmail Setup Needed:</strong> Client orders are saved here,
                          and target email(s) are set to{' '}
                          <strong>{emailStatus.recipients.join(', ')}</strong>. For direct Gmail
                          delivery, add <code className="font-mono font-bold">SMTP_USER</code> (
                          <code className="font-mono">raqkibrony@gmail.com</code>) &amp;{' '}
                          <code className="font-mono font-bold">SMTP_PASS</code> (16-letter Google
                          App Password) in your <strong>Vercel Environment Variables</strong> and
                          redeploy.
                        </p>
                      )}
                    </div>
                  )}

                  {loadingInquiries ? (
                    <p className="text-sm text-slate-500 py-6 text-center">Loading inquiries...</p>
                  ) : inquiries.length === 0 ? (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-8 text-center space-y-2">
                      <Inbox className="h-8 w-8 mx-auto text-slate-400" aria-hidden="true" />
                      <p className="text-sm font-semibold text-slate-800">
                        No client inquiries yet
                      </p>
                      <p className="text-xs text-slate-500">
                        Messages submitted through the Contact form appear here automatically.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {inquiries.map((inq) => (
                        <div
                          key={inq.id}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2.5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              <p className="font-display text-sm font-bold text-slate-950">
                                {inq.name}{' '}
                                <span className="font-normal text-xs text-slate-600">
                                  ({inq.email})
                                </span>
                              </p>
                              <p className="text-xs text-[#C4145F] font-semibold">
                                {inq.serviceTitle} · {inq.budget}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <a
                                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                                  inq.email
                                )}&su=${encodeURIComponent(`Re: ${inq.serviceTitle} (${inq.budget})`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70]"
                              >
                                <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                <span>Reply Gmail</span>
                              </a>
                              <select
                                aria-label={`Status for ${inq.name}`}
                                value={inq.status}
                                onChange={(e) =>
                                  void updateInquiryStatus(inq.id, e.target.value as InquiryStatus)
                                }
                                className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold"
                              >
                                <option value="new">New</option>
                                <option value="reviewed">Reviewed</option>
                                <option value="archived">Archived</option>
                              </select>
                              <button
                                type="button"
                                onClick={() => void deleteInquiry(inq.id)}
                                aria-label={`Delete inquiry from ${inq.name}`}
                                className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-200 bg-white text-slate-500 hover:border-rose-500 hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed bg-white rounded border border-slate-200 p-3">
                            {inq.message}
                          </p>
                          <p className="text-[11px] text-slate-500">{inq.createdAtLabel}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'promo' && <PromoVideoPanel />}

              {activeTab === 'bulk-email' && (
                <BulkEmailPanel
                  initialImportFilter={bulkImportFilter}
                  onConsumeImportFilter={() => setBulkImportFilter(null)}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
