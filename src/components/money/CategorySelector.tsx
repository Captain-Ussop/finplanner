"use client";
import React from 'react';
import {
  Home, UtensilsCrossed, ShoppingCart, Car, Heart, GraduationCap, Shield,
  CreditCard, Film, Zap, ShoppingBag, TrendingUp, Plane, Smartphone, Sparkles,
  Receipt, Baby, MoreHorizontal, Briefcase, DollarSign, Building2, Percent,
  PiggyBank, Award, CircleDollarSign
} from 'lucide-react';

export const EXPENSE_CATEGORY_META: Record<string, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  housing:       { label: 'Housing',       icon: Home,            color: '#3B82F6', bg: '#EFF6FF' },
  food_dining:   { label: 'Food & Dining', icon: UtensilsCrossed, color: '#F97316', bg: '#FFF7ED' },
  groceries:     { label: 'Groceries',     icon: ShoppingCart,    color: '#22C55E', bg: '#F0FDF4' },
  transport:     { label: 'Transport',     icon: Car,             color: '#8B5CF6', bg: '#F5F3FF' },
  healthcare:    { label: 'Healthcare',    icon: Heart,           color: '#EF4444', bg: '#FEF2F2' },
  education:     { label: 'Education',     icon: GraduationCap,   color: '#06B6D4', bg: '#ECFEFF' },
  insurance:     { label: 'Insurance',     icon: Shield,          color: '#64748B', bg: '#F8FAFC' },
  emi_loans:     { label: 'EMI / Loans',   icon: CreditCard,      color: '#DC2626', bg: '#FEF2F2' },
  entertainment: { label: 'Entertainment', icon: Film,            color: '#EC4899', bg: '#FDF2F8' },
  utilities:     { label: 'Utilities',     icon: Zap,             color: '#EAB308', bg: '#FEFCE8' },
  shopping:      { label: 'Shopping',      icon: ShoppingBag,     color: '#A855F7', bg: '#FAF5FF' },
  investment:    { label: 'Investment',    icon: TrendingUp,      color: '#2E7D32', bg: '#F0FDF4' },
  travel:        { label: 'Travel',        icon: Plane,           color: '#0EA5E9', bg: '#F0F9FF' },
  subscriptions: { label: 'Subscriptions',icon: Smartphone,       color: '#7C3AED', bg: '#F5F3FF' },
  personal_care: { label: 'Personal Care', icon: Sparkles,        color: '#DB2777', bg: '#FDF2F8' },
  taxes:         { label: 'Taxes',         icon: Receipt,         color: '#92400E', bg: '#FFFBEB' },
  childcare:     { label: 'Childcare',     icon: Baby,            color: '#059669', bg: '#ECFDF5' },
  other_expense: { label: 'Other',         icon: MoreHorizontal,  color: '#6B7280', bg: '#F9FAFB' },
};

export const INCOME_CATEGORY_META: Record<string, { label: string; icon: React.ElementType; color: string; bg: string }> = {
  salary:       { label: 'Salary',        icon: Briefcase,       color: '#2E7D32', bg: '#F0FDF4' },
  freelance:    { label: 'Freelance',     icon: CircleDollarSign,color: '#059669', bg: '#ECFDF5' },
  rental:       { label: 'Rental',        icon: Building2,       color: '#0284C7', bg: '#F0F9FF' },
  dividend:     { label: 'Dividend',      icon: Percent,         color: '#7C3AED', bg: '#F5F3FF' },
  interest:     { label: 'Interest',      icon: PiggyBank,       color: '#D97706', bg: '#FFFBEB' },
  business:     { label: 'Business',      icon: TrendingUp,      color: '#0F766E', bg: '#F0FDFA' },
  bonus:        { label: 'Bonus',         icon: Award,           color: '#B45309', bg: '#FFFBEB' },
  other_income: { label: 'Other',         icon: DollarSign,      color: '#6B7280', bg: '#F9FAFB' },
};

interface CategorySelectorProps {
  type: 'expense' | 'income';
  selected: string;
  onChange: (cat: string) => void;
}

export const CategorySelector = ({ type, selected, onChange }: CategorySelectorProps) => {
  const meta = type === 'expense' ? EXPENSE_CATEGORY_META : INCOME_CATEGORY_META;

  return (
    <div className="grid grid-cols-4 gap-2">
      {Object.entries(meta).map(([key, { label, icon: Icon, color, bg }]) => {
        const isSelected = selected === key;
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border-2 transition-all ${
              isSelected
                ? 'border-current shadow-sm scale-95'
                : 'border-transparent hover:bg-warmgray-50 dark:hover:bg-white/5'
            }`}
            style={isSelected ? { borderColor: color, backgroundColor: bg } : {}}
          >
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: isSelected ? color : bg }}>
              <Icon className="w-5 h-5" style={{ color: isSelected ? '#fff' : color }} />
            </div>
            <span className="text-[10px] font-semibold text-center leading-tight" style={{ color: isSelected ? color : undefined }}>
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
};
