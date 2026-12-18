'use client';

import { useState } from 'react';
import { ExpenseProvider, useExpense, Expense } from './expense-context';
import { ThemeToggle } from './theme-toggle';
import { AddExpenseForm } from './add-expense-form';
import { ExpenseList } from './expense-list';
import { SummaryCards } from './summary-cards';
import { FilterBar, SortOption } from './filter-bar';
import { exportToCSV, toDateKey } from '@/lib/utils';
import { FileDown, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

function DashboardContent() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const { expenses, clearAllExpenses } = useExpense();

  const handleClearFilters = () => {
    setStartDate('');
    setEndDate('');
    setSearchQuery('');
    setSelectedCategory('All');
    setSortBy('newest');
  };

  const handleDownload = () => {
    if (expenses.length === 0) return;

    const csvContent = exportToCSV(
      expenses.map((exp) => ({
        Description: exp.description,
        Amount: exp.amount.toFixed(2),
        Category: exp.category,
        Date: toDateKey(exp.date),
      }))
    );

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `expenses-${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleClearAll = () => {
    clearAllExpenses();
    setEditingExpense(null);
    setConfirmClearAll(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-6xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              📚 Student Expense Tracker
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Track daily spending, manage your monthly budget, and export CSVs anytime
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            {expenses.length > 0 && (
              confirmClearAll ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="px-3 py-2 rounded-lg bg-danger-600 text-white hover:bg-danger-700 transition-colors text-xs font-medium"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="px-2.5 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-xs font-medium"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-danger-50 hover:text-danger-600 dark:hover:bg-danger-900/40 dark:hover:text-danger-300 transition-colors text-sm font-medium"
                  title="Clear all expenses"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Clear All</span>
                </button>
              )
            )}
            <button
              type="button"
              onClick={handleDownload}
              disabled={expenses.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm font-medium"
              title="Export to CSV"
            >
              <FileDown className="h-4 w-4" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <AddExpenseForm
          editingExpense={editingExpense}
          onCancelEdit={() => setEditingExpense(null)}
        />

        <SummaryCards />

        <FilterBar
          startDate={startDate}
          endDate={endDate}
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          sortBy={sortBy}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          onSearchChange={setSearchQuery}
          onCategoryChange={setSelectedCategory}
          onSortChange={setSortBy}
          onClear={handleClearFilters}
        />

        <ExpenseList
          startDate={startDate || undefined}
          endDate={endDate || undefined}
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          sortBy={sortBy}
          editingExpenseId={editingExpense?.id ?? null}
          onEditExpense={setEditingExpense}
          onDeleteExpense={(deletedId) => {
            if (editingExpense?.id === deletedId) {
              setEditingExpense(null);
            }
          }}
          onClearFilters={handleClearFilters}
        />
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-8">
        <div className="max-w-6xl mx-auto px-4 py-4 sm:px-6 lg:px-8 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>✨ 100% Free • No hidden fees • Data stored locally in your browser</p>
        </div>
      </footer>
    </div>
  );
}

export default function ExpenseDashboard() {
  return (
    <ExpenseProvider>
      <DashboardContent />
    </ExpenseProvider>
  );
}
