import { ChangeEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  History,
  Loader2,
  Mail,
  Plus,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  limit as firestoreLimit,
} from 'firebase/firestore';
import {
  EMAIL_CAMPAIGNS_COLLECTION,
  EMAIL_TEMPLATES_COLLECTION,
  OperationType,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import { useCms } from '../context/CmsContext';
import { createSafeId } from '../utils/cmsLogic';
import {
  BUILT_IN_EMAIL_TEMPLATES,
  BulkEmailCampaignRecord,
  BulkEmailDeliveryResult,
  BulkEmailRecipient,
  BulkEmailTemplate,
  MAX_BULK_RECIPIENTS_PER_BATCH,
  MERGE_TAGS,
  buildGmailBccFallbackUrl,
  buildMailtoBccFallbackUrl,
  exportRecipientsToCsv,
  formatCampaignReportCsv,
  normalizeEmail,
  parseBulkRecipients,
  renderEmailTemplate,
  validateBulkEmailCampaign,
} from '../utils/bulkEmail';

type SubTab = 'recipients' | 'compose' | 'templates' | 'history';

const LOCAL_CAMPAIGNS_KEY = 'rh_bulk_email_campaigns_v1';
const LOCAL_TEMPLATES_KEY = 'rh_bulk_email_templates_v1';

interface BulkProviderStatus {
  configured: boolean;
  outboundReady: boolean;
  provider: string;
  maxPerBatch: number;
  keyWarning?: string | null;
}

interface BulkEmailPanelProps {
  initialImportFilter?: 'all' | 'new' | null;
  onConsumeImportFilter?: () => void;
}

function triggerCsvDownload(filename: string, csvContent: string) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function formatDateLabel(raw: unknown): string {
  if (!raw) return new Date().toLocaleString();
  if (typeof raw === 'string') {
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? raw : d.toLocaleString();
  }
  if (typeof raw === 'object' && raw !== null && 'toDate' in raw) {
    try {
      return (raw as { toDate: () => Date }).toDate().toLocaleString();
    } catch {
      return 'Recent';
    }
  }
  return 'Recent';
}

export default function BulkEmailPanel({
  initialImportFilter = null,
  onConsumeImportFilter,
}: BulkEmailPanelProps) {
  const { backendMode, config, user, inquiries, loadInquiries, getAdminIdToken } = useCms();

  const [subTab, setSubTab] = useState<SubTab>('recipients');
  const [providerStatus, setProviderStatus] = useState<BulkProviderStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  // Audience state
  const [recipients, setRecipients] = useState<BulkEmailRecipient[]>([]);
  const [recipientSearch, setRecipientSearch] = useState('');
  const [pasteInput, setPasteInput] = useState('');
  const [singleName, setSingleName] = useState('');
  const [singleEmail, setSingleEmail] = useState('');
  const [singleService, setSingleService] = useState('');
  const [parseFeedback, setParseFeedback] = useState<{
    type: 'success' | 'warning' | 'error';
    text: string;
  } | null>(null);

  // Compose state
  const [senderName, setSenderName] = useState(config.contactInfo.fullName || 'Rakib Hossain');
  const [replyTo, setReplyTo] = useState(config.contactInfo.email || 'raqkibrony@gmail.com');
  const [subject, setSubject] = useState(BUILT_IN_EMAIL_TEMPLATES[0].subject);
  const [body, setBody] = useState(BUILT_IN_EMAIL_TEMPLATES[0].body);
  const [previewIdx, setPreviewIdx] = useState(0);
  const [confirmingSend, setConfirmingSend] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [lastOutcome, setLastOutcome] = useState<{
    configured: boolean;
    provider: string;
    totalCount: number;
    sentCount: number;
    failedCount: number;
    results: BulkEmailDeliveryResult[];
    gmailBccUrl: string;
    mailtoBccUrl: string;
  } | null>(null);
  const [copiedBcc, setCopiedBcc] = useState(false);

  // Templates & history state
  const [customTemplates, setCustomTemplates] = useState<BulkEmailTemplate[]>([]);
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');
  const [showSaveTemplateBox, setShowSaveTemplateBox] = useState(false);
  const [templateNotice, setTemplateNotice] = useState<string | null>(null);

  const [campaigns, setCampaigns] = useState<BulkEmailCampaignRecord[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [expandedCampaignId, setExpandedCampaignId] = useState<string | null>(null);

  const selectedRecipients = useMemo(
    () => recipients.filter((r) => r.selected),
    [recipients]
  );

  const filteredRecipients = useMemo(() => {
    const q = recipientSearch.trim().toLowerCase();
    if (!q) return recipients;
    return recipients.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        (r.service || '').toLowerCase().includes(q)
    );
  }, [recipients, recipientSearch]);

  const allTemplates = useMemo(
    () => [...BUILT_IN_EMAIL_TEMPLATES, ...customTemplates],
    [customTemplates]
  );

  const previewRecipient = useMemo(() => {
    if (selectedRecipients.length === 0) {
      return {
        name: 'Alex Morgan',
        email: 'alex@example.com',
        service: 'WooCommerce Store',
        budget: '$120',
      };
    }
    const safeIdx = Math.min(previewIdx, selectedRecipients.length - 1);
    return selectedRecipients[safeIdx];
  }, [selectedRecipients, previewIdx]);

  const fetchProviderStatus = useCallback(async () => {
    setStatusLoading(true);
    try {
      const token = await getAdminIdToken();
      if (!token) return;
      const res = await fetch('/api/bulk-email/status', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = (await res.json()) as BulkProviderStatus;
        setProviderStatus(data);
      }
    } catch {
      // Keep status null if unreachable
    } finally {
      setStatusLoading(false);
    }
  }, [getAdminIdToken]);

  const loadCustomTemplates = useCallback(async () => {
    if (backendMode === 'firebase' && user) {
      try {
        const q = query(
          collection(db, EMAIL_TEMPLATES_COLLECTION),
          orderBy('createdAt', 'desc'),
          firestoreLimit(30)
        );
        const snap = await getDocs(q);
        const rows: BulkEmailTemplate[] = snap.docs.map((d) => {
          const data = d.data() as Record<string, unknown>;
          return {
            id: d.id,
            name: String(data.name || 'Saved Template'),
            category: (data.category as BulkEmailTemplate['category']) || 'Custom',
            subject: String(data.subject || ''),
            body: String(data.body || ''),
            isBuiltIn: false,
          };
        });
        setCustomTemplates(rows);
        return;
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.LIST, EMAIL_TEMPLATES_COLLECTION);
        } catch {
          // Graceful fallback to local storage if rules not yet synced
        }
      }
    }
    try {
      const raw = localStorage.getItem(LOCAL_TEMPLATES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as BulkEmailTemplate[];
        if (Array.isArray(parsed)) setCustomTemplates(parsed);
      }
    } catch {
      // Ignore storage error
    }
  }, [backendMode, user]);

  const loadCampaignHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      if (backendMode === 'firebase' && user) {
        try {
          const q = query(
            collection(db, EMAIL_CAMPAIGNS_COLLECTION),
            orderBy('createdAt', 'desc'),
            firestoreLimit(30)
          );
          const snap = await getDocs(q);
          const rows: BulkEmailCampaignRecord[] = snap.docs.map((d) => {
            const data = d.data() as Record<string, unknown>;
            return {
              id: d.id,
              subject: String(data.subject || ''),
              body: String(data.body || ''),
              senderName: String(data.senderName || 'Rakib Hossain'),
              replyTo: String(data.replyTo || ''),
              provider: String(data.provider || 'unconfigured'),
              totalCount: Number(data.totalCount || 0),
              sentCount: Number(data.sentCount || 0),
              failedCount: Number(data.failedCount || 0),
              results: Array.isArray(data.results)
                ? (data.results as BulkEmailDeliveryResult[])
                : [],
              createdAt: formatDateLabel(data.createdAt),
              createdBy: String(data.createdBy || ''),
            };
          });
          setCampaigns(rows);
          return;
        } catch (err) {
          try {
            handleFirestoreError(err, OperationType.LIST, EMAIL_CAMPAIGNS_COLLECTION);
          } catch {
            // Fallback below
          }
        }
      }
      try {
        const raw = localStorage.getItem(LOCAL_CAMPAIGNS_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as BulkEmailCampaignRecord[];
          if (Array.isArray(parsed)) setCampaigns(parsed);
        }
      } catch {
        // Ignore storage error
      }
    } finally {
      setLoadingHistory(false);
    }
  }, [backendMode, user]);

  useEffect(() => {
    void loadInquiries();
    void fetchProviderStatus();
    void loadCustomTemplates();
    void loadCampaignHistory();
  }, [loadInquiries, fetchProviderStatus, loadCustomTemplates, loadCampaignHistory]);

  const importFromInquiries = useCallback(
    (statusFilter: 'all' | 'new' | 'reviewed' | 'archived') => {
      const pool =
        statusFilter === 'all'
          ? inquiries
          : inquiries.filter((i) => i.status === statusFilter);

      if (pool.length === 0) {
        setParseFeedback({
          type: 'warning',
          text: `No ${statusFilter === 'all' ? '' : statusFilter + ' '}client inquiries found to import.`,
        });
        return;
      }

      const existingEmails = new Set(recipients.map((r) => normalizeEmail(r.email)));
      const newItems: BulkEmailRecipient[] = [];
      let skipped = 0;

      for (const inq of pool) {
        const email = normalizeEmail(inq.email);
        if (!email || existingEmails.has(email)) {
          skipped += 1;
          continue;
        }
        existingEmails.add(email);
        newItems.push({
          id: `inq_${inq.id}`,
          email,
          name: inq.name || 'Client',
          service: inq.serviceTitle || undefined,
          budget: inq.budget || undefined,
          source: 'inquiry',
          selected: true,
        });
      }

      setRecipients((prev) => [...prev, ...newItems]);
      setParseFeedback({
        type: newItems.length > 0 ? 'success' : 'warning',
        text: `Imported ${newItems.length} inquiry client(s)${
          skipped > 0 ? ` (${skipped} already in list)` : ''
        }.`,
      });
    },
    [inquiries, recipients]
  );

  // Trigger auto-import when opened via Inquiries Inbox shortcut button
  useEffect(() => {
    if (!initialImportFilter || inquiries.length === 0) return;
    importFromInquiries(initialImportFilter);
    onConsumeImportFilter?.();
  }, [initialImportFilter, inquiries, importFromInquiries, onConsumeImportFilter]);

  const handleParsePaste = () => {
    const existing = recipients.map((r) => r.email);
    const parsed = parseBulkRecipients(pasteInput, existing, 'manual');
    if (parsed.added.length === 0 && parsed.invalid.length === 0 && parsed.duplicates.length === 0) {
      setParseFeedback({ type: 'error', text: 'Paste at least one email address or CSV row first.' });
      return;
    }
    if (parsed.added.length > 0) {
      setRecipients((prev) => [...prev, ...parsed.added]);
      setPasteInput('');
    }
    const parts: string[] = [];
    if (parsed.added.length > 0) parts.push(`Added ${parsed.added.length}`);
    if (parsed.duplicates.length > 0) parts.push(`${parsed.duplicates.length} duplicate(s) skipped`);
    if (parsed.invalid.length > 0) parts.push(`${parsed.invalid.length} invalid ignored`);
    setParseFeedback({
      type: parsed.invalid.length > 0 && parsed.added.length === 0 ? 'error' : parsed.invalid.length > 0 ? 'warning' : 'success',
      text: parts.join(' · ') + '.',
    });
  };

  const handleCsvFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 1024 * 1024) {
      setParseFeedback({ type: 'error', text: 'CSV file is too large (max 1 MB).' });
      return;
    }
    try {
      const text = await file.text();
      const parsed = parseBulkRecipients(
        text,
        recipients.map((r) => r.email),
        'csv'
      );
      if (parsed.added.length > 0) {
        setRecipients((prev) => [...prev, ...parsed.added]);
      }
      setParseFeedback({
        type: parsed.added.length > 0 ? 'success' : 'warning',
        text: `CSV imported: ${parsed.added.length} added, ${parsed.duplicates.length} duplicate(s), ${parsed.invalid.length} invalid.`,
      });
    } catch {
      setParseFeedback({ type: 'error', text: 'Could not read the uploaded CSV file.' });
    }
  };

  const handleAddSingle = () => {
    const combined = singleName.trim()
      ? `${singleName.trim()}, ${singleEmail.trim()}${singleService.trim() ? `, ${singleService.trim()}` : ''}`
      : singleEmail.trim();
    const parsed = parseBulkRecipients(
      combined,
      recipients.map((r) => r.email),
      'manual'
    );
    if (parsed.added.length === 0) {
      setParseFeedback({
        type: 'error',
        text:
          parsed.duplicates.length > 0
            ? 'That email is already in your list.'
            : 'Enter a valid client email address.',
      });
      return;
    }
    setRecipients((prev) => [...prev, ...parsed.added]);
    setSingleName('');
    setSingleEmail('');
    setSingleService('');
    setParseFeedback({ type: 'success', text: `Added ${parsed.added[0].email}.` });
  };

  const insertMergeTag = (token: string) => {
    setBody((prev) => (prev.endsWith(' ') || prev.length === 0 ? `${prev}${token}` : `${prev} ${token}`));
  };

  const handleSaveTemplate = async () => {
    const cleanName = newTemplateName.trim();
    if (cleanName.length < 2) {
      setTemplateNotice('Enter a template name (at least 2 characters).');
      return;
    }
    if (subject.trim().length < 3 || body.trim().length < 10) {
      setTemplateNotice('Subject (3+) and body (10+) are required before saving.');
      return;
    }
    setSavingTemplate(true);
    setTemplateNotice(null);
    const id = createSafeId('tpl');
    const nextTemplate: BulkEmailTemplate = {
      id,
      name: cleanName.slice(0, 100),
      category: 'Custom',
      subject: subject.trim().slice(0, 180),
      body: body.trim().slice(0, 8000),
      isBuiltIn: false,
    };

    try {
      if (backendMode === 'firebase' && user) {
        await setDoc(doc(db, EMAIL_TEMPLATES_COLLECTION, id), {
          name: nextTemplate.name,
          category: nextTemplate.category,
          subject: nextTemplate.subject,
          body: nextTemplate.body,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
        });
      }
    } catch {
      // Save locally as backup
    }

    const updated = [nextTemplate, ...customTemplates];
    setCustomTemplates(updated);
    try {
      localStorage.setItem(LOCAL_TEMPLATES_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage error
    }
    setNewTemplateName('');
    setShowSaveTemplateBox(false);
    setSavingTemplate(false);
    setTemplateNotice(`Saved template "${nextTemplate.name}".`);
  };

  const handleDeleteTemplate = async (id: string) => {
    if (backendMode === 'firebase' && user) {
      try {
        await deleteDoc(doc(db, EMAIL_TEMPLATES_COLLECTION, id));
      } catch {
        // Ignore if not stored remotely
      }
    }
    const updated = customTemplates.filter((t) => t.id !== id);
    setCustomTemplates(updated);
    try {
      localStorage.setItem(LOCAL_TEMPLATES_KEY, JSON.stringify(updated));
    } catch {
      // Ignore
    }
  };

  const persistCampaign = async (record: BulkEmailCampaignRecord) => {
    if (backendMode === 'firebase' && user) {
      try {
        await setDoc(doc(db, EMAIL_CAMPAIGNS_COLLECTION, record.id), {
          subject: record.subject.slice(0, 180),
          body: record.body.slice(0, 8000),
          senderName: record.senderName.slice(0, 80),
          replyTo: record.replyTo.slice(0, 160),
          provider: record.provider.slice(0, 40),
          totalCount: record.totalCount,
          sentCount: record.sentCount,
          failedCount: record.failedCount,
          results: record.results.slice(0, 50),
          createdBy: user.uid,
          createdAt: serverTimestamp(),
        });
      } catch {
        // Fallback saved in localStorage below
      }
    }
    const updated = [record, ...campaigns].slice(0, 40);
    setCampaigns(updated);
    try {
      localStorage.setItem(LOCAL_CAMPAIGNS_KEY, JSON.stringify(updated));
    } catch {
      // Ignore
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    if (backendMode === 'firebase' && user) {
      try {
        await deleteDoc(doc(db, EMAIL_CAMPAIGNS_COLLECTION, id));
      } catch {
        // Ignore
      }
    }
    const updated = campaigns.filter((c) => c.id !== id);
    setCampaigns(updated);
    try {
      localStorage.setItem(LOCAL_CAMPAIGNS_KEY, JSON.stringify(updated));
    } catch {
      // Ignore
    }
  };

  const handleSendBulk = async () => {
    setSendError(null);
    const validation = validateBulkEmailCampaign({
      subject,
      body,
      replyTo,
      recipients: selectedRecipients,
    });
    if (!validation.valid) {
      setSendError(validation.error || 'Please check your campaign details.');
      setConfirmingSend(false);
      return;
    }

    if (!confirmingSend) {
      setConfirmingSend(true);
      return;
    }

    setConfirmingSend(false);
    setSending(true);
    setLastOutcome(null);

    try {
      const token = await getAdminIdToken();
      if (!token) {
        setSendError('Your admin session expired. Please sign in again.');
        return;
      }

      const res = await fetch('/api/bulk-email/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          subject: subject.trim(),
          body: body.trim(),
          senderName: senderName.trim() || 'Rakib Hossain',
          replyTo: replyTo.trim(),
          portfolioUrl:
            typeof window !== 'undefined' && /^https?:\/\//.test(window.location.origin)
              ? window.location.origin
              : undefined,
          recipients: selectedRecipients.map((r) => ({
            email: r.email,
            name: r.name,
            service: r.service,
            budget: r.budget,
          })),
        }),
      });

      const data = (await res.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
        configured?: boolean;
        provider?: string;
        totalCount?: number;
        sentCount?: number;
        failedCount?: number;
        results?: BulkEmailDeliveryResult[];
        gmailBccUrl?: string;
        mailtoBccUrl?: string;
      } | null;

      if (!res.ok || !data?.ok) {
        setSendError(data?.error || 'Failed to process bulk email campaign.');
        return;
      }

      const outcome = {
        configured: Boolean(data.configured),
        provider: String(data.provider || 'unconfigured'),
        totalCount: Number(data.totalCount || selectedRecipients.length),
        sentCount: Number(data.sentCount || 0),
        failedCount: Number(data.failedCount || 0),
        results: Array.isArray(data.results) ? data.results : [],
        gmailBccUrl:
          data.gmailBccUrl ||
          buildGmailBccFallbackUrl(
            selectedRecipients.map((r) => r.email),
            renderEmailTemplate(subject, { name: 'there' }),
            renderEmailTemplate(body, { name: 'there' })
          ),
        mailtoBccUrl:
          data.mailtoBccUrl ||
          buildMailtoBccFallbackUrl(
            selectedRecipients.map((r) => r.email),
            renderEmailTemplate(subject, { name: 'there' }),
            renderEmailTemplate(body, { name: 'there' })
          ),
      };

      setLastOutcome(outcome);

      const record: BulkEmailCampaignRecord = {
        id: createSafeId('cmp'),
        subject: subject.trim(),
        body: body.trim(),
        senderName: senderName.trim() || 'Rakib Hossain',
        replyTo: replyTo.trim(),
        provider: outcome.provider,
        totalCount: outcome.totalCount,
        sentCount: outcome.sentCount,
        failedCount: outcome.failedCount,
        results: outcome.results,
        createdAt: new Date().toLocaleString(),
      };
      await persistCampaign(record);
    } catch {
      setSendError('Unable to reach /api/bulk-email/send right now.');
    } finally {
      setSending(false);
    }
  };

  const handleCopyBcc = async () => {
    try {
      await navigator.clipboard.writeText(selectedRecipients.map((r) => r.email).join(', '));
      setCopiedBcc(true);
      setTimeout(() => setCopiedBcc(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleResendFailed = (campaign: BulkEmailCampaignRecord) => {
    const failed = campaign.results.filter((r) => r.status === 'failed' || r.status === 'pending_manual');
    if (failed.length === 0) return;
    setRecipients(
      failed.map((r, i) => ({
        id: `retry_${i}_${r.email}`,
        email: r.email,
        name: r.name || 'Client',
        source: 'manual',
        selected: true,
      }))
    );
    setSubject(campaign.subject);
    setBody(campaign.body);
    setSenderName(campaign.senderName);
    if (campaign.replyTo) setReplyTo(campaign.replyTo);
    setSubTab('compose');
  };

  const renderedPreviewSubject = renderEmailTemplate(subject, previewRecipient);
  const renderedPreviewBody = renderEmailTemplate(body, previewRecipient);

  return (
    <div className="space-y-5" data-testid="bulk-email-panel">
      {/* Header + Provider Status */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-lg font-bold text-slate-950 flex items-center gap-2">
            <Mail className="h-5 w-5 text-[#E21B70]" aria-hidden="true" />
            <span>Bulk Client Email System</span>
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            Import clients from inquiries or CSV, personalize each email with merge tags, and send individually in batches up to {MAX_BULK_RECIPIENTS_PER_BATCH}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchProviderStatus()}
          disabled={statusLoading}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] cursor-pointer"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${statusLoading ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Check Sender</span>
        </button>
      </div>

      {providerStatus && (
        <div
          className={`rounded-lg border px-4 py-2.5 text-xs leading-relaxed ${
            providerStatus.outboundReady && !providerStatus.keyWarning
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          {providerStatus.outboundReady ? (
            <p>
              <strong>Outbound Email Ready ({providerStatus.provider.toUpperCase()}):</strong>{' '}
              Each client receives an individual personalized email (other recipients stay hidden).
              {providerStatus.keyWarning ? ` Warning: ${providerStatus.keyWarning}` : ''}
            </p>
          ) : (
            <p>
              <strong>Gmail BCC Mode Active:</strong> Add{' '}
              <code className="font-mono font-bold">SMTP_USER</code> &amp;{' '}
              <code className="font-mono font-bold">SMTP_PASS</code> (or{' '}
              <code className="font-mono font-bold">BREVO_API_KEY</code> /{' '}
              <code className="font-mono font-bold">RESEND_API_KEY</code>) to enable automated
              personalized sending. Until then, you can still use{' '}
              <strong>1-Click Gmail BCC Compose</strong> right after preparing your message.
            </p>
          )}
        </div>
      )}

      {/* Sub Navigation Tabs */}
      <div
        role="tablist"
        aria-label="Bulk email workflow"
        className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-3"
      >
        {(
          [
            { id: 'recipients', label: `Recipients (${selectedRecipients.length}/${recipients.length})`, icon: Users },
            { id: 'compose', label: 'Compose & Send', icon: Send },
            { id: 'templates', label: `Templates (${allTemplates.length})`, icon: Sparkles },
            { id: 'history', label: `History (${campaigns.length})`, icon: History },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0f172a] text-[#ffffff]'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* SUBTAB 1: RECIPIENTS */}
      {subTab === 'recipients' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Import from Inquiries + CSV */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  1. Import From Inquiries Inbox ({inquiries.length})
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => importFromInquiries('all')}
                  className="rounded-md bg-[#E21B70] px-3 py-1.5 text-xs font-bold text-[#ffffff] hover:bg-[#C4145F] cursor-pointer"
                >
                  All Inquiries ({inquiries.length})
                </button>
                <button
                  type="button"
                  onClick={() => importFromInquiries('new')}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] cursor-pointer"
                >
                  New Only ({inquiries.filter((i) => i.status === 'new').length})
                </button>
                <button
                  type="button"
                  onClick={() => importFromInquiries('reviewed')}
                  className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] cursor-pointer"
                >
                  Reviewed ({inquiries.filter((i) => i.status === 'reviewed').length})
                </button>
              </div>

              <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-2">
                <label className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] cursor-pointer">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Upload CSV / TXT</span>
                  <input
                    type="file"
                    accept=".csv,.txt,text/csv,text/plain"
                    onChange={(e) => void handleCsvFileUpload(e)}
                    className="sr-only"
                  />
                </label>
                <span className="text-[11px] text-slate-500">
                  Columns: Name, Email, Service, Budget
                </span>
              </div>

              <div className="pt-2 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Client Name"
                  value={singleName}
                  onChange={(e) => setSingleName(e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="email"
                  placeholder="client@email.com"
                  value={singleEmail}
                  onChange={(e) => setSingleEmail(e.target.value)}
                  className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Service (opt)"
                    value={singleService}
                    onChange={(e) => setSingleService(e.target.value)}
                    className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddSingle}
                    aria-label="Add single client"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#0f172a] text-[#ffffff] hover:bg-[#E21B70] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>

            {/* Paste Bulk Emails */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2.5 flex flex-col">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
                2. Paste Bulk Emails or CSV Lines
              </p>
              <textarea
                rows={4}
                value={pasteInput}
                onChange={(e) => setPasteInput(e.target.value)}
                placeholder={'Alex Morgan <alex@company.com>\nSara Khan, sara@shop.com, WooCommerce, $180\nclient3@example.com, client4@example.com'}
                className="flex-1 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-mono leading-relaxed"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-500">
                  Duplicates are skipped automatically.
                </span>
                <button
                  type="button"
                  onClick={handleParsePaste}
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#0f172a] px-3.5 py-1.5 text-xs font-bold text-[#ffffff] hover:bg-[#E21B70] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Parse &amp; Add</span>
                </button>
              </div>
            </div>
          </div>

          {parseFeedback && (
            <div
              role="status"
              className={`flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold ${
                parseFeedback.type === 'success'
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                  : parseFeedback.type === 'warning'
                  ? 'border-amber-200 bg-amber-50 text-amber-900'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              {parseFeedback.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{parseFeedback.text}</span>
            </div>
          )}

          {/* Recipients Table */}
          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5">
              <div className="relative flex-1 min-w-[180px] max-w-xs">
                <Search
                  className="h-3.5 w-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  placeholder="Search clients..."
                  value={recipientSearch}
                  onChange={(e) => setRecipientSearch(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white pl-8 pr-2.5 py-1.5 text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setRecipients((prev) => prev.map((r) => ({ ...r, selected: true })))
                  }
                  className="rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#E21B70] cursor-pointer"
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setRecipients((prev) => prev.map((r) => ({ ...r, selected: false })))
                  }
                  className="rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#E21B70] cursor-pointer"
                >
                  Deselect
                </button>
                {recipients.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        triggerCsvDownload(
                          'rhportfolio-client-recipients.csv',
                          exportRecipientsToCsv(recipients)
                        )
                      }
                      className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#E21B70] cursor-pointer"
                    >
                      <FileSpreadsheet className="h-3 w-3" aria-hidden="true" />
                      <span>Export CSV</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecipients([])}
                      className="rounded border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                    >
                      Clear List
                    </button>
                  </>
                )}
              </div>
            </div>

            {filteredRecipients.length === 0 ? (
              <div className="p-8 text-center space-y-1.5">
                <Users className="h-7 w-7 mx-auto text-slate-400" aria-hidden="true" />
                <p className="text-sm font-semibold text-slate-800">No recipients added yet</p>
                <p className="text-xs text-slate-500">
                  Import clients from your Inquiries Inbox, paste emails above, or upload a CSV file.
                </p>
              </div>
            ) : (
              <div className="max-h-72 overflow-y-auto overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-3 py-2 w-10">Send</th>
                      <th className="px-3 py-2">Client</th>
                      <th className="px-3 py-2">Email</th>
                      <th className="px-3 py-2 hidden sm:table-cell">Service / Budget</th>
                      <th className="px-3 py-2">Source</th>
                      <th className="px-3 py-2 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRecipients.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50/80">
                        <td className="px-3 py-2">
                          <input
                            type="checkbox"
                            checked={r.selected}
                            aria-label={`Select ${r.email}`}
                            onChange={() =>
                              setRecipients((prev) =>
                                prev.map((item) =>
                                  item.id === r.id ? { ...item, selected: !item.selected } : item
                                )
                              )
                            }
                            className="h-4 w-4 accent-[#E21B70] cursor-pointer"
                          />
                        </td>
                        <td className="px-3 py-2 font-semibold text-slate-900 whitespace-nowrap">
                          {r.name}
                        </td>
                        <td className="px-3 py-2 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                          {r.email}
                        </td>
                        <td className="px-3 py-2 hidden sm:table-cell text-slate-600 truncate max-w-[200px]">
                          {[r.service, r.budget].filter(Boolean).join(' · ') || '—'}
                        </td>
                        <td className="px-3 py-2">
                          <span className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-slate-600">
                            {r.source}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <button
                            type="button"
                            aria-label={`Remove ${r.email}`}
                            onClick={() =>
                              setRecipients((prev) => prev.filter((item) => item.id !== r.id))
                            }
                            className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              disabled={selectedRecipients.length === 0}
              onClick={() => setSubTab('compose')}
              className="inline-flex items-center gap-2 rounded-md bg-[#E21B70] px-4 py-2 text-xs font-bold text-[#ffffff] hover:bg-[#C4145F] disabled:opacity-50 cursor-pointer"
            >
              <span>Continue to Compose ({selectedRecipients.length} selected)</span>
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* SUBTAB 2: COMPOSE & SEND */}
      {subTab === 'compose' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Editor Column */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <label className="text-xs font-bold text-slate-700 shrink-0">Template:</label>
                <select
                  value=""
                  onChange={(e) => {
                    const tpl = allTemplates.find((t) => t.id === e.target.value);
                    if (!tpl) return;
                    setSubject(tpl.subject);
                    setBody(tpl.body);
                  }}
                  className="min-w-0 flex-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="">Load a template...</option>
                  {allTemplates.map((t) => (
                    <option key={t.id} value={t.id}>
                      [{t.category}] {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => setShowSaveTemplateBox((prev) => !prev)}
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] cursor-pointer"
              >
                Save as Template
              </button>
            </div>

            {showSaveTemplateBox && (
              <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <input
                  type="text"
                  value={newTemplateName}
                  onChange={(e) => setNewTemplateName(e.target.value)}
                  placeholder="Template name (e.g. Monthly Hosting Offer)"
                  className="flex-1 min-w-[180px] rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  disabled={savingTemplate}
                  onClick={() => void handleSaveTemplate()}
                  className="rounded-md bg-[#0f172a] px-3 py-1.5 text-xs font-bold text-[#ffffff] hover:bg-[#E21B70] disabled:opacity-50 cursor-pointer"
                >
                  {savingTemplate ? 'Saving...' : 'Save'}
                </button>
              </div>
            )}

            {templateNotice && (
              <p className="text-xs font-semibold text-emerald-700">{templateNotice}</p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Sender Name</label>
                <input
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Reply-To Email</label>
                <input
                  type="email"
                  value={replyTo}
                  onChange={(e) => setReplyTo(e.target.value)}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email Subject <span className="font-normal text-slate-500">(supports merge tags)</span>
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                maxLength={180}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium"
              />
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label className="text-xs font-bold text-slate-700">Message Body</label>
                <div className="flex flex-wrap gap-1">
                  {MERGE_TAGS.map((tag) => (
                    <button
                      key={tag.token}
                      type="button"
                      onClick={() => insertMergeTag(tag.token)}
                      title={`Insert ${tag.label}`}
                      className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70] cursor-pointer"
                    >
                      {tag.token}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={9}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={8000}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2.5 text-xs sm:text-sm leading-relaxed"
              />
            </div>

            {sendError && (
              <div className="flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{sendError}</span>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="text-xs text-slate-700">
                <strong>{selectedRecipients.length}</strong> client(s) selected
                {selectedRecipients.length > MAX_BULK_RECIPIENTS_PER_BATCH && (
                  <span className="ml-1.5 font-bold text-rose-600">
                    (Max {MAX_BULK_RECIPIENTS_PER_BATCH} per batch)
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {confirmingSend && (
                  <button
                    type="button"
                    onClick={() => setConfirmingSend(false)}
                    className="rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="button"
                  disabled={sending || selectedRecipients.length === 0}
                  onClick={() => void handleSendBulk()}
                  data-testid="bulk-email-send-btn"
                  className="inline-flex items-center gap-2 rounded-md bg-[#E21B70] px-4 py-2 text-xs font-bold text-[#ffffff] hover:bg-[#C4145F] disabled:opacity-50 cursor-pointer"
                >
                  {sending ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      <span>Sending Batch...</span>
                    </>
                  ) : confirmingSend ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Confirm Send to {selectedRecipients.length}</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Send Bulk Email ({selectedRecipients.length})</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Outcome & Fallback Card */}
            {lastOutcome && (
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-slate-950">
                      {lastOutcome.configured
                        ? `Batch Complete: ${lastOutcome.sentCount} Sent, ${lastOutcome.failedCount} Failed`
                        : `Ready for Manual Gmail BCC (${lastOutcome.totalCount} Clients)`}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Provider: {lastOutcome.provider.toUpperCase()}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <a
                      href={lastOutcome.gmailBccUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-md bg-[#E21B70] px-2.5 py-1.5 text-[11px] font-bold text-[#ffffff] hover:bg-[#C4145F]"
                    >
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      <span>Open Gmail (BCC)</span>
                    </a>
                    <a
                      href={lastOutcome.mailtoBccUrl}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#E21B70]"
                    >
                      <Mail className="h-3 w-3" aria-hidden="true" />
                      <span>Mail App</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => void handleCopyBcc()}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#E21B70] cursor-pointer"
                    >
                      {copiedBcc ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedBcc ? 'Copied' : 'Copy BCC'}</span>
                    </button>
                  </div>
                </div>

                <div className="max-h-44 overflow-y-auto divide-y divide-slate-100 border border-slate-100 rounded-md">
                  {lastOutcome.results.map((res) => (
                    <div key={res.email} className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs">
                      <span className="truncate font-mono text-[11px] text-slate-700">
                        {res.name} &lt;{res.email}&gt;
                      </span>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                          res.status === 'sent'
                            ? 'bg-emerald-100 text-emerald-800'
                            : res.status === 'failed'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {res.status === 'pending_manual' ? 'BCC Ready' : res.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Live Personalized Preview Column */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Live Personalized Preview
              </p>
              {selectedRecipients.length > 1 && (
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewIdx((i) =>
                        i === 0 ? selectedRecipients.length - 1 : i - 1
                      )
                    }
                    className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-semibold cursor-pointer"
                  >
                    Prev
                  </button>
                  <span className="text-[11px] text-slate-500">
                    {Math.min(previewIdx, selectedRecipients.length - 1) + 1}/
                    {selectedRecipients.length}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewIdx((i) => (i + 1) % selectedRecipients.length)
                    }
                    className="rounded border border-slate-300 bg-white px-2 py-0.5 text-[11px] font-semibold cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-100 p-3">
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-[#ffffff] shadow-sm">
                <div className="bg-[#0f172a] px-4 py-3.5 border-b-2 border-[#E21B70]">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#ff7ab3]">
                    {senderName || 'Rakib Hossain'} · RHportfolio
                  </p>
                  <p className="mt-1 text-sm font-bold leading-snug text-[#ffffff]">
                    {renderedPreviewSubject || '(No subject)'}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-300 truncate">
                    To: {previewRecipient.email}
                  </p>
                </div>
                <div className="px-4 py-4 text-xs leading-relaxed text-[#1e293b] whitespace-pre-line max-h-[340px] overflow-y-auto">
                  {renderedPreviewBody || '(Write your email message to preview)'}
                </div>
                <div className="bg-[#f8fafc] border-t border-slate-200 px-4 py-2.5 text-[11px] text-[#64748b]">
                  Reply directly to <strong className="text-[#E21B70]">{replyTo}</strong>
                </div>
              </div>
            </div>

            {/* Quick Fallback Actions Always Accessible */}
            {selectedRecipients.length > 0 && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-2">
                <p className="text-[11px] font-bold text-slate-700">Quick Manual BCC Actions</p>
                <div className="flex flex-wrap gap-1.5">
                  <a
                    href={buildGmailBccFallbackUrl(
                      selectedRecipients.map((r) => r.email),
                      renderedPreviewSubject,
                      renderedPreviewBody
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#E21B70] hover:text-[#E21B70]"
                  >
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    <span>Gmail BCC</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => void handleCopyBcc()}
                    className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#E21B70] cursor-pointer"
                  >
                    {copiedBcc ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedBcc ? 'Copied List' : 'Copy BCC List'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 3: TEMPLATES */}
      {subTab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allTemplates.map((tpl) => (
            <div
              key={tpl.id}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-col justify-between gap-3"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-[#E21B70]/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[#C4145F]">
                    {tpl.category}
                  </span>
                  {!tpl.isBuiltIn && (
                    <button
                      type="button"
                      aria-label={`Delete template ${tpl.name}`}
                      onClick={() => void handleDeleteTemplate(tpl.id)}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
                <h4 className="font-display text-sm font-bold text-slate-950">{tpl.name}</h4>
                <p className="text-xs font-semibold text-slate-700 truncate">
                  Subject: {tpl.subject}
                </p>
                <p className="text-xs text-slate-600 line-clamp-3 whitespace-pre-line">
                  {tpl.body}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSubject(tpl.subject);
                  setBody(tpl.body);
                  setSubTab('compose');
                }}
                className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#0f172a] px-3 py-2 text-xs font-bold text-[#ffffff] hover:bg-[#E21B70] cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Use Template</span>
              </button>
            </div>
          ))}
        </div>
      )}

      {/* SUBTAB 4: CAMPAIGN HISTORY */}
      {subTab === 'history' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Sent Campaign Log ({campaigns.length})
            </p>
            <button
              type="button"
              onClick={() => void loadCampaignHistory()}
              disabled={loadingHistory}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-[#E21B70] cursor-pointer"
            >
              <RefreshCw className={`h-3 w-3 ${loadingHistory ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>

          {loadingHistory ? (
            <p className="text-xs text-slate-500 py-8 text-center">Loading campaign history...</p>
          ) : campaigns.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center space-y-1.5">
              <History className="h-7 w-7 mx-auto text-slate-400" aria-hidden="true" />
              <p className="text-sm font-semibold text-slate-800">No bulk campaigns sent yet</p>
              <p className="text-xs text-slate-500">
                Every batch you send or prepare for Gmail BCC is logged here with delivery stats.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {campaigns.map((camp) => {
                const expanded = expandedCampaignId === camp.id;
                const retryable = camp.results.filter((r) => r.status !== 'sent').length;
                return (
                  <div
                    key={camp.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden"
                  >
                    <div className="p-4 flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-sm font-bold text-slate-950 truncate">{camp.subject}</p>
                        <p className="text-[11px] text-slate-600">
                          {camp.createdAt} · Provider: <strong>{camp.provider.toUpperCase()}</strong> ·{' '}
                          <span className="text-emerald-700 font-semibold">{camp.sentCount} sent</span>
                          {camp.failedCount > 0 && (
                            <span className="text-rose-700 font-semibold">
                              {' '}· {camp.failedCount} failed
                            </span>
                          )}{' '}
                          / {camp.totalCount} total
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {retryable > 0 && (
                          <button
                            type="button"
                            onClick={() => handleResendFailed(camp)}
                            className="rounded border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
                          >
                            Retry ({retryable})
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            triggerCsvDownload(
                              `campaign-${camp.id}.csv`,
                              formatCampaignReportCsv(camp)
                            )
                          }
                          className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#E21B70] cursor-pointer"
                        >
                          <Download className="h-3 w-3" aria-hidden="true" />
                          <span>CSV</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCampaignId(expanded ? null : camp.id)
                          }
                          className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 cursor-pointer"
                        >
                          {expanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
                          <span>Details</span>
                        </button>
                        <button
                          type="button"
                          aria-label="Delete campaign log"
                          onClick={() => void handleDeleteCampaign(camp.id)}
                          className="inline-flex h-7 w-7 items-center justify-center rounded border border-slate-200 bg-white text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {expanded && (
                      <div className="border-t border-slate-200 bg-white p-3 space-y-2">
                        <div className="max-h-48 overflow-y-auto divide-y divide-slate-100">
                          {camp.results.map((r, idx) => (
                            <div
                              key={`${r.email}_${idx}`}
                              className="flex items-center justify-between gap-2 py-1.5 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="font-mono text-[11px] text-slate-800 truncate">
                                  {r.name} &lt;{r.email}&gt;
                                </p>
                                {r.error && (
                                  <p className="text-[10px] text-rose-600 truncate">{r.error}</p>
                                )}
                              </div>
                              <span
                                className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                  r.status === 'sent'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : r.status === 'failed'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {r.status === 'pending_manual' ? 'BCC Ready' : r.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
