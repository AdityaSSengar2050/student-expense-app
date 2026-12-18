'use client';

import { Expense } from './expense-context';
import { formatCurrency, formatDate, getCategoryColor, getCategoryIcon } from '@/lib/utils';
import { Trash2, Edit3 } from 'lucide-react';

type ExpenseCardProps = {
  expense: Expense;
  onDelete: (expense: Expense) => void;
  onEdit: (expense: Expense) => void;
  isEditing?: boolean;
};

export function ExpenseCard({ expense, onDelete, onEdit, isEditing }: ExpenseCardProps) {
  return (
    <div
      className={`bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-200 animate-fadeIn border ${
        isEditing
          ? 'border-primary-500 ring-2 ring-primary-500/25'
          : 'border-gray-200/80 dark:border-gray-700'
      }`}
    >
      <div className="flex justify-between items-start gap-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="h-10 w-10 rounded-xl bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-lg shrink-0">
            {getCategoryIcon(expense.category)}
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-gray-900 dark:text-white break-words">
              {expense.description}
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              {formatDate(expense.date)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(expense)}
            className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label={`Edit ${expense.description}`}
            title="Edit expense"
          >
            <Edit3 className="h-4 w-4 text-gray-500 dark:text-gray-400" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(expense)}
            className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
            aria-label={`Delete ${expense.description}`}
            title="Delete expense"
          >
            <Trash2 className="h-4 w-4 text-red-500" />
          </button>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-700/70 flex justify-between items-center">
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${getCategoryColor(
            expense.category
          )}`}
        >
          {expense.category}
        </span>
        <span className="font-bold text-lg text-gray-900 dark:text-white tabular-nums">
          {formatCurrency(expense.amount)}
        </span>
      </div>
    </div>
  );
}
