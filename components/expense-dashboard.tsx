'use client';

import { useEffect, useMemo, useState } from 'react';
import { ExpenseProvider, useExpense, Expense } from './expense-context';
import { ThemeToggle } from './theme-toggle';
import { AddExpenseForm } from './add-expense-form';
import { ExpenseList } from './expense-list';
import { SummaryCards } from './summary-cards';
import { FilterBar, SortOption } from './filter-bar';
import { GmailExportModal } from './gmail-export-modal';
import { UserEntryModal, AppUser } from './user-entry-modal';
import { Toast, ToastMessage } from './toast';
import { buildExpensesCsv, formatCurrency, toDateKey, triggerCsvDownload } from '@/lib/utils';
import { FileDown, Mail, Trash2, UserCircle2 } from 'lucide-react';
import { format } from 'date-fns';

const CURRENT_USER_KEY = 'student_current_user';
const USER_HISTORY_KEY = 'student_user_history';

function DashboardContent() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [isGmailModalOpen, setIsGmailModalOpen] = useState(false);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<AppUser | null>(null);
  const [userHistory, setUserHistory] = useState<AppUser[]>([]);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const { expenses, totalAmount, isLoaded, deleteExpense, clearAllExpenses } = useExpense();

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(CURRENT_USER_KEY);
      const savedHistory = localStorage.getItem(USER_HISTORY_KEY);
      if (savedHistory) {
        const parsedHistory = JSON.parse(savedHistory);
        if (Array.isArray(parsedHistory)) {
          setUserHistory(parsedHistory);
        }
      }
      if (savedUser) {
        setCurrentUser(JSON.parse(savedUser) as AppUser);
      } else {
        setIsUserModalOpen(true);
      }
    } catch {
      // Ignore storage access errors.
    }
  }, []);

  const notify = (text: string, tone: 'success' | 'info' = 'success') => {
    setToast({ id: Date.now(), text, tone });
  };

  const handleUserRegistered = (user: AppUser) => {
    setCurrentUser(user);
    setUserHistory((prev) => {
      const next = [user, ...prev];
      try {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
        localStorage.setItem(USER_HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage access errors.
      }
      return next;
    });
  };

  const handleMarkUserNotified = (userId: string) => {
    setUserHistory((prev) => {
      const next = prev.map((u) => (u.id === userId ? { ...u, notifiedOwner: true } : u));
      try {
        localStorage.setItem(USER_HISTORY_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage access errors.
      }
      return next;
    });
  };

  const hasActiveFilters =
    Boolean(startDate) ||
    Boolean(endDate) ||
    Boolean(searchQuery.trim()) ||
    selectedCategory !== 'All' ||
    sortBy !== 'newest';

  const visibleExpenses = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const filtered = expenses.filter((expense) => {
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

    return [...filtered].sort((a, b) => {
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
  }, [expenses, startDate, endDate, selectedCategory, searchQuery, sortBy]);

  const handleClearFilters = () => {
    setStartDate('');
    setEndDate('');
    setSearchQuery('');
    setSelectedCategory('All');
    setSortBy('newest');
  };

  const handleDownload = () => {
    if (expenses.length === 0) return;
    const csvContent = buildExpensesCsv(expenses);
    const filename = `expenses-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    triggerCsvDownload(csvContent, filename);
    notify(`Exported ${filename}`);
  };

  const handleClearAll = () => {
    clearAllExpenses();
    setEditingExpense(null);
    setConfirmClearAll(false);
    notify('Cleared all expenses', 'info');
  };

  const handleDeleteExpense = (expense: Expense) => {
    deleteExpense(expense.id);
    if (editingExpense?.id === expense.id) {
      setEditingExpense(null);
    }
    notify(`Deleted "${expense.description}"`, 'info');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 dark:bg-gray-800/90 backdrop-blur-md shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-6xl mx-auto px-4 py-3.5 sm:px-6 lg:px-8 flex flex-wrap justify-between items-center gap-3">
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                  📚 Student Expense Tracker
                </h1>
                <span className="hidden md:inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-primary-50 dark:bg-primary-900/50 text-primary-700 dark:text-primary-200 tabular-nums">
                  {formatCurrency(totalAmount)}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {currentUser
                  ? `Welcome, ${currentUser.name} (${currentUser.email})`
                  : 'Track daily spending, manage your monthly budget, and export or email CSV reports'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsUserModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-xs sm:text-sm font-medium"
              title="User profile & new user log"
            >
              <UserCircle2 className="h-4 w-4" />
              <span className="hidden sm:inline">
                {currentUser ? currentUser.name : 'New User'}
              </span>
              {userHistory.length > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-primary-100 dark:bg-primary-900/60 text-primary-700 dark:text-primary-200">
                  {userHistory.length}
                </span>
              )}
            </button>

            {expenses.length > 0 && (
              confirmClearAll ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="px-3 py-2 rounded-xl bg-danger-600 text-white hover:bg-danger-700 transition-colors text-xs font-semibold"
                  >
                    Confirm Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClearAll(false)}
                    className="px-2.5 py-2 rounded-xl bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors text-xs font-medium"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-danger-50 hover:text-danger-600 dark:hover:bg-danger-900/40 dark:hover:text-danger-300 transition-colors text-xs sm:text-sm font-medium"
                  title="Clear all expenses"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="hidden sm:inline">Clear All</span>
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => setIsGmailModalOpen(true)}
              disabled={expenses.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-xs sm:text-sm font-medium shadow-sm"
              title="Send CSV to Gmail"
            >
              <Mail className="h-4 w-4" />
              <span>Send to Gmail</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={expenses.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary-500 text-white hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-xs sm:text-sm font-medium shadow-sm"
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
          onExpenseSaved={(msg) => notify(msg)}
        />

        <SummaryCards
          selectedCategory={selectedCategory}
          onSelectCategory={setSelectedCategory}
          onBudgetUpdated={(msg) => notify(msg)}
        />

        <FilterBar
          startDate={startDate}
          endDate={endDate}
          searchQuery={searchQuery}
          selectedCategory={selectedCategory}
          sortBy={sortBy}
          hasActiveFilters={hasActiveFilters}
          onStartDateChange={setStartDate}
          onEndDateChange={setEndDate}
          onSearchChange={setSearchQuery}
          onCategoryChange={setSelectedCategory}
          onSortChange={setSortBy}
          onClear={handleClearFilters}
        />

        <ExpenseList
          expenses={visibleExpenses}
          totalExpenseCount={expenses.length}
          isLoaded={isLoaded}
          editingExpenseId={editingExpense?.id ?? null}
          onEditExpense={setEditingExpense}
          onDeleteExpense={handleDeleteExpense}
          onClearFilters={handleClearFilters}
        />
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-8">
        <div className="max-w-6xl mx-auto px-4 py-4 sm:px-6 lg:px-8 text-center text-xs sm:text-sm text-gray-500 dark:text-gray-400">
          <p>✨ 100% Free • No hidden fees • Data stored locally in your browser</p>
        </div>
      </footer>

      <GmailExportModal
        isOpen={isGmailModalOpen}
        onClose={() => setIsGmailModalOpen(false)}
        allExpenses={expenses}
        filteredExpenses={visibleExpenses}
        hasActiveFilters={hasActiveFilters}
        onNotify={notify}
      />

      <UserEntryModal
        isOpen={isUserModalOpen}
        canClose={true}
        currentUser={currentUser}
        userHistory={userHistory}
        onClose={() => setIsUserModalOpen(false)}
        onUserRegistered={handleUserRegistered}
        onMarkUserNotified={handleMarkUserNotified}
        onNotify={notify}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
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
