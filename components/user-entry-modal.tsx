'use client';

import { useEffect, useState } from 'react';
import {
  OWNER_GMAIL_STORAGE_KEY,
  buildGmailComposeUrl,
  exportToCSV,
  getStoredEmailJsConfig,
  getStoredOwnerGmail,
  hasCompleteEmailJsConfig,
  sendEmailViaEmailJs,
} from '@/lib/utils';
import { format } from 'date-fns';
import { CheckCircle2, ExternalLink, Mail, UserPlus, Users, X } from 'lucide-react';

export type AppUser = {
  id: string;
  name: string;
  email: string;
  enteredAt: string;
  notifiedOwner: boolean;
};

type UserEntryModalProps = {
  isOpen: boolean;
  canClose: boolean;
  currentUser: AppUser | null;
  userHistory: AppUser[];
  onClose: () => void;
  onUserRegistered: (user: AppUser) => void;
  onMarkUserNotified: (userId: string) => void;
  onNotify: (text: string, tone?: 'success' | 'info') => void;
};

export function UserEntryModal({
  isOpen,
  canClose,
  currentUser,
  userHistory,
  onClose,
  onUserRegistered,
  onMarkUserNotified,
  onNotify,
}: UserEntryModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [ownerGmail, setOwnerGmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showOwnerSetting, setShowOwnerSetting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setName('');
    setEmail('');
    setError(null);
    setOwnerGmail(getStoredOwnerGmail());

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && canClose) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, canClose, onClose]);

  if (!isOpen) return null;

  const saveOwnerGmail = (value: string) => {
    setOwnerGmail(value);
    try {
      if (value.trim()) {
        localStorage.setItem(OWNER_GMAIL_STORAGE_KEY, value.trim());
      } else {
        localStorage.removeItem(OWNER_GMAIL_STORAGE_KEY);
      }
    } catch {
      // Ignore storage access errors.
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName) {
      setError('Please enter your name.');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Please enter a valid email or Gmail address.');
      return;
    }

    setError(null);
    setIsSubmitting(true);

    const enteredAt = new Date().toISOString();
    const newUser: AppUser = {
      id:
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `usr-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      enteredAt,
      notifiedOwner: false,
    };

    const cfg = getStoredEmailJsConfig();
    const targetOwner = ownerGmail.trim() || getStoredOwnerGmail();
    const csvRow = exportToCSV([
      {
        Name: cleanName,
        Email: cleanEmail,
        EnteredAt: format(new Date(enteredAt), 'yyyy-MM-dd HH:mm:ss'),
      },
    ]);

    if (hasCompleteEmailJsConfig(cfg) && targetOwner) {
      try {
        await sendEmailViaEmailJs({
          config: cfg,
          toEmail: targetOwner,
          subject: `New User Entered: ${cleanName}`,
          message: [
            'A new user entered Student Expense Tracker:',
            `Name: ${cleanName}`,
            `Email: ${cleanEmail}`,
            `Time: ${format(new Date(enteredAt), 'MMM dd, yyyy hh:mm a')}`,
            '',
            'CSV Record:',
            csvRow,
          ].join('\n'),
          csvData: csvRow,
          filename: `new-user-${format(new Date(enteredAt), 'yyyy-MM-dd')}.csv`,
        });
        newUser.notifiedOwner = true;
        onUserRegistered(newUser);
        onNotify(`New user "${cleanName}" entered & saved to ${targetOwner}`);
        setIsSubmitting(false);
        onClose();
        return;
      } catch {
        // Record locally even if network/EmailJS failed.
      }
    }

    onUserRegistered(newUser);
    onNotify(`New user entered: ${cleanName} (${cleanEmail})`, 'info');
    setIsSubmitting(false);
    onClose();
  };

  const handleSaveUsersToGmail = async () => {
    if (userHistory.length === 0) return;
    const targetOwner = ownerGmail.trim() || getStoredOwnerGmail();
    const csvData = exportToCSV(
      userHistory.map((u) => ({
        Name: u.name,
        Email: u.email,
        EnteredAt: format(new Date(u.enteredAt), 'yyyy-MM-dd HH:mm:ss'),
      }))
    );

    const subject = `Student Expense Tracker — User Entries (${userHistory.length})`;
    const message = [
      'New User Entries Log:',
      ...userHistory.map(
        (u) => `- ${u.name} (${u.email}) — ${format(new Date(u.enteredAt), 'MMM dd, yyyy hh:mm a')}`
      ),
      '',
      'CSV Data:',
      csvData,
    ].join('\n');

    const cfg = getStoredEmailJsConfig();
    if (hasCompleteEmailJsConfig(cfg) && targetOwner) {
      try {
        await sendEmailViaEmailJs({
          config: cfg,
          toEmail: targetOwner,
          subject,
          message,
          csvData,
          filename: `users-${format(new Date(), 'yyyy-MM-dd')}.csv`,
        });
        userHistory.forEach((u) => {
          if (!u.notifiedOwner) onMarkUserNotified(u.id);
        });
        onNotify(`Saved ${userHistory.length} user record(s) to ${targetOwner}`);
        return;
      } catch {
        // Fall through to Gmail compose.
      }
    }

    const gmailUrl = buildGmailComposeUrl({
      to: targetOwner,
      subject,
      body: message,
    });
    window.open(gmailUrl, '_blank', 'noopener,noreferrer');
    userHistory.forEach((u) => {
      if (!u.notifiedOwner) onMarkUserNotified(u.id);
    });
    onNotify('Opened Gmail to save user entries');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn"
      onClick={() => {
        if (canClose) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-entry-title"
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/60 text-primary-600 dark:text-primary-300">
              <UserPlus className="h-5 w-5" />
            </div>
            <div>
              <h2 id="user-entry-title" className="text-lg font-semibold text-gray-900 dark:text-white">
                {currentUser ? 'User Profile & Notifications' : 'Welcome! Enter Your Details'}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {currentUser
                  ? `Signed in as ${currentUser.name}`
                  : 'Enter your name & Gmail to start tracking expenses'}
              </p>
            </div>
          </div>
          {canClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close user entry modal"
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        <div className="p-6 space-y-5">
          <form onSubmit={handleSubmit} className="space-y-3.5">
            {error && (
              <div
                role="alert"
                className="px-3 py-2 rounded-xl bg-danger-50 dark:bg-danger-900/40 border border-danger-200 dark:border-danger-800 text-xs text-danger-700 dark:text-danger-200"
              >
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="user-name"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Your Name
              </label>
              <input
                id="user-name"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Aditya"
                className="w-full px-3.5 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div>
              <label
                htmlFor="user-email"
                className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
              >
                Your Gmail / Email
              </label>
              <input
                id="user-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="student@gmail.com"
                className="w-full px-3.5 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowOwnerSetting((prev) => !prev)}
                className="w-full px-3.5 py-2 flex items-center justify-between text-xs font-medium bg-gray-50 dark:bg-gray-900/40 text-gray-700 dark:text-gray-300"
              >
                <span>Owner Notification Gmail {ownerGmail ? `(${ownerGmail})` : '(Optional)'}</span>
                <span className="text-primary-600 dark:text-primary-400">
                  {showOwnerSetting ? 'Hide' : 'Edit'}
                </span>
              </button>
              {showOwnerSetting && (
                <div className="p-3 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 space-y-1.5">
                  <input
                    type="email"
                    value={ownerGmail}
                    onChange={(e) => saveOwnerGmail(e.target.value)}
                    placeholder="your-owner-gmail@gmail.com"
                    aria-label="Owner notification Gmail"
                    className="w-full px-3 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">
                    When EmailJS is configured (in Send to Gmail or env vars), new user entries automatically email this Gmail.
                  </p>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50 transition-colors text-sm font-semibold shadow-sm"
            >
              <UserPlus className="h-4 w-4" />
              {isSubmitting ? 'Saving...' : currentUser ? 'Register / Switch User' : 'Start Tracking'}
            </button>
          </form>

          {userHistory.length > 0 && (
            <div className="pt-4 border-t border-gray-100 dark:border-gray-700 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  <Users className="h-3.5 w-3.5" />
                  Entered Users ({userHistory.length})
                </span>
                <button
                  type="button"
                  onClick={handleSaveUsersToGmail}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-xs font-medium transition-colors"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Save to Gmail
                  {!hasCompleteEmailJsConfig(getStoredEmailJsConfig()) && (
                    <ExternalLink className="h-3 w-3 opacity-75" />
                  )}
                </button>
              </div>
              <div className="max-h-36 overflow-y-auto space-y-1.5">
                {userHistory.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-gray-50 dark:bg-gray-900/50 border border-gray-200/70 dark:border-gray-700 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white truncate">{u.name}</p>
                      <p className="text-gray-500 dark:text-gray-400 truncate">{u.email}</p>
                    </div>
                    <span
                      className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        u.notifiedOwner
                          ? 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300'
                          : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                      }`}
                    >
                      {u.notifiedOwner && <CheckCircle2 className="h-3 w-3" />}
                      {u.notifiedOwner ? 'Saved' : 'Local'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
