import {
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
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
  ClientInquiryRecord,
  InquiryStatus,
  PortfolioCmsConfig,
  createSafeId,
  getDefaultCmsConfig,
  isAuthorizedAdminEmail,
  mergeWithDefaultCmsConfig,
  sanitizeCmsConfigForSave,
} from '../utils/cmsLogic';
import { ContactFormValues, SelectedPackageSnapshot } from '../utils/portfolioLogic';

export interface InquirySubmitOptions {
  language?: 'en' | 'bn';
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
  config: PortfolioCmsConfig;
  defaultConfig: PortfolioCmsConfig;
  loadingConfig: boolean;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  adminOpen: boolean;
  setAdminOpen: (open: boolean) => void;
  saving: boolean;
  lastSavedAt: string | null;
  authError: string | null;
  signInAsAdmin: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  saveCmsConfig: (nextConfig: PortfolioCmsConfig) => Promise<void>;
  resetCmsDefaults: () => Promise<void>;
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
  const [config, setConfig] = useState<PortfolioCmsConfig>(DEFAULT_CONFIG);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [inquiries, setInquiries] = useState<ClientInquiryRecord[]>([]);
  const [loadingInquiries, setLoadingInquiries] = useState(false);

  // Load live published portfolio configuration once from Firestore
  useEffect(() => {
    let active = true;
    const configPath = `${PORTFOLIO_CONFIG_COLLECTION}/${PORTFOLIO_CONFIG_DOC_ID}`;
    const ref = doc(db, PORTFOLIO_CONFIG_COLLECTION, PORTFOLIO_CONFIG_DOC_ID);

    getDoc(ref)
      .then((snap) => {
        if (!active) return;
        if (snap.exists()) {
          setConfig(mergeWithDefaultCmsConfig(snap.data()));
        }
      })
      .catch((err) => {
        // Fallback smoothly to deterministic defaults if offline/unconfigured; log structured error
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
  }, []);

  // Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setInquiries([]);
        setAuthReady(true);
        return;
      }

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
  }, []);

  const signInAsAdmin = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to sign in with Google right now.'
      );
    }
  }, []);

  const signOutAdmin = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const saveCmsConfig = useCallback(
    async (nextConfig: PortfolioCmsConfig) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !isAdmin) {
        throw new Error('Admin sign-in is required to save changes.');
      }

      setSaving(true);
      const path = `${PORTFOLIO_CONFIG_COLLECTION}/${PORTFOLIO_CONFIG_DOC_ID}`;
      const sanitized = sanitizeCmsConfigForSave(nextConfig, currentUser.uid);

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
    [isAdmin]
  );

  const resetCmsDefaults = useCallback(async () => {
    await saveCmsConfig(getDefaultCmsConfig());
  }, [saveCmsConfig]);

  const submitInquiry = useCallback(
    async (
      values: ContactFormValues,
      options?: InquirySubmitOptions
    ): Promise<InquirySubmitResult> => {
      const id = createSafeId('inq');
      let firestoreSaved = false;

      try {
        await setDoc(doc(db, INQUIRIES_COLLECTION, id), {
          name: values.name.trim().slice(0, 100),
          email: values.email.trim().slice(0, 160),
          serviceTitle: values.service.trim().slice(0, 120),
          budget: values.budget.trim().slice(0, 120),
          message: values.message.trim().slice(0, 2000),
          status: 'new',
          createdAt: serverTimestamp(),
        });
        firestoreSaved = true;
      } catch (error) {
        console.warn('Firestore inquiry write warning:', error);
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
            service: values.service,
            budget: values.budget,
            message: values.message,
            language: options?.language ?? 'en',
            packageDetails: options?.packageDetails ?? null,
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

      if (!firestoreSaved && !apiSucceeded) {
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
    []
  );

  const loadInquiries = useCallback(async () => {
    if (!authReady || !isAdmin || !auth.currentUser) return;
    setLoadingInquiries(true);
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
  }, [authReady, isAdmin]);

  const updateInquiryStatus = useCallback(
    async (id: string, status: InquiryStatus) => {
      if (!authReady || !isAdmin || !auth.currentUser) return;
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
    [authReady, isAdmin]
  );

  const deleteInquiry = useCallback(
    async (id: string) => {
      if (!authReady || !isAdmin || !auth.currentUser) return;
      const path = `${INQUIRIES_COLLECTION}/${id}`;
      try {
        await deleteDoc(doc(db, INQUIRIES_COLLECTION, id));
        setInquiries((prev) => prev.filter((item) => item.id !== id));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [authReady, isAdmin]
  );

  return (
    <CmsContext.Provider
      value={{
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
        signInAsAdmin,
        signOutAdmin,
        saveCmsConfig,
        resetCmsDefaults,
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
