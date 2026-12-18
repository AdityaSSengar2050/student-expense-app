'use client';

import { useState, useEffect, useRef } from 'react';
import { useExpense, Expense } from './expense-context';
import { EXPENSE_CATEGORIES, formatDateForInput } from '@/lib/utils';
import { X, Save, PlusCircle } from 'lucide-react';
import { format } from 'date-fns';

type AddExpenseFormProps = {
  onExpenseAdded?: () => void;
  editingExpense?: Expense | null;
  onCancelEdit?: () => void;
};

export function AddExpenseForm({
  onExpenseAdded,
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
    } else {
      addExpense(expenseData);
    }

    resetForm();
    onExpenseAdded?.();
  };

  const handleCancel = () => {
    resetForm();
    onCancelEdit?.();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-100 dark:border-gray-700 p-6 mb-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          {editingExpense ? 'Edit Expense' : 'Add New Expense'}
        </h2>
        {editingExpense && (
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-primary-100 dark:bg-primary-900/60 text-primary-700 dark:text-primary-300">
            Editing mode
          </span>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 px-3 py-2 rounded-lg bg-danger-50 dark:bg-danger-900/40 border border-danger-200 dark:border-danger-800 text-sm text-danger-700 dark:text-danger-200"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="sm:col-span-2">
          <label
            htmlFor="description"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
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
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            required
          />
        </div>

        <div>
          <label
            htmlFor="amount"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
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
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500"
            required
          />
        </div>

        <div>
          <label
            htmlFor="category"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Category
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {EXPENSE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="date"
            className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
          >
            Date
          </label>
          <input
            type="date"
            id="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
            required
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 mt-4">
        {editingExpense && onCancelEdit && (
          <button
            type="button"
            onClick={handleCancel}
            aria-label="Cancel edit"
            className="px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors flex items-center gap-1.5 text-sm font-medium"
          >
            <X className="h-4 w-4" />
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 transition-colors flex items-center gap-2 text-sm font-medium shadow-sm"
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
    </form>
  );
}
