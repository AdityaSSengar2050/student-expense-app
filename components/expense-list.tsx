'use client';

import { Expense } from './expense-context';
import { ExpenseCard } from './expense-card';
import { formatCurrency } from '@/lib/utils';

type ExpenseListProps = {
  expenses: Expense[];
  totalExpenseCount: number;
  isLoaded: boolean;
  editingExpenseId?: string | null;
  onEditExpense?: (expense: Expense) => void;
  onDeleteExpense?: (expense: Expense) => void;
  onClearFilters?: () => void;
};

export function ExpenseList({
  expenses,
  totalExpenseCount,
  isLoaded,
  editingExpenseId,
  onEditExpense,
  onDeleteExpense,
  onClearFilters,
}: ExpenseListProps) {
  const filteredTotal = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  if (!isLoaded) {
    return (
      <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200/80 dark:border-gray-700">
        <p className="text-gray-500 dark:text-gray-400">Loading your expenses...</p>
      </div>
    );
  }

  if (expenses.length === 0) {
    const hasAnyExpenses = totalExpenseCount > 0;
    return (
      <div className="text-center py-14 px-4 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200/80 dark:border-gray-700">
        <p className="text-3xl mb-2">{hasAnyExpenses ? '🔍' : '🧾'}</p>
        <p className="text-gray-700 dark:text-gray-200 font-semibold">
          {hasAnyExpenses
            ? 'No expenses match your current filters'
            : 'No expenses recorded yet'}
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {hasAnyExpenses
            ? 'Try adjusting your search, category, or date range.'
            : 'Use the form or quick-fill presets above to log your first expense.'}
        </p>
        {hasAnyExpenses && onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-4 px-4 py-2 text-sm font-medium rounded-xl bg-primary-500 text-white hover:bg-primary-600 transition-colors"
          >
            Reset Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Your Expenses ({expenses.length})
        </h2>
        <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
          Showing subtotal:{' '}
          <strong className="text-gray-900 dark:text-white tabular-nums">
            {formatCurrency(filteredTotal)}
          </strong>
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {expenses.map((expense) => (
          <ExpenseCard
            key={expense.id}
            expense={expense}
            isEditing={editingExpenseId === expense.id}
            onDelete={(exp) => onDeleteExpense?.(exp)}
            onEdit={(exp) => onEditExpense?.(exp)}
          />
        ))}
      </div>
    </div>
  );
}
