'use client';

import { useState } from 'react';
import { useExpense } from './expense-context';
import {
  EXPENSE_CATEGORIES,
  calculatePercentage,
  formatCurrency,
  getCategoryBarColor,
  getCategoryIcon,
  getMonthStart,
  getMonthEnd,
  toDateKey,
} from '@/lib/utils';
import { format } from 'date-fns';
import { Pencil, Check, X } from 'lucide-react';

export function SummaryCards() {
  const { expenses, totalAmount, monthlyBudget, setMonthlyBudget } = useExpense();
  const [editingBudget, setEditingBudget] = useState(false);
  const [budgetInput, setBudgetInput] = useState('');

  const now = new Date();
  const monthStartKey = format(getMonthStart(now), 'yyyy-MM-dd');
  const monthEndKey = format(getMonthEnd(now), 'yyyy-MM-dd');

  const thisMonthTotal = expenses.reduce((sum, exp) => {
    const key = toDateKey(exp.date);
    return key >= monthStartKey && key <= monthEndKey ? sum + exp.amount : sum;
  }, 0);

  const totalByCategory = expenses.reduce((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {} as Record<string, number>);

  const budgetPercent =
    monthlyBudget && monthlyBudget > 0
      ? Math.min(Math.round((thisMonthTotal / monthlyBudget) * 100), 100)
      : 0;
  const isOverBudget =
    monthlyBudget !== null && monthlyBudget > 0 && thisMonthTotal > monthlyBudget;

  const openBudgetEditor = () => {
    setBudgetInput(monthlyBudget ? String(monthlyBudget) : '');
    setEditingBudget(true);
  };

  const saveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = budgetInput.trim();
    if (!trimmed) {
      setMonthlyBudget(null);
      setEditingBudget(false);
      return;
    }
    const parsed = parseFloat(trimmed);
    if (Number.isFinite(parsed) && parsed > 0) {
      setMonthlyBudget(Math.round(parsed * 100) / 100);
    }
    setEditingBudget(false);
  };

  const cards = [
    {
      label: 'Total Spent',
      value: formatCurrency(totalAmount),
      subtext: `${expenses.length} ${expenses.length === 1 ? 'expense' : 'expenses'} recorded`,
      gradient: 'from-primary-500 to-primary-600',
    },
    {
      label: 'Food',
      value: formatCurrency(totalByCategory['Food'] || 0),
      subtext: `${calculatePercentage(totalByCategory['Food'] || 0, totalAmount)}% of total`,
      gradient: 'from-orange-500 to-amber-600',
    },
    {
      label: 'Transport',
      value: formatCurrency(totalByCategory['Transport'] || 0),
      subtext: `${calculatePercentage(totalByCategory['Transport'] || 0, totalAmount)}% of total`,
      gradient: 'from-sky-500 to-blue-600',
    },
    {
      label: 'Books & Supplies',
      value: formatCurrency(totalByCategory['Books'] || 0),
      subtext: `${calculatePercentage(totalByCategory['Books'] || 0, totalAmount)}% of total`,
      gradient: 'from-emerald-500 to-green-600',
    },
  ];

  return (
    <div className="space-y-4 mb-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((item) => (
          <div
            key={item.label}
            className={`bg-gradient-to-r ${item.gradient} text-white rounded-xl p-5 shadow-md`}
          >
            <p className="text-sm font-medium opacity-90">{item.label}</p>
            <p className="text-2xl font-bold mt-1">{item.value}</p>
            <p className="text-xs opacity-85 mt-1">{item.subtext}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Monthly Budget Card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-100 dark:border-gray-700 p-5">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                This Month ({format(now, 'MMMM')})
              </p>
              <p className="text-xl font-bold text-gray-900 dark:text-white mt-0.5">
                {formatCurrency(thisMonthTotal)}
                {monthlyBudget ? (
                  <span className="text-sm font-normal text-gray-500 dark:text-gray-400">
                    {' '}
                    / {formatCurrency(monthlyBudget)}
                  </span>
                ) : null}
              </p>
            </div>
            {!editingBudget && (
              <button
                type="button"
                onClick={openBudgetEditor}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                <Pencil className="h-3.5 w-3.5" />
                {monthlyBudget ? 'Edit Budget' : 'Set Budget'}
              </button>
            )}
          </div>

          {editingBudget ? (
            <form onSubmit={saveBudget} className="flex items-center gap-2 mt-3">
              <input
                type="number"
                step="0.01"
                min="0"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                placeholder="Monthly budget ($)"
                className="flex-1 px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <button
                type="submit"
                aria-label="Save monthly budget"
                className="p-1.5 rounded-lg bg-primary-500 text-white hover:bg-primary-600 transition-colors"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setEditingBudget(false)}
                aria-label="Cancel budget edit"
                className="p-1.5 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </form>
          ) : monthlyBudget ? (
            <div className="mt-3">
              <div className="w-full h-2.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isOverBudget ? 'bg-danger-500' : 'bg-primary-500'
                  }`}
                  style={{ width: `${budgetPercent}%` }}
                />
              </div>
              <p
                className={`text-xs mt-1.5 font-medium ${
                  isOverBudget
                    ? 'text-danger-600 dark:text-danger-400'
                    : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {isOverBudget
                  ? `Over budget by ${formatCurrency(thisMonthTotal - monthlyBudget)}`
                  : `${formatCurrency(monthlyBudget - thisMonthTotal)} remaining this month`}
              </p>
            </div>
          ) : (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
              Set a monthly spending limit to track how much you have left.
            </p>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-100 dark:border-gray-700 p-5">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">
            Spending by Category
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
            {EXPENSE_CATEGORIES.map((category) => {
              const amount = totalByCategory[category] || 0;
              const pct = calculatePercentage(amount, totalAmount);
              return (
                <div key={category}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-gray-700 dark:text-gray-200">
                      {getCategoryIcon(category)} {category}
                    </span>
                    <span className="text-gray-600 dark:text-gray-300 font-medium">
                      {formatCurrency(amount)} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${getCategoryBarColor(category)}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
