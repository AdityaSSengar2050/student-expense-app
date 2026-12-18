'use client';

import { useEffect, useMemo, useState } from 'react';
import { Expense } from './expense-context';
import {
  EmailJsConfig,
  buildExpenseEmailBody,
  buildExpensesCsv,
  buildGmailComposeUrl,
  formatCurrency,
  sendCsvViaEmailJs,
  triggerCsvDownload,
} from '@/lib/utils';
import { format } from 'date-fns';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  Send,
  Settings2,
  Share2,
  X,
} from 'lucide-react';

const RECIPIENT_STORAGE_KEY = 'student_gmail_recipient';
const EMAILJS_STORAGE_KEY = 'student_emailjs_config';

const ENV_EMAILJS_CONFIG: EmailJsConfig = {
  serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || '',
  templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || '',
  publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || '',
};

function hasCompleteConfig(cfg: EmailJsConfig): boolean {
  return Boolean(cfg.serviceId.trim() && cfg.templateId.trim() && cfg.publicKey.trim());
}

type GmailExportModalProps = {
  isOpen: boolean;
  onClose: () => void;
  allExpenses: Expense[];
  filteredExpenses: Expense[];
  hasActiveFilters: boolean;
  onNotify: (text: string, tone?: 'success' | 'info') => void;
};

export function GmailExportModal({
  isOpen,
  onClose,
  allExpenses,
  filteredExpenses,
  hasActiveFilters,
  onNotify,
}: GmailExportModalProps) {
  const [recipient, setRecipient] = useState('');
  const [scope, setScope] = useState<'filtered' | 'all'>('all');
  const [includeCsvInBody, setIncludeCsvInBody] = useState(true);
  const [canShareFile, setCanShareFile] = useState(false);
  const [showDirectSettings, setShowDirectSettings] = useState(false);
  const [config, setConfig] = useState<EmailJsConfig>(ENV_EMAILJS_CONFIG);
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedRecipient = localStorage.getItem(RECIPIENT_STORAGE_KEY);
      if (savedRecipient) setRecipient(savedRecipient);

      if (!hasCompleteConfig(ENV_EMAILJS_CONFIG)) {
        const savedCfg = localStorage.getItem(EMAILJS_STORAGE_KEY);
        if (savedCfg) {
          const parsed = JSON.parse(savedCfg) as Partial<EmailJsConfig>;
          setConfig({
            serviceId: parsed.serviceId || '',
            templateId: parsed.templateId || '',
            publicKey: parsed.publicKey || '',
          });
        }
      }
    } catch {
      // Ignore storage access errors.
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    setScope(hasActiveFilters && filteredExpenses.length > 0 ? 'filtered' : 'all');
    setSendError(null);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, hasActiveFilters, filteredExpenses.length, onClose]);

  const targetExpenses = scope === 'filtered' ? filteredExpenses : allExpenses;
  const csvContent = useMemo(() => buildExpensesCsv(targetExpenses), [targetExpenses]);
  const filename = `expenses-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  const totalAmount = targetExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const directSendReady = hasCompleteConfig(config);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.canShare || !csvContent) {
      setCanShareFile(false);
      return;
    }
    try {
      const file = new File([csvContent], filename, { type: 'text/csv' });
      setCanShareFile(navigator.canShare({ files: [file] }));
    } catch {
      setCanShareFile(false);
    }
  }, [csvContent, filename]);

  if (!isOpen) return null;

  const persistRecipient = (email: string) => {
    try {
      if (email.trim()) {
        localStorage.setItem(RECIPIENT_STORAGE_KEY, email.trim());
      } else {
        localStorage.removeItem(RECIPIENT_STORAGE_KEY);
      }
    } catch {
      // Ignore storage access errors.
    }
  };

  const saveDirectConfig = (next: EmailJsConfig) => {
    setConfig(next);
    try {
      if (hasCompleteConfig(next)) {
        localStorage.setItem(EMAILJS_STORAGE_KEY, JSON.stringify(next));
      } else {
        localStorage.removeItem(EMAILJS_STORAGE_KEY);
      }
    } catch {
      // Ignore storage access errors.
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (targetExpenses.length === 0) return;

    const cleanRecipient = recipient.trim();
    if (!cleanRecipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanRecipient)) {
      setSendError('Please enter a valid recipient Gmail or email address.');
      return;
    }

    setSendError(null);
    persistRecipient(cleanRecipient);

    const subject = `Student Expense Report (${format(new Date(), 'MMM dd, yyyy')})`;
    const body = buildExpenseEmailBody(targetExpenses, csvContent, includeCsvInBody);

    if (directSendReady) {
      setIsSending(true);
      try {
        await sendCsvViaEmailJs({
          config,
          toEmail: cleanRecipient,
          subject,
          message: body,
          csvData: csvContent,
          filename,
        });
        onNotify(`Sent CSV report directly to ${cleanRecipient}`);
        onClose();
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to send email';
        setSendError(`Direct send failed: ${message}. You can use "Open in Gmail" below.`);
      } finally {
        setIsSending(false);
      }
      return;
    }

    openGmailFallback(cleanRecipient, subject, body);
  };

  const openGmailFallback = (cleanRecipient: string, subject: string, body: string) => {
    triggerCsvDownload(csvContent, filename);
    const gmailUrl = buildGmailComposeUrl({
      to: cleanRecipient,
      subject,
      body,
    });
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    onNotify(`Downloaded ${filename} and opened Gmail for ${cleanRecipient}`);
    onClose();
  };

  const handleOpenGmailClick = () => {
    if (targetExpenses.length === 0) return;
    const cleanRecipient = recipient.trim();
    persistRecipient(cleanRecipient);
    const subject = `Student Expense Report (${format(new Date(), 'MMM dd, yyyy')})`;
    const body = buildExpenseEmailBody(targetExpenses, csvContent, includeCsvInBody);
    openGmailFallback(cleanRecipient, subject, body);
  };

  const handleCopyCsv = async () => {
    if (!csvContent) return;
    try {
      await navigator.clipboard.writeText(csvContent);
      onNotify('CSV copied to clipboard');
    } catch {
      onNotify('Could not copy automatically — please download the CSV instead', 'info');
    }
  };

  const handleShareFile = async () => {
    if (!csvContent || !navigator.share) return;
    try {
      const file = new File([csvContent], filename, { type: 'text/csv' });
      await navigator.share({
        title: `Student Expense Report (${format(new Date(), 'MMM dd, yyyy')})`,
        text: `Expense report (${targetExpenses.length} items, total ${formatCurrency(totalAmount)})`,
        files: [file],
      });
      onNotify('Shared CSV file');
      onClose();
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        onNotify('Share canceled or unavailable', 'info');
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gmail-modal-title"
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-100 dark:bg-emerald-900/60 text-emerald-600 dark:text-emerald-300">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h2 id="gmail-modal-title" className="text-lg font-semibold text-gray-900 dark:text-white">
                Send CSV to Gmail
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {directSendReady
                  ? 'Instant direct send is enabled'
                  : 'Enter recipient Gmail to send your CSV report'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Gmail export modal"
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSend} className="p-6 space-y-4">
          {/* Summary Banner */}
          <div className="rounded-xl bg-gray-50 dark:bg-gray-900/60 border border-gray-200 dark:border-gray-700 p-3.5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                Report Summary
              </p>
              <p className="text-sm font-semibold text-gray-900 dark:text-white mt-0.5">
                {targetExpenses.length} {targetExpenses.length === 1 ? 'expense' : 'expenses'} •{' '}
                {formatCurrency(totalAmount)}
              </p>
            </div>
            <span className="text-xs font-mono px-2 py-1 rounded bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300">
              {filename}
            </span>
          </div>

          {hasActiveFilters && (
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-gray-300 mb-1.5">
                Which expenses to include
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setScope('filtered')}
                  disabled={filteredExpenses.length === 0}
                  className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                    scope === 'filtered'
                      ? 'bg-primary-50 dark:bg-primary-900/40 border-primary-500 text-primary-700 dark:text-primary-200'
                      : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                  } disabled:opacity-40`}
                >
                  Filtered ({filteredExpenses.length})
                </button>
                <button
                  type="button"
                  onClick={() => setScope('all')}
                  className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                    scope === 'all'
                      ? 'bg-primary-50 dark:bg-primary-900/40 border-primary-500 text-primary-700 dark:text-primary-200'
                      : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  All ({allExpenses.length})
                </button>
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="gmail-recipient"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              Recipient Gmail Address
            </label>
            <input
              id="gmail-recipient"
              type="email"
              required
              value={recipient}
              onChange={(e) => {
                setRecipient(e.target.value);
                if (sendError) setSendError(null);
              }}
              placeholder="recipient@gmail.com"
              className="w-full px-3.5 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>

          {sendError && (
            <div
              role="alert"
              className="px-3 py-2 rounded-xl bg-danger-50 dark:bg-danger-900/40 border border-danger-200 dark:border-danger-800 text-xs text-danger-700 dark:text-danger-200"
            >
              {sendError}
            </div>
          )}

          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={includeCsvInBody}
              onChange={(e) => setIncludeCsvInBody(e.target.checked)}
              className="mt-0.5 rounded border-gray-300 text-primary-500 focus:ring-primary-500"
            />
            <span className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
              Include CSV rows in the email message body
            </span>
          </label>

          {/* Direct Send Setup (Optional EmailJS) */}
          <div className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <button
              type="button"
              onClick={() => setShowDirectSettings((prev) => !prev)}
              className="w-full px-3.5 py-2.5 flex items-center justify-between text-xs font-medium bg-gray-50 dark:bg-gray-900/40 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/60 transition-colors"
            >
              <span className="inline-flex items-center gap-1.5">
                {directSendReady ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Settings2 className="h-3.5 w-3.5 text-gray-400" />
                )}
                {directSendReady
                  ? 'Direct Send Configured (EmailJS)'
                  : 'Enable 1-Click Direct Send (Optional EmailJS)'}
              </span>
              <span className="text-primary-600 dark:text-primary-400">
                {showDirectSettings ? 'Hide' : 'Configure'}
              </span>
            </button>

            {showDirectSettings && (
              <div className="p-3.5 space-y-2.5 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                  Paste your free EmailJS keys (with template params{' '}
                  <code className="font-mono">to_email</code>,{' '}
                  <code className="font-mono">subject</code>,{' '}
                  <code className="font-mono">message</code>,{' '}
                  <code className="font-mono">csv_data</code>) to send emails directly without opening Gmail Compose.
                </p>
                <input
                  type="text"
                  value={config.serviceId}
                  onChange={(e) => saveDirectConfig({ ...config, serviceId: e.target.value })}
                  placeholder="EmailJS Service ID (e.g. service_xxx)"
                  className="w-full px-3 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <input
                  type="text"
                  value={config.templateId}
                  onChange={(e) => saveDirectConfig({ ...config, templateId: e.target.value })}
                  placeholder="EmailJS Template ID (e.g. template_xxx)"
                  className="w-full px-3 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <input
                  type="text"
                  value={config.publicKey}
                  onChange={(e) => saveDirectConfig({ ...config, publicKey: e.target.value })}
                  placeholder="EmailJS Public Key"
                  className="w-full px-3 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            )}
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="submit"
              disabled={targetExpenses.length === 0 || isSending}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-semibold shadow-sm"
            >
              {isSending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending to {recipient}...
                </>
              ) : directSendReady ? (
                <>
                  <Send className="h-4 w-4" />
                  Send Directly to Recipient
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Send via Gmail
                  <ExternalLink className="h-3.5 w-3.5 opacity-80" />
                </>
              )}
            </button>

            {directSendReady && (
              <button
                type="button"
                onClick={handleOpenGmailClick}
                disabled={targetExpenses.length === 0}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-primary-50 dark:bg-primary-900/40 text-primary-700 dark:text-primary-200 hover:bg-primary-100 dark:hover:bg-primary-900/60 transition-colors text-xs font-medium"
              >
                Download CSV &amp; Open in Gmail Instead
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            )}

            <div className={`grid gap-2 ${canShareFile ? 'grid-cols-2' : 'grid-cols-1'}`}>
              <button
                type="button"
                onClick={handleCopyCsv}
                disabled={targetExpenses.length === 0}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-xs font-medium"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy CSV Text
              </button>
              {canShareFile && (
                <button
                  type="button"
                  onClick={handleShareFile}
                  disabled={targetExpenses.length === 0}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-xs font-medium"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Share CSV File
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
