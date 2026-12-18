'use client';

import React, { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react';

export type Expense = {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
};

export type ExpenseContextType = {
  expenses: Expense[];
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  deleteExpense: (id: string) => void;
  updateExpense: (expense: Expense) => void;
  clearAllExpenses: () => void;
  totalAmount: number;
  monthlyBudget: number | null;
  setMonthlyBudget: (budget: number | null) => void;
  isLoaded: boolean;
};

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

const STORAGE_KEY = 'student_expenses';
const BUDGET_STORAGE_KEY = 'student_monthly_budget';

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `exp-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function isValidExpense(item: unknown): item is Expense {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.description === 'string' &&
    typeof candidate.amount === 'number' &&
    Number.isFinite(candidate.amount) &&
    typeof candidate.category === 'string' &&
    typeof candidate.date === 'string'
  );
}

export function ExpenseProvider({ children }: { children: ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [monthlyBudget, setMonthlyBudgetState] = useState<number | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setExpenses(parsed.filter(isValidExpense));
        }
      }

      const storedBudget = localStorage.getItem(BUDGET_STORAGE_KEY);
      if (storedBudget) {
        const parsedBudget = Number(storedBudget);
        if (Number.isFinite(parsedBudget) && parsedBudget > 0) {
          setMonthlyBudgetState(parsedBudget);
        }
      }
    } catch (e) {
      console.error('Failed to load expenses from localStorage', e);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    } catch (e) {
      console.error('Failed to save expenses to localStorage', e);
    }
  }, [expenses, isLoaded]);

  const setMonthlyBudget = (budget: number | null) => {
    const normalized = budget && Number.isFinite(budget) && budget > 0 ? budget : null;
    setMonthlyBudgetState(normalized);
    try {
      if (normalized === null) {
        localStorage.removeItem(BUDGET_STORAGE_KEY);
      } else {
        localStorage.setItem(BUDGET_STORAGE_KEY, String(normalized));
      }
    } catch (e) {
      console.error('Failed to save monthly budget to localStorage', e);
    }
  };

  const totalAmount = useMemo(
    () => expenses.reduce((sum, exp) => sum + exp.amount, 0),
    [expenses]
  );

  const addExpense = (expense: Omit<Expense, 'id'>) => {
    const newExpense: Expense = {
      ...expense,
      id: generateId(),
    };
    setExpenses((prev) => [...prev, newExpense]);
  };

  const deleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((exp) => exp.id !== id));
  };

  const updateExpense = (expense: Expense) => {
    setExpenses((prev) => prev.map((exp) => (exp.id === expense.id ? expense : exp)));
  };

  const clearAllExpenses = () => {
    setExpenses([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error('Failed to clear expenses from localStorage', e);
    }
  };

  return (
    <ExpenseContext.Provider
      value={{
        expenses,
        addExpense,
        deleteExpense,
        updateExpense,
        clearAllExpenses,
        totalAmount,
        monthlyBudget,
        setMonthlyBudget,
        isLoaded,
      }}
    >
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpense() {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpense must be used within an ExpenseProvider');
  }
  return context;
}
