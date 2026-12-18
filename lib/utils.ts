import { format, parseISO, isValid } from 'date-fns';

export const EXPENSE_CATEGORIES = [
  'Food',
  'Transport',
  'Books',
  'Entertainment',
  'Other',
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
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
