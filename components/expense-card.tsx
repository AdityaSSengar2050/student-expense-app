'use client';

import { Expense } from './expense-context';
import { formatCurrency, formatDate, getCategoryColor, getCategoryIcon } from '@/lib/utils';
import { Trash2, Edit3 } from 'lucide-react';

type ExpenseCardProps = {
  expense: Expense;
  onDelete: (id: string) => void;
  onEdit: (expense: Expense) => void;
  isEditing?: boolean;
};

export function ExpenseCard({ expense, onDelete, onEdit, isEditing }: ExpenseCardProps) {
  return (
    <div
      className={`expense-card animate-fadeIn border ${
        isEditing
          ? 'border-primary-500 ring-2 ring-primary-500/30'
          : 'border-gray-100 dark:border-gray-700'
      }`}
    >
      <div className="flex justify-between items-start gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-gray-900 dark:text-white break-words">
            {expense.description}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            {formatDate(expense.date)}
          </p>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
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
            onClick={() => onDelete(expense.id)}
            className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors"
            aria-label={`Delete ${expense.description}`}
            title="Delete expense"
          >
            <Trash2 className="h-4 w-4 text-red-500" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex justify-between items-center">
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${getCategoryColor(
            expense.category
          )}`}
        >
          <span>{getCategoryIcon(expense.category)}</span>
          {expense.category}
        </span>
        <span className="font-bold text-lg text-gray-900 dark:text-white">
          {formatCurrency(expense.amount)}
        </span>
      </div>
    </div>
  );
}
