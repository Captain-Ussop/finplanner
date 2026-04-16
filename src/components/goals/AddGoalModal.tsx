"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { GOAL_CATEGORIES, GoalCategory } from '@/types/enums';
import { NewGoal } from '@/hooks/useEssentialsData';
import { format } from 'date-fns';

const GOAL_ICONS = ['🏠', '🚗', '🎓', '💍', '✈️', '💪', '🏦', '🌱', '🎯', '💡', '🛡️', '👶'];

const CATEGORY_LABELS: Record<GoalCategory, string> = {
  emergency_fund: 'Emergency Fund',
  home: 'Home / Property',
  retirement: 'Retirement',
  education: 'Education',
  wedding: 'Wedding',
  car: 'Car / Vehicle',
  vacation: 'Vacation / Travel',
  debt_free: 'Debt Free',
  other: 'Other',
};

const CATEGORY_ICONS: Record<GoalCategory, string> = {
  emergency_fund: '🛡️', home: '🏠', retirement: '🏦', education: '🎓',
  wedding: '💍', car: '🚗', vacation: '✈️', debt_free: '💳', other: '🎯',
};

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: NewGoal) => Promise<{ error: Error | null }>;
}

const emptyForm = () => ({
  name: '', category: '' as GoalCategory | '', icon: '🎯',
  target_amount: '', current_amount: '',
  target_date: format(new Date(new Date().setFullYear(new Date().getFullYear() + 1)), 'yyyy-MM-dd'),
  currency: 'INR', track_by: 'manual' as const,
  linked_asset_ids: null as string[] | null,
});

export const AddGoalModal = ({ isOpen, onClose, onSubmit }: AddGoalModalProps) => {
  const [form, setForm] = useState(emptyForm());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const set = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }));

  const handleCategoryChange = (cat: GoalCategory) => {
    setForm(f => ({ ...f, category: cat, icon: CATEGORY_ICONS[cat] || '🎯' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) { setError('Goal name is required'); return; }
    if (!form.target_amount || isNaN(Number(form.target_amount)) || Number(form.target_amount) <= 0) { setError('Target amount is required'); return; }
    if (!form.target_date) { setError('Target date is required'); return; }

    setIsSubmitting(true);
    const { error: submitError } = await onSubmit({
      name: form.name.trim(),
      category: (form.category || null) as GoalCategory | null,
      icon: form.icon,
      target_amount: Number(form.target_amount),
      current_amount: Number(form.current_amount) || 0,
      target_date: form.target_date,
      currency: form.currency,
      track_by: form.track_by,
      linked_asset_ids: null,
      is_active: true,
    });
    setIsSubmitting(false);
    if (submitError) { setError(submitError.message); return; }
    setForm(emptyForm());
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
            className="relative bg-white dark:bg-[#242424] rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden flex flex-col z-10">

            <div className="flex items-center justify-between px-6 py-5 border-b border-warmgray-100 dark:border-warmgray-800">
              <div>
                <h2 className="text-xl font-serif font-bold text-foreground">Add Goal</h2>
                <p className="text-xs text-warmgray-500 mt-0.5">Set a financial target to work towards</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-warmgray-100 dark:hover:bg-warmgray-800 rounded-lg transition-colors">
                <X className="w-5 h-5 text-warmgray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
              <div className="px-6 py-5 space-y-5">
                {error && <div className="bg-red-50 dark:bg-red-900/20 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>}

                {/* Category grid */}
                <div>
                  <label className={labelClass}>Goal Type</label>
                  <div className="grid grid-cols-3 gap-2">
                    {GOAL_CATEGORIES.map(cat => (
                      <button key={cat} type="button" onClick={() => handleCategoryChange(cat)}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border-2 transition-all text-sm font-medium ${
                          form.category === cat
                            ? 'border-forest-500 bg-forest-50 dark:bg-forest-900/30 text-forest-700 dark:text-forest-400'
                            : 'border-transparent bg-warmgray-50 dark:bg-warmgray-800/50 text-warmgray-600 dark:text-warmgray-400 hover:border-warmgray-300'
                        }`}>
                        <span>{CATEGORY_ICONS[cat]}</span>
                        <span className="truncate text-xs">{CATEGORY_LABELS[cat]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label className={labelClass}>Goal Name *</label>
                  <input className={inputClass} placeholder='e.g. "Down payment for a house"' value={form.name} onChange={e => set('name', e.target.value)} />
                </div>

                {/* Icon picker */}
                <div>
                  <label className={labelClass}>Icon</label>
                  <div className="flex flex-wrap gap-2">
                    {GOAL_ICONS.map(icon => (
                      <button key={icon} type="button" onClick={() => set('icon', icon)}
                        className={`w-10 h-10 rounded-xl text-xl flex items-center justify-center transition-all ${
                          form.icon === icon ? 'bg-forest-100 dark:bg-forest-900/30 ring-2 ring-forest-500' : 'bg-warmgray-50 dark:bg-warmgray-800 hover:bg-warmgray-100'
                        }`}>
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Amounts */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Target Amount (₹) *</label>
                    <input className={inputClass} type="number" min="0" step="1" placeholder="0" value={form.target_amount} onChange={e => set('target_amount', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>Current Amount (₹)</label>
                    <input className={inputClass} type="number" min="0" step="1" placeholder="0" value={form.current_amount} onChange={e => set('current_amount', e.target.value)} />
                  </div>
                </div>

                {/* Target date */}
                <div>
                  <label className={labelClass}>Target Date *</label>
                  <input className={inputClass} type="date" value={form.target_date} onChange={e => set('target_date', e.target.value)} />
                </div>
              </div>
            </form>

            <div className="px-6 py-4 border-t border-warmgray-100 dark:border-warmgray-800 flex justify-end gap-3">
              <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
              <Button variant="primary" isLoading={isSubmitting} onClick={handleSubmit}>Add Goal</Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
