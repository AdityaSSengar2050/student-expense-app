'use client';

import { useState, useEffect, useRef } from 'react';
import { useExpense, Expense } from './expense-context';
import {
  EXPENSE_CATEGORIES,
  QUICK_EXPENSE_PRESETS,
  QuickPreset,
  formatDateForInput,
  getCategoryIcon,
} from '@/lib/utils';
import { X, Save, PlusCircle, Sparkles } from 'lucide-react';
import { format } from 'date-fns';

type AddExpenseFormProps = {
  onExpenseSaved?: (message: string) => void;
  editingExpense?: Expense | null;
  onCancelEdit?: () => void;
};

export function AddExpenseForm({
  onExpenseSaved,
  editingExpense,
  onCancelEdit,
}: AddExpenseFormProps) {
  const { addExpense, updateExpense } = useExpense();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<string>('Food');
  const [date, setDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));
  const [error, setError] = useState<string | null>(null);
  const descriptionInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setDescription('');
    setAmount('');
    setCategory('Food');
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setError(null);
  };

  useEffect(() => {
    if (editingExpense) {
      setDescription(editingExpense.description);
      setAmount(editingExpense.amount.toString());
      setCategory(editingExpense.category);
      setDate(formatDateForInput(editingExpense.date));
      setError(null);
      descriptionInputRef.current?.focus();
    } else {
      resetForm();
    }
  }, [editingExpense]);

  const applyPreset = (preset: QuickPreset) => {
    setDescription(preset.description);
    setAmount(preset.amount);
    setCategory(preset.category);
    setError(null);
    descriptionInputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedDescription = description.trim();
    const parsedAmount = parseFloat(amount);

    if (!trimmedDescription) {
      setError('Please enter an expense description.');
      return;
    }

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter an amount greater than $0.00.');
      return;
    }

    const expenseData = {
      description: trimmedDescription,
      amount: Math.round(parsedAmount * 100) / 100,
      category,
      date: date || format(new Date(), 'yyyy-MM-dd'),
    };

    if (editingExpense) {
      updateExpense({ ...expenseData, id: editingExpense.id });
      onCancelEdit?.();
      onExpenseSaved?.(`Updated "${trimmedDescription}"`);
    } else {
      addExpense(expenseData);
      onExpenseSaved?.(`Added "${trimmedDescription}"`);
    }

    resetForm();
  };

  const handleCancel = () => {
    resetForm();
    onCancelEdit?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200/80 dark:border-gray-700 p-5 sm:p-6 mb-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {editingExpense ? 'Edit Expense' : 'Add New Expense'}
          </h2>
          {editingExpense && (
            <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-primary-100 dark:bg-primary-900/60 text-primary-700 dark:text-primary-300">
              Editing mode
            </span>
          )}
        </div>

        {!editingExpense && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-400 dark:text-gray-400 mr-1">
              <Sparkles className="h-3.5 w-3.5" />
              Quick fill:
            </span>
            {QUICK_EXPENSE_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => applyPreset(preset)}
                className="px-2.5 py-1 text-xs font-medium rounded-full bg-gray-100 dark:bg-gray-700/80 text-gray-700 dark:text-gray-200 hover:bg-primary-50 hover:text-primary-700 dark:hover:bg-primary-900/40 dark:hover:text-primary-200 transition-colors"
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 px-3.5 py-2.5 rounded-xl bg-danger-50 dark:bg-danger-900/40 border border-danger-200 dark:border-danger-800 text-sm text-danger-700 dark:text-danger-200"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="sm:col-span-2">
          <label
            htmlFor="description"
            className="block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5"
          >
            Description
          </label>
          <input
            ref={descriptionInputRef}
            type="text"
            id="description"
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Lunch, Metro ticket, Textbook..."
            className="w-full px-3.5 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50/70 dark:bg-gray-700/70 text-gray-900 dark:text-white placeholder-gray-400 focus:bg-white dark:focus:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
            required
          />
        </div>

        <div>
          <label
            htmlFor="amount"
            className="block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5"
          >
            Amount ($)
          </label>
          <input
            type="number"
            id="amount"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              if (error) setError(null);
            }}
            placeholder="0.00"
            step="0.01"
            min="0.01"
            className="w-full px-3.5 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50/70 dark:bg-gray-700/70 text-gray-900 dark:text-white placeholder-gray-400 focus:bg-white dark:focus:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
            required
          />
        </div>

        <div>
          <label
            htmlFor="date"
            className="block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-1.5"
          >
            Date
          </label>
          <input
            type="date"
            id="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-gray-300 dark:border-gray-600 rounded-xl bg-gray-50/70 dark:bg-gray-700/70 text-gray-900 dark:text-white focus:bg-white dark:focus:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500 transition-colors"
            required
          />
        </div>
      </div>

      {/* Category Pills + Submit */}
      <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Expense category">
          {EXPENSE_CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setCategory(cat)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  active
                    ? 'bg-primary-500 text-white shadow-sm ring-2 ring-primary-500/25'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                <span>{getCategoryIcon(cat)}</span>
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex justify-end gap-2.5 shrink-0">
          {editingExpense && onCancelEdit && (
            <button
              type="button"
              onClick={handleCancel}
              aria-label="Cancel edit"
              className="px-4 py-2.5 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center gap-1.5 text-sm font-medium"
            >
              <X className="h-4 w-4" />
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-primary-500 text-white hover:bg-primary-600 transition-colors flex items-center gap-2 text-sm font-semibold shadow-sm"
          >
            {editingExpense ? (
              <>
                <Save className="h-4 w-4" />
                Update Expense
              </>
            ) : (
              <>
                <PlusCircle className="h-4 w-4" />
                Add Expense
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
}
