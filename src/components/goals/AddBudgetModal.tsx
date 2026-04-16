"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EXPENSE_CATEGORIES, ExpenseCategory } from '@/types/enums';
import { EXPENSE_CATEGORY_META } from '@/components/money/CategorySelector';
import { NewBudget } from '@/hooks/useEssentialsData';

interface AddBudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: NewBudget) => Promise<{ error: Error | null }>;
  existingCategories: string[];
}

export const AddBudgetModal = ({ isOpen, onClose, onSubmit, existingCategories }: AddBudgetModalProps) => {
  const [category, setCategory] = useState<ExpenseCategory | ''>('');
  const [limit, setLimit] = useState('');
  const [rollover, setRollover] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const available = EXPENSE_CATEGORIES.filter(c => !existingCategories.includes(c));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!category) { setError('Please select a category'); return; }
    if (!limit || isNaN(Number(limit)) || Number(limit) <= 0) { setError('Enter a valid budget limit'); return; }
    setIsSubmitting(true);
    const { error: submitError } = await onSubmit({
      category: category as ExpenseCategory,
      monthly_limit: Number(limit),
      rollover,
      currency: 'INR',
      is_active: true,
    });
    setIsSubmitting(false);
    if (submitError) { setError(submitError.message); return; }
    setCategory(''); setLimit(''); setRollover(false);
    onClose();
  };

  const inputClass = "w-full px-3 py-2.5 rounded-lg border border-warmgray-200 dark:border-warmgray-700 bg-white dark:bg-[#1A1A1A] text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-forest-500 transition-all";
  const labelClass = "block text-xs font-semibold text-warmgray-500 uppercase tracking-wider mb-1.5";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="relative bg-white dark:bg-[#242424] rounded-2xl shadow-2xl w-full max-w-md z-10">

            <div className="flex items-center justify-between px-6 py-5 border-b border-warmgray-100 dark:border-warmgray-800">
              <div>
                <h2 className="text-xl font-serif font-bold text-foreground">Set Budget</h2>
                <p className="text-xs text-warmgray-500 mt-0.5">Monthly spending limit per category</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-warmgray-100 dark:hover:bg-warmgray-800 rounded-lg transition-colors">
                <X className="w-5 h-5 text-warmgray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
              {error && <div className="bg-red-50 dark:bg-red-900/20 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>}

              {/* Category — visual grid */}
              <div>
                <label className={labelClass}>Category *</label>
                {available.length === 0 ? (
                  <p className="text-sm text-warmgray-500 py-3">All categories already have budgets set.</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                    {available.map(cat => {
                      const meta = EXPENSE_CATEGORY_META[cat];
                      const Icon = meta?.icon;
                      const isSelected = category === cat;
                      return (
                        <button key={cat} type="button" onClick={() => setCategory(cat)}
                          className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border-2 transition-all ${isSelected ? 'border-forest-500 bg-forest-50 dark:bg-forest-900/30' : 'border-transparent bg-warmgray-50 dark:bg-warmgray-800/50 hover:border-warmgray-200'}`}>
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: meta?.bg }}>
                            {Icon && <Icon className="w-4 h-4" style={{ color: meta?.color }} />}
                          </div>
                          <span className="text-[10px] font-semibold text-center leading-tight text-warmgray-600 dark:text-warmgray-300">
                            {meta?.label || cat}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Monthly limit */}
              <div>
                <label className={labelClass}>Monthly Limit (₹) *</label>
                <input className={inputClass} type="number" min="0" step="100" placeholder="e.g. 15000" value={limit} onChange={e => setLimit(e.target.value)} />
              </div>

              {/* Rollover toggle */}
              <label className="flex items-center gap-3 cursor-pointer group">
                <button type="button" role="switch" aria-checked={rollover} onClick={() => setRollover(!rollover)}
                  className={`relative w-10 h-6 rounded-full transition-colors ${rollover ? 'bg-forest-600' : 'bg-warmgray-300 dark:bg-warmgray-600'}`}>
                  <span className={`absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${rollover ? 'translate-x-5' : 'translate-x-1'}`} />
                </button>
                <div>
                  <p className="text-sm font-medium text-foreground">Rollover unused budget</p>
                  <p className="text-xs text-warmgray-500">Carry leftover to next month</p>
                </div>
              </label>
            </form>

            <div className="px-6 py-4 border-t border-warmgray-100 dark:border-warmgray-800 flex justify-end gap-3">
              <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
              <Button variant="primary" isLoading={isSubmitting} onClick={handleSubmit}>Set Budget</Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
