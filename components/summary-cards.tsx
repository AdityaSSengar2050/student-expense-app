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
import { Pencil, Check, X, Wallet, TrendingUp, Award, Receipt } from 'lucide-react';

type SummaryCardsProps = {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  onBudgetUpdated?: (message: string) => void;
};

export function SummaryCards({
  selectedCategory,
  onSelectCategory,
  onBudgetUpdated,
}: SummaryCardsProps) {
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

  const topCategoryEntry = Object.entries(totalByCategory).sort((a, b) => b[1] - a[1])[0];
  const averageExpense = expenses.length > 0 ? totalAmount / expenses.length : 0;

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
      onBudgetUpdated?.('Monthly budget cleared');
      return;
    }
    const parsed = parseFloat(trimmed);
    if (Number.isFinite(parsed) && parsed > 0) {
      const normalized = Math.round(parsed * 100) / 100;
      setMonthlyBudget(normalized);
      onBudgetUpdated?.(`Monthly budget set to ${formatCurrency(normalized)}`);
    }
    setEditingBudget(false);
  };

  const kpiCards = [
    {
      label: 'Total Spent',
      value: formatCurrency(totalAmount),
      subtext: `${expenses.length} ${expenses.length === 1 ? 'transaction' : 'transactions'}`,
      gradient: 'from-primary-500 to-primary-600',
      Icon: Wallet,
    },
    {
      label: `${format(now, 'MMMM')} Spending`,
      value: formatCurrency(thisMonthTotal),
      subtext: monthlyBudget
        ? `${budgetPercent}% of ${formatCurrency(monthlyBudget)} budget`
        : 'No monthly budget set',
      gradient: 'from-emerald-500 to-teal-600',
      Icon: TrendingUp,
    },
    {
      label: 'Top Category',
      value: topCategoryEntry ? `${getCategoryIcon(topCategoryEntry[0])} ${topCategoryEntry[0]}` : '—',
      subtext: topCategoryEntry
        ? `${formatCurrency(topCategoryEntry[1])} (${calculatePercentage(topCategoryEntry[1], totalAmount)}%)`
        : 'Add expenses to see insights',
      gradient: 'from-orange-500 to-amber-600',
      Icon: Award,
    },
    {
      label: 'Average Expense',
      value: formatCurrency(averageExpense),
      subtext: expenses.length > 0 ? 'Per recorded entry' : 'No entries yet',
      gradient: 'from-violet-500 to-purple-600',
      Icon: Receipt,
    },
  ];

  return (
    <div className="space-y-4 mb-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map(({ label, value, subtext, gradient, Icon }) => (
          <div
            key={label}
            className={`bg-gradient-to-br ${gradient} text-white rounded-2xl p-5 shadow-md transition-transform duration-200 hover:-translate-y-0.5`}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide opacity-90">{label}</p>
              <Icon className="h-4 w-4 opacity-80" />
            </div>
            <p className="text-2xl font-bold mt-2 truncate">{value}</p>
            <p className="text-xs opacity-85 mt-1 truncate">{subtext}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Monthly Budget Card */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200/80 dark:border-gray-700 p-5">
          <div className="flex items-center justify-between mb-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Monthly Budget ({format(now, 'MMM yyyy')})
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
                {monthlyBudget ? 'Edit' : 'Set Budget'}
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
                placeholder="Monthly budget (₹)"
                aria-label="Monthly budget amount"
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
              <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isOverBudget ? 'bg-danger-500' : 'bg-primary-500'
                  }`}
                  style={{ width: `${budgetPercent}%` }}
                />
              </div>
              <p
                className={`text-xs mt-2 font-medium ${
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
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 leading-relaxed">
              Set a monthly spending target to track how much allowance or budget remains.
            </p>
          )}
        </div>

        {/* Interactive Category Breakdown */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200/80 dark:border-gray-700 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              Spending by Category
            </h3>
            <span className="text-xs text-gray-400 dark:text-gray-500">
              Click a category to filter
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {EXPENSE_CATEGORIES.map((category) => {
              const amount = totalByCategory[category] || 0;
              const pct = calculatePercentage(amount, totalAmount);
              const isSelected = selectedCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onSelectCategory(isSelected ? 'All' : category)}
                  className={`text-left p-2.5 rounded-xl border transition-all ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50/70 dark:bg-primary-900/20 ring-1 ring-primary-500/30'
                      : 'border-transparent hover:bg-gray-50 dark:hover:bg-gray-700/50'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-gray-800 dark:text-gray-200">
                      {getCategoryIcon(category)} {category}
                    </span>
                    <span className="text-gray-600 dark:text-gray-300 font-semibold">
                      {formatCurrency(amount)}{' '}
                      <span className="font-normal text-gray-400">({pct}%)</span>
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${getCategoryBarColor(category)}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
