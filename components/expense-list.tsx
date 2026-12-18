'use client';

import { useExpense, Expense } from './expense-context';
import { ExpenseCard } from './expense-card';
import { SortOption } from './filter-bar';
import { formatCurrency, toDateKey } from '@/lib/utils';

type ExpenseListProps = {
  startDate?: string;
  endDate?: string;
  searchQuery?: string;
  selectedCategory?: string;
  sortBy?: SortOption;
  editingExpenseId?: string | null;
  onEditExpense?: (expense: Expense) => void;
  onDeleteExpense?: (id: string) => void;
  onClearFilters?: () => void;
};

export function ExpenseList({
  startDate,
  endDate,
  searchQuery,
  selectedCategory = 'All',
  sortBy = 'newest',
  editingExpenseId,
  onEditExpense,
  onDeleteExpense,
  onClearFilters,
}: ExpenseListProps) {
  const { expenses, deleteExpense, isLoaded } = useExpense();

  const normalizedQuery = searchQuery?.trim().toLowerCase() ?? '';

  const filteredExpenses = expenses.filter((expense: Expense) => {
    const expenseDateKey = toDateKey(expense.date);

    if (startDate && expenseDateKey < startDate) return false;
    if (endDate && expenseDateKey > endDate) return false;
    if (selectedCategory !== 'All' && expense.category !== selectedCategory) return false;
    if (
      normalizedQuery &&
      !expense.description.toLowerCase().includes(normalizedQuery) &&
      !expense.category.toLowerCase().includes(normalizedQuery)
    ) {
      return false;
    }
    return true;
  });

  const sortedExpenses = [...filteredExpenses].sort((a, b) => {
    switch (sortBy) {
      case 'oldest':
        return toDateKey(a.date).localeCompare(toDateKey(b.date));
      case 'highest':
        return b.amount - a.amount;
      case 'lowest':
        return a.amount - b.amount;
      case 'newest':
      default:
        return toDateKey(b.date).localeCompare(toDateKey(a.date));
    }
  });

  const filteredTotal = sortedExpenses.reduce((sum, exp) => sum + exp.amount, 0);

  const handleDelete = (id: string) => {
    deleteExpense(id);
    onDeleteExpense?.(id);
  };

  if (!isLoaded) {
    return (
      <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-100 dark:border-gray-700">
        <p className="text-gray-500 dark:text-gray-400">Loading your expenses...</p>
      </div>
    );
  }

  if (sortedExpenses.length === 0) {
    const hasExpenses = expenses.length > 0;
    return (
      <div className="text-center py-12 px-4 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-100 dark:border-gray-700">
        <p className="text-gray-600 dark:text-gray-300 font-medium">
          {hasExpenses
            ? 'No expenses match your current filters.'
            : 'No expenses recorded yet. Add your first expense above!'}
        </p>
        {hasExpenses && onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-3 px-4 py-2 text-sm font-medium rounded-lg bg-primary-500 text-white hover:bg-primary-600 transition-colors"
          >
            Clear Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
          Your Expenses ({sortedExpenses.length})
        </h2>
        <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
          Showing total: <strong className="text-gray-900 dark:text-white">{formatCurrency(filteredTotal)}</strong>
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sortedExpenses.map((expense) => (
          <ExpenseCard
            key={expense.id}
            expense={expense}
            isEditing={editingExpenseId === expense.id}
            onDelete={handleDelete}
            onEdit={(exp) => onEditExpense?.(exp)}
          />
        ))}
      </div>
    </div>
  );
}
