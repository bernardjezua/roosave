import {
  Banknote, Bus, Clapperboard, Ellipsis, Gift, GraduationCap, HeartPulse, Receipt,
  ShoppingBag, SlidersHorizontal, ArrowLeftRight, Utensils, Wallet,
} from 'lucide-react';

export const EXPENSE_CATEGORIES = [
  { id: 'food', label: 'Food & Drinks', icon: Utensils, color: '#f97316' },
  { id: 'transport', label: 'Transport', icon: Bus, color: '#0ea5e9' },
  { id: 'bills', label: 'Bills & Utilities', icon: Receipt, color: '#8b5cf6' },
  { id: 'shopping', label: 'Shopping', icon: ShoppingBag, color: '#ec4899' },
  { id: 'health', label: 'Health', icon: HeartPulse, color: '#ef4444' },
  { id: 'fun', label: 'Entertainment', icon: Clapperboard, color: '#eab308' },
  { id: 'education', label: 'Education', icon: GraduationCap, color: '#14b8a6' },
  { id: 'other_expense', label: 'Other', icon: Ellipsis, color: '#64748b' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', label: 'Salary', icon: Banknote, color: '#16a34a' },
  { id: 'allowance', label: 'Allowance', icon: Wallet, color: '#22c55e' },
  { id: 'gift', label: 'Gift', icon: Gift, color: '#f472b6' },
  { id: 'other_income', label: 'Other', icon: Ellipsis, color: '#64748b' },
];

// System categories (not selectable in the form).
const SYSTEM = [
  { id: 'transfer', label: 'Transfer', icon: ArrowLeftRight, color: '#6366f1' },
  { id: 'payment', label: 'Payment', icon: ArrowLeftRight, color: '#6366f1' },
  { id: 'adjustment', label: 'Balance adjustment', icon: SlidersHorizontal, color: '#64748b' },
];

export const CATEGORY_BY_ID = Object.fromEntries(
  [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES, ...SYSTEM].map((c) => [c.id, c])
);

export const TRANSACTION_TYPES = [
  { id: 'expense', label: 'Expense' },
  { id: 'income', label: 'Income' },
  { id: 'transfer', label: 'Transfer' },
];
