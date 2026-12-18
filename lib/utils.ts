import { format, parseISO, isValid } from 'date-fns';

export const EXPENSE_CATEGORIES = [
  'Food',
  'Transport',
  'Books',
  'Entertainment',
  'Other',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export type QuickPreset = {
  label: string;
  description: string;
  amount: string;
  category: ExpenseCategory;
};

export const QUICK_EXPENSE_PRESETS: QuickPreset[] = [
  { label: '☕ Coffee', description: 'Campus Coffee', amount: '40', category: 'Food' },
  { label: '🍱 Lunch', description: 'Cafeteria Lunch', amount: '120', category: 'Food' },
  { label: '🚌 Transit', description: 'Bus / Metro Ticket', amount: '30', category: 'Transport' },
  { label: '📘 Study', description: 'Textbook / Notes', amount: '250', category: 'Books' },
];

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
}

/** Extract a local-safe yyyy-MM-dd date key from either yyyy-MM-dd or ISO strings. */
export function toDateKey(dateString: string): string {
  if (/^\d{4}-\d{2}-\d{2}/.test(dateString)) {
    return dateString.slice(0, 10);
  }
  const parsed = new Date(dateString);
  if (!isValid(parsed)) {
    return format(new Date(), 'yyyy-MM-dd');
  }
  return format(parsed, 'yyyy-MM-dd');
}

export function formatDate(dateString: string): string {
  const key = toDateKey(dateString);
  const parsed = parseISO(key);
  if (!isValid(parsed)) return dateString;
  return format(parsed, 'MMM dd, yyyy');
}

export function formatDateForInput(dateString: string): string {
  return toDateKey(dateString);
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    Food: 'bg-orange-100 dark:bg-orange-900/60 text-orange-800 dark:text-orange-200',
    Transport: 'bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200',
    Books: 'bg-green-100 dark:bg-green-900/60 text-green-800 dark:text-green-200',
    Entertainment: 'bg-purple-100 dark:bg-purple-900/60 text-purple-800 dark:text-purple-200',
    Other: 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200',
  };
  return colors[category] || colors.Other;
}

export function getCategoryBarColor(category: string): string {
  const colors: Record<string, string> = {
    Food: 'bg-orange-500',
    Transport: 'bg-blue-500',
    Books: 'bg-emerald-500',
    Entertainment: 'bg-purple-500',
    Other: 'bg-gray-500',
  };
  return colors[category] || colors.Other;
}

export function getCategoryIcon(category: string): string {
  const icons: Record<string, string> = {
    Food: '🍽️',
    Transport: '🚗',
    Books: '📚',
    Entertainment: '🎬',
    Other: '💰',
  };
  return icons[category] || icons.Other;
}

export function calculatePercentage(value: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((value / total) * 100);
}

export function truncateDescription(description: string, maxLength: number = 30): string {
  if (description.length <= maxLength) return description;
  return description.slice(0, maxLength) + '...';
}

export function exportToCSV(data: Array<Record<string, unknown>>): string {
  if (data.length === 0) return '';

  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map((row) =>
      headers
        .map((header) => {
          const value = row[header] ?? '';
          return `"${String(value).replace(/"/g, '""')}"`;
        })
        .join(',')
    ),
  ];

  return csvRows.join('\n');
}

export type ExpenseLike = {
  description: string;
  amount: number;
  category: string;
  date: string;
};

export function buildExpensesCsv(expenses: ExpenseLike[]): string {
  return exportToCSV(
    expenses.map((exp) => ({
      Description: exp.description,
      Amount: exp.amount.toFixed(2),
      Category: exp.category,
      Date: toDateKey(exp.date),
    }))
  );
}

export function triggerCsvDownload(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildExpenseEmailBody(
  expenses: ExpenseLike[],
  csvContent: string,
  includeCsvInBody: boolean
): string {
  const total = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const byCategory = expenses.reduce<Record<string, number>>((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {});

  const categoryLines = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([cat, amt]) => `- ${cat}: ${formatCurrency(amt)}`);

  const parts = [
    'Student Expense Tracker Report',
    `Generated: ${format(new Date(), 'MMM dd, yyyy')}`,
    `Expenses: ${expenses.length}`,
    `Total Spent: ${formatCurrency(total)}`,
    '',
    'Category Breakdown:',
    ...(categoryLines.length > 0 ? categoryLines : ['- None']),
  ];

  if (includeCsvInBody && csvContent) {
    // Keep URL length within safe browser/Gmail limits.
    const maxCsvChars = 1200;
    const trimmedCsv =
      csvContent.length > maxCsvChars
        ? `${csvContent.slice(0, maxCsvChars)}\n... (truncated - attach downloaded CSV file for full rows)`
        : csvContent;
    parts.push('', 'CSV Data:', trimmedCsv);
  }

  parts.push('', 'Note: Attach the downloaded .csv file if needed.');
  return parts.join('\n');
}

export function buildGmailComposeUrl(params: {
  to: string;
  subject: string;
  body: string;
}): string {
  const search = new URLSearchParams({
    view: 'cm',
    fs: '1',
    su: params.subject,
    body: params.body,
  });
  if (params.to.trim()) {
    search.set('to', params.to.trim());
  }
  return `https://mail.google.com/mail/?${search.toString()}`;
}

export type EmailJsConfig = {
  serviceId: string;
  templateId: string;
  publicKey: string;
};

export const EMAILJS_STORAGE_KEY = 'student_emailjs_config';
export const OWNER_GMAIL_STORAGE_KEY = 'student_owner_gmail';

export function getStoredEmailJsConfig(): EmailJsConfig {
  const envConfig: EmailJsConfig = {
    serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || '',
    templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || '',
    publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || '',
  };
  if (hasCompleteEmailJsConfig(envConfig)) {
    return envConfig;
  }
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(EMAILJS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<EmailJsConfig>;
        return {
          serviceId: parsed.serviceId || '',
          templateId: parsed.templateId || '',
          publicKey: parsed.publicKey || '',
        };
      }
    } catch {
      // Ignore storage access errors.
    }
  }
  return envConfig;
}

export function getStoredOwnerGmail(): string {
  const envOwner = process.env.NEXT_PUBLIC_OWNER_GMAIL || '';
  if (envOwner.trim()) return envOwner.trim();
  if (typeof window !== 'undefined') {
    try {
      return localStorage.getItem(OWNER_GMAIL_STORAGE_KEY) || '';
    } catch {
      // Ignore storage access errors.
    }
  }
  return '';
}

export function hasCompleteEmailJsConfig(cfg: EmailJsConfig): boolean {
  return Boolean(cfg.serviceId.trim() && cfg.templateId.trim() && cfg.publicKey.trim());
}

export async function sendEmailViaEmailJs(params: {
  config: EmailJsConfig;
  toEmail: string;
  subject: string;
  message: string;
  csvData: string;
  filename: string;
}): Promise<void> {
  const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: params.config.serviceId,
      template_id: params.config.templateId,
      user_id: params.config.publicKey,
      template_params: {
        to_email: params.toEmail,
        subject: params.subject,
        message: params.message,
        csv_data: params.csvData,
        filename: params.filename,
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new Error(errorText || `Email service returned ${response.status}`);
  }
}

export function getWeekStart(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const distance = day === 0 ? 6 : day - 1;
  d.setDate(d.getDate() - distance);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getWeekEnd(date: Date): Date {
  const start = getWeekStart(date);
  const end = new Date(start);
  end.setDate(end.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return end;
}

export function getMonthStart(date: Date): Date {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export function getMonthEnd(date: Date): Date {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
}
