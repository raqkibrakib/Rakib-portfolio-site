import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  ADMINS_COLLECTION,
  INQUIRIES_COLLECTION,
  OperationType,
  PORTFOLIO_CONFIG_COLLECTION,
  PORTFOLIO_CONFIG_DOC_ID,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
} from '../lib/firebase';
import {
  SUPABASE_INQUIRIES_TABLE,
  SUPABASE_PORTFOLIO_ROW_ID,
  SUPABASE_PORTFOLIO_TABLE,
  getSupabaseClient,
  isSupabaseEnabled,
} from '../lib/supabase';
import {
  ClientInquiryRecord,
  InquiryStatus,
  PortfolioCmsConfig,
  createSafeId,
  getDefaultCmsConfig,
  isAuthorizedAdminEmail,
  mergeWithDefaultCmsConfig,
  sanitizeCmsConfigForSave,
  validateSupabaseAdminEmailInput,
} from '../utils/cmsLogic';
import { ContactFormValues, SelectedPackageSnapshot } from '../utils/portfolioLogic';

export type BackendMode = 'supabase' | 'firebase';

export interface CmsAuthUser {
  uid: string;
  email: string | null;
  emailVerified: boolean;
}

export interface InquirySubmitOptions {
  language?: 'en' | 'bn';
  phone?: string;
  packageDetails?: SelectedPackageSnapshot | null;
}

export interface InquirySubmitResult {
  emailDelivered: boolean;
  configured: boolean;
  provider: string;
  targetEmail?: string;
  mailtoUrl?: string;
  gmailUrl?: string;
}

interface CmsContextValue {
  backendMode: BackendMode;
  config: PortfolioCmsConfig;
  defaultConfig: PortfolioCmsConfig;
  loadingConfig: boolean;
  authReady: boolean;
  user: CmsAuthUser | null;
  isAdmin: boolean;
  adminOpen: boolean;
  setAdminOpen: (open: boolean) => void;
  saving: boolean;
  lastSavedAt: string | null;
  authError: string | null;
  authNotice: string | null;
  otpSent: boolean;
  signingIn: boolean;
  signInAsAdmin: () => Promise<void>;
  signInWithPassword: (email: string, password: string) => Promise<void>;
  sendSupabaseEmailOtp: (email: string) => Promise<void>;
  verifySupabaseEmailOtp: (email: string, token: string) => Promise<void>;
  signOutAdmin: () => Promise<void>;
  saveCmsConfig: (nextConfig: PortfolioCmsConfig) => Promise<void>;
  resetCmsDefaults: () => Promise<void>;
  getAdminIdToken: () => Promise<string | null>;
  submitInquiry: (
    values: ContactFormValues,
    options?: InquirySubmitOptions
  ) => Promise<InquirySubmitResult>;
  inquiries: ClientInquiryRecord[];
  loadingInquiries: boolean;
  loadInquiries: () => Promise<void>;
  updateInquiryStatus: (id: string, status: InquiryStatus) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;
}

const DEFAULT_CONFIG = getDefaultCmsConfig();

const CmsContext = createContext<CmsContextValue | null>(null);

export function CmsProvider({ children }: { children: ReactNode }) {
  const backendMode: BackendMode = isSupabaseEnabled() ? 'supabase' : 'firebase';
  const [config, setConfig] = useState<PortfolioCmsConfig>(DEFAULT_CONFIG);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<CmsAuthUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [otpSent, setOtpSent] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [inquiries, setInquiries] = useState<ClientInquiryRecord[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);

  const formatAuthError = useCallback((err: unknown): string => {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code || '')
        : '';
    const message = err instanceof Error ? err.message : '';

    if (code === 'auth/popup-closed-by-user' || message.includes('auth/popup-closed-by-user')) {
      return 'Google sign-in popup was closed before completing login. Please click Sign in again and finish selecting your account.';
    }
    if (code === 'auth/cancelled-popup-request' || message.includes('auth/cancelled-popup-request')) {
      return 'Previous sign-in window was superseded. Please click Sign in once and wait for Google login to open.';
    }
    if (code === 'auth/popup-blocked' || message.includes('auth/popup-blocked')) {
      return 'Your browser blocked the Google sign-in popup. Please allow popups for this site in your browser settings and try again.';
    }
    if (code === 'auth/unauthorized-domain' || message.includes('auth/unauthorized-domain')) {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      return `Domain "${host}" is not authorized in Firebase Authentication. Add "${host}" under Firebase Console -> Authentication -> Settings -> Authorized domains.`;
    }
    if (message.toLowerCase().includes('invalid login credentials')) {
      return 'Invalid email or password. Make sure you created this admin user in Supabase -> Authentication -> Users.';
    }
    if (message.toLowerCase().includes('email not confirmed')) {
      return 'Email address is not confirmed yet in Supabase Authentication. Enable "Auto Confirm User" or confirm the email link.';
    }
    return message || 'Unable to sign in right now.';
  }, []);

  // Load live published portfolio configuration once from Supabase or Firestore
  useEffect(() => {
    let active = true;

    if (backendMode === 'supabase') {
      const supabase = getSupabaseClient();
      if (!supabase) {
        setLoadingConfig(false);
        return;
      }

      Promise.resolve(
        supabase
          .from(SUPABASE_PORTFOLIO_TABLE)
          .select('data')
          .eq('id', SUPABASE_PORTFOLIO_ROW_ID)
          .maybeSingle()
      )
        .then(({ data, error }) => {
          if (!active) return;
          if (!error && data?.data) {
            setConfig(mergeWithDefaultCmsConfig(data.data));
          }
        })
        .catch(() => {})
        .finally(() => {
          if (active) setLoadingConfig(false);
        });

      return () => {
        active = false;
      };
    }

    const ref = doc(db, PORTFOLIO_CONFIG_COLLECTION, PORTFOLIO_CONFIG_DOC_ID);

    getDoc(ref)
      .then((snap) => {
        if (!active) return;
        if (snap.exists()) {
          setConfig(mergeWithDefaultCmsConfig(snap.data()));
        }
      })
      .catch((err) => {
        if (err instanceof Error && err.message.includes('Missing or insufficient permissions')) {
          console.warn('Portfolio config read skipped:', err.message);
        }
      })
      .finally(() => {
        if (active) setLoadingConfig(false);
      });

    return () => {
      active = false;
    };
  }, [backendMode]);

  // Auth Readiness Gate
  useEffect(() => {
    if (backendMode === 'supabase') {
      const supabase = getSupabaseClient();
      if (!supabase) {
        setAuthReady(true);
        return;
      }

      const applySupabaseUser = (
        sbUser: {
          id: string;
          email?: string;
          email_confirmed_at?: string;
          confirmed_at?: string;
        } | null
      ) => {
        if (!sbUser) {
          setUser(null);
          setIsAdmin(false);
          setInquiries([]);
          setAuthReady(true);
          return;
        }
        const verified = Boolean(sbUser.email_confirmed_at || sbUser.confirmed_at);
        const normalized: CmsAuthUser = {
          uid: sbUser.id,
          email: sbUser.email ?? null,
          emailVerified: verified,
        };
        setUser(normalized);
        setIsAdmin(isAuthorizedAdminEmail(normalized.email, normalized.emailVerified));
        setAuthReady(true);
      };

      void supabase.auth.getSession().then(({ data }) => {
        applySupabaseUser(data.session?.user ?? null);
      });

      const {
        data: { subscription },
      } = supabase.auth.onAuthStateChange((event, session) => {
        applySupabaseUser(session?.user ?? null);
        if (event === 'SIGNED_IN' && session?.user) {
          setOtpSent(false);
          setAuthNotice(null);
          setAuthError(null);
          if (
            typeof window !== 'undefined' &&
            (window.location.hash.includes('access_token=') ||
              window.location.search.includes('code='))
          ) {
            setAdminOpen(true);
            window.history.replaceState(null, '', window.location.pathname);
          }
        }
      });

      return () => {
        subscription.unsubscribe();
      };
    }

    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!nextUser) {
        setUser(null);
        setIsAdmin(false);
        setInquiries([]);
        setAuthReady(true);
        return;
      }

      const normalized: CmsAuthUser = {
        uid: nextUser.uid,
        email: nextUser.email,
        emailVerified: nextUser.emailVerified,
      };
      setUser(normalized);

      if (isAuthorizedAdminEmail(nextUser.email, nextUser.emailVerified)) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      try {
        const adminSnap = await getDoc(doc(db, ADMINS_COLLECTION, nextUser.uid));
        setIsAdmin(adminSnap.exists() && Boolean(nextUser.emailVerified));
      } catch {
        setIsAdmin(false);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, [backendMode]);

  const signInAsAdmin = useCallback(async () => {
    if (signingIn) return;
    setAuthError(null);
    setSigningIn(true);
    try {
      if (backendMode === 'supabase') {
        const supabase = getSupabaseClient();
        if (!supabase) throw new Error('Supabase client is not configured.');
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: window.location.origin,
          },
        });
        if (error) throw error;
      } else {
        await signInWithPopup(auth, googleProvider);
      }
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setSigningIn(false);
    }
  }, [backendMode, formatAuthError, signingIn]);

  const signInWithPassword = useCallback(
    async (email: string, password: string) => {
      if (signingIn) return;
      const check = validateSupabaseAdminEmailInput(email);
      if (!check.valid) {
        setAuthError(check.error || 'Authorized owner email is required.');
        return;
      }
      if (!password) {
        setAuthError('Please enter your admin password.');
        return;
      }
      setAuthError(null);
      setAuthNotice(null);
      setSigningIn(true);
      try {
        if (backendMode === 'supabase') {
          const supabase = getSupabaseClient();
          if (!supabase) throw new Error('Supabase client is not configured.');
          const { error } = await supabase.auth.signInWithPassword({
            email: check.cleanEmail,
            password,
          });
          if (error) throw error;
        } else {
          throw new Error('Password sign-in is only used when Supabase is configured.');
        }
      } catch (err) {
        setAuthError(formatAuthError(err));
      } finally {
        setSigningIn(false);
      }
    },
    [backendMode, formatAuthError, signingIn]
  );

  const sendSupabaseEmailOtp = useCallback(
    async (email: string) => {
      if (signingIn) return;
      const check = validateSupabaseAdminEmailInput(email);
      if (!check.valid) {
        setAuthError(check.error || 'Authorized owner email is required.');
        return;
      }
      setAuthError(null);
      setAuthNotice(null);
      setSigningIn(true);
      try {
        if (backendMode !== 'supabase') {
          throw new Error('Email verification sign-in is active when Supabase is configured.');
        }
        const supabase = getSupabaseClient();
        if (!supabase) throw new Error('Supabase client is not configured.');
        const { error } = await supabase.auth.signInWithOtp({
          email: check.cleanEmail,
          options: {
            shouldCreateUser: true,
            emailRedirectTo: window.location.origin,
          },
        });
        if (error) throw error;
        setOtpSent(true);
        setAuthNotice(
          `Verification link & code sent to ${check.cleanEmail}. Click the link in your email or enter the 6-digit code below.`
        );
      } catch (err) {
        setAuthError(formatAuthError(err));
      } finally {
        setSigningIn(false);
      }
    },
    [backendMode, formatAuthError, signingIn]
  );

  const verifySupabaseEmailOtp = useCallback(
    async (email: string, token: string) => {
      if (signingIn) return;
      const check = validateSupabaseAdminEmailInput(email);
      if (!check.valid) {
        setAuthError(check.error || 'Authorized owner email is required.');
        return;
      }
      const cleanToken = token.trim();
      if (!cleanToken) {
        setAuthError('Please enter the verification code from your email.');
        return;
      }
      setAuthError(null);
      setSigningIn(true);
      try {
        if (backendMode !== 'supabase') {
          throw new Error('Email OTP verification is only used when Supabase is configured.');
        }
        const supabase = getSupabaseClient();
        if (!supabase) throw new Error('Supabase client is not configured.');
        const { error } = await supabase.auth.verifyOtp({
          email: check.cleanEmail,
          token: cleanToken,
          type: 'email',
        });
        if (error) throw error;
        setOtpSent(false);
        setAuthNotice(null);
      } catch (err) {
        setAuthError(formatAuthError(err));
      } finally {
        setSigningIn(false);
      }
    },
    [backendMode, formatAuthError, signingIn]
  );

  const signOutAdmin = useCallback(async () => {
    setAuthError(null);
    setAuthNotice(null);
    setOtpSent(false);
    if (backendMode === 'supabase') {
      const supabase = getSupabaseClient();
      if (supabase) await supabase.auth.signOut();
      return;
    }
    await signOut(auth);
  }, [backendMode]);

  const saveCmsConfig = useCallback(
    async (nextConfig: PortfolioCmsConfig) => {
      if (!user || !isAdmin) {
        throw new Error('Admin sign-in is required to save changes.');
      }

      setSaving(true);
      const sanitized = sanitizeCmsConfigForSave(nextConfig, user.uid);

      if (backendMode === 'supabase') {
        const supabase = getSupabaseClient();
        try {
          if (!supabase) throw new Error('Supabase client is not configured.');
          const { error } = await supabase.from(SUPABASE_PORTFOLIO_TABLE).upsert(
            {
              id: SUPABASE_PORTFOLIO_ROW_ID,
              data: sanitized,
              updated_by: sanitized.updatedBy,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'id' }
          );
          if (error) throw new Error(error.message);
          setConfig(mergeWithDefaultCmsConfig(sanitized));
          setLastSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
        } finally {
          setSaving(false);
        }
        return;
      }

      const path = `${PORTFOLIO_CONFIG_COLLECTION}/${PORTFOLIO_CONFIG_DOC_ID}`;
      try {
        await setDoc(doc(db, PORTFOLIO_CONFIG_COLLECTION, PORTFOLIO_CONFIG_DOC_ID), {
          ...sanitized,
          updatedAt: serverTimestamp(),
        });
        setConfig(mergeWithDefaultCmsConfig(sanitized));
        setLastSavedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      } finally {
        setSaving(false);
      }
    },
    [backendMode, isAdmin, user]
  );

  const resetCmsDefaults = useCallback(async () => {
    await saveCmsConfig(getDefaultCmsConfig());
  }, [saveCmsConfig]);

  const getAdminIdToken = useCallback(async (): Promise<string | null> => {
    if (!user || !isAdmin) return null;
    if (backendMode === 'supabase') {
      const supabase = getSupabaseClient();
      if (!supabase) return null;
      const { data } = await supabase.auth.getSession();
      return data.session?.access_token ?? null;
    }
    return auth.currentUser ? auth.currentUser.getIdToken() : null;
  }, [backendMode, isAdmin, user]);

  const submitInquiry = useCallback(
    async (
      values: ContactFormValues,
      options?: InquirySubmitOptions
    ): Promise<InquirySubmitResult> => {
      const id = createSafeId('inq');
      let dbSaved = false;
      const pkg = options?.packageDetails ?? null;
      const cleanPhone = options?.phone?.trim().slice(0, 40) || '';

      const dbServiceTitle = (
        pkg ? `[Order] ${pkg.tierLabel} · ${pkg.gigTitle}` : values.service.trim()
      ).slice(0, 120);

      const dbBudget = (
        pkg ? `$${pkg.price} (${pkg.tierLabel} · ${pkg.deliveryDays}d)` : values.budget.trim()
      ).slice(0, 120);

      const extraNoteParts: string[] = [];
      if (cleanPhone) {
        extraNoteParts.push(`WhatsApp/Phone: ${cleanPhone}`);
      }
      if (pkg && !values.message.includes(pkg.gigTitle)) {
        extraNoteParts.push(`Package: ${pkg.tierLabel} (${pkg.gigTitle}, $${pkg.price})`);
      }
      const combinedDbMessage = [...extraNoteParts, values.message.trim()]
        .filter(Boolean)
        .join('\n')
        .slice(0, 2000);

      if (backendMode === 'supabase') {
        const supabase = getSupabaseClient();
        if (supabase) {
          try {
            const { error } = await supabase.from(SUPABASE_INQUIRIES_TABLE).insert({
              id,
              name: values.name.trim().slice(0, 100),
              email: values.email.trim().slice(0, 160),
              service_title: dbServiceTitle,
              budget: dbBudget,
              message: combinedDbMessage,
              status: 'new',
            });
            if (!error) {
              dbSaved = true;
            } else {
              console.warn('Supabase inquiry insert warning:', error.message);
            }
          } catch (error) {
            console.warn('Supabase inquiry write warning:', error);
          }
        }
      } else {
        try {
          await setDoc(doc(db, INQUIRIES_COLLECTION, id), {
            name: values.name.trim().slice(0, 100),
            email: values.email.trim().slice(0, 160),
            serviceTitle: dbServiceTitle,
            budget: dbBudget,
            message: combinedDbMessage,
            status: 'new',
            createdAt: serverTimestamp(),
          });
          dbSaved = true;
        } catch (error) {
          console.warn('Firestore inquiry write warning:', error);
        }
      }

      let emailDelivered = false;
      let configured = false;
      let provider = 'unconfigured';
      let targetEmail: string | undefined;
      let mailtoUrl: string | undefined;
      let gmailUrl: string | undefined;
      let apiSucceeded = false;

      try {
        const res = await fetch('/api/inquiries/notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: values.name,
            email: values.email,
            ...(cleanPhone ? { phone: cleanPhone } : {}),
            service: values.service,
            budget: values.budget,
            message: values.message,
            language: options?.language ?? 'en',
            packageDetails: pkg,
          }),
        });
        if (res.ok) {
          const json = (await res.json()) as {
            ok?: boolean;
            delivered?: boolean;
            configured?: boolean;
            provider?: string;
            recipients?: string[];
            mailtoUrl?: string;
            gmailUrl?: string;
          };
          apiSucceeded = Boolean(json.ok);
          emailDelivered = Boolean(json.delivered);
          configured = Boolean(json.configured);
          provider = json.provider || 'unconfigured';
          targetEmail = json.recipients?.[0];
          mailtoUrl = json.mailtoUrl;
          gmailUrl = json.gmailUrl;
        }
      } catch (err) {
        console.warn('Inquiry email notification endpoint unreachable:', err);
      }

      if (!dbSaved && !apiSucceeded) {
        throw new Error('Unable to save or email inquiry right now.');
      }

      return {
        emailDelivered,
        configured,
        provider,
        targetEmail,
        mailtoUrl,
        gmailUrl,
      };
    },
    [backendMode]
  );

  const loadInquiries = useCallback(async () => {
    if (!authReady || !isAdmin || !user) return;
    setLoadingInquiries(true);

    if (backendMode === 'supabase') {
      const supabase = getSupabaseClient();
      try {
        if (!supabase) return;
        const { data, error } = await supabase
          .from(SUPABASE_INQUIRIES_TABLE)
          .select('id, name, email, service_title, budget, message, status, created_at')
          .order('created_at', { ascending: false })
          .limit(50);
        if (error) throw new Error(error.message);
        const rows: ClientInquiryRecord[] = (data || []).map((row) => ({
          id: String(row.id),
          name: String(row.name ?? ''),
          email: String(row.email ?? ''),
          serviceTitle: String(row.service_title ?? ''),
          budget: String(row.budget ?? ''),
          message: String(row.message ?? ''),
          status: (row.status as InquiryStatus) ?? 'new',
          createdAtLabel: row.created_at
            ? new Date(String(row.created_at)).toLocaleString()
            : 'Just now',
        }));
        setInquiries(rows);
      } catch (err) {
        console.error('Supabase inquiries load error:', err);
      } finally {
        setLoadingInquiries(false);
      }
      return;
    }

    try {
      const q = query(
        collection(db, INQUIRIES_COLLECTION),
        orderBy('createdAt', 'desc'),
        limit(50)
      );
      const snap = await getDocs(q);
      const rows: ClientInquiryRecord[] = snap.docs.map((d) => {
        const data = d.data() as {
          name?: string;
          email?: string;
          serviceTitle?: string;
          budget?: string;
          message?: string;
          status?: InquiryStatus;
          createdAt?: { toDate?: () => Date };
        };
        const createdDate =
          data.createdAt && typeof data.createdAt.toDate === 'function'
            ? data.createdAt.toDate().toLocaleString()
            : 'Just now';
        return {
          id: d.id,
          name: data.name ?? '',
          email: data.email ?? '',
          serviceTitle: data.serviceTitle ?? '',
          budget: data.budget ?? '',
          message: data.message ?? '',
          status: data.status ?? 'new',
          createdAtLabel: createdDate,
        };
      });
      setInquiries(rows);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, INQUIRIES_COLLECTION);
    } finally {
      setLoadingInquiries(false);
    }
  }, [authReady, backendMode, isAdmin, user]);

  const updateInquiryStatus = useCallback(
    async (id: string, status: InquiryStatus) => {
      if (!authReady || !isAdmin || !user) return;

      if (backendMode === 'supabase') {
        const supabase = getSupabaseClient();
        if (!supabase) return;
        const { error } = await supabase
          .from(SUPABASE_INQUIRIES_TABLE)
          .update({ status, updated_at: new Date().toISOString() })
          .eq('id', id);
        if (!error) {
          setInquiries((prev) =>
            prev.map((item) => (item.id === id ? { ...item, status } : item))
          );
        }
        return;
      }

      const path = `${INQUIRIES_COLLECTION}/${id}`;
      try {
        await updateDoc(doc(db, INQUIRIES_COLLECTION, id), {
          status,
          updatedAt: serverTimestamp(),
        });
        setInquiries((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status } : item))
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [authReady, backendMode, isAdmin, user]
  );

  const deleteInquiry = useCallback(
    async (id: string) => {
      if (!authReady || !isAdmin || !user) return;

      if (backendMode === 'supabase') {
        const supabase = getSupabaseClient();
        if (!supabase) return;
        const { error } = await supabase.from(SUPABASE_INQUIRIES_TABLE).delete().eq('id', id);
        if (!error) {
          setInquiries((prev) => prev.filter((item) => item.id !== id));
        }
        return;
      }

      const path = `${INQUIRIES_COLLECTION}/${id}`;
      try {
        await deleteDoc(doc(db, INQUIRIES_COLLECTION, id));
        setInquiries((prev) => prev.filter((item) => item.id !== id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [authReady, backendMode, isAdmin, user]
  );

  return (
    <CmsContext.Provider
      value={{
        backendMode,
        config,
        defaultConfig: DEFAULT_CONFIG,
        loadingConfig,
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
        submitInquiry,
        inquiries,
        loadingInquiries,
        loadInquiries,
        updateInquiryStatus,
        deleteInquiry,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
}

export function useCms(): CmsContextValue {
  const ctx = useContext(CmsContext);
  if (!ctx) {
    throw new Error('useCms must be used inside a CmsProvider');
  }
  return ctx;
}
