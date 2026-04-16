"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, RECURRING_FREQUENCIES, RecurringFrequency } from '@/types/enums';
import { EXPENSE_CATEGORY_META, INCOME_CATEGORY_META } from '@/components/money/CategorySelector';
import { NewRecurring } from '@/hooks/useEssentialsData';
import { format, addMonths, addWeeks, addYears } from 'date-fns';

const FREQ_LABELS: Record<RecurringFrequency, string> = {
  weekly: 'Weekly', monthly: 'Monthly', quarterly: 'Every 3 Months', yearly: 'Yearly',
};

interface AddRecurringModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: NewRecurring) => Promise<{ error: Error | null }>;
}

export const AddRecurringModal = ({ isOpen, onClose, onSubmit }: AddRecurringModalProps) => {
  const [type, setType] = useState<'expense' | 'income'>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState<RecurringFrequency>('monthly');
  const [nextDate, setNextDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const metaMap = type === 'expense' ? EXPENSE_CATEGORY_META : INCOME_CATEGORY_META;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) { setError('Enter a valid amount'); return; }
    if (!category) { setError('Select a category'); return; }
    setIsSubmitting(true);
    const { error: submitError } = await onSubmit({
      type, amount: Number(amount), category,
      description: description || null,
      frequency, next_date: nextDate,
      currency: 'INR', is_active: true,
    });
    setIsSubmitting(false);
    if (submitError) { setError(submitError.message); return; }
    setAmount(''); setCategory(''); setDescription(''); setFrequency('monthly');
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
            className="relative bg-white dark:bg-[#242424] rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden flex flex-col z-10">

            <div className="flex items-center justify-between px-6 py-5 border-b border-warmgray-100 dark:border-warmgray-800">
              <div>
                <h2 className="text-xl font-serif font-bold text-foreground">Add Recurring</h2>
                <p className="text-xs text-warmgray-500 mt-0.5">Automate regular transactions</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-warmgray-100 dark:hover:bg-warmgray-800 rounded-lg transition-colors">
                <X className="w-5 h-5 text-warmgray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
              <div className="px-6 py-5 space-y-5">
                {error && <div className="bg-red-50 dark:bg-red-900/20 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>}

                {/* Type toggle */}
                <div className="flex rounded-xl border border-warmgray-200 dark:border-warmgray-700 overflow-hidden">
                  {(['expense', 'income'] as const).map(t => (
                    <button key={t} type="button" onClick={() => { setType(t); setCategory(''); }}
                      className={`flex-1 py-2.5 text-sm font-semibold transition-colors capitalize ${type === t
                        ? t === 'expense' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
                        : 'text-warmgray-500 hover:bg-warmgray-50 dark:hover:bg-warmgray-800'}`}>
                      {t}
                    </button>
                  ))}
                </div>

                {/* Amount */}
                <div>
                  <label className={labelClass}>Amount (₹) *</label>
                  <input className={inputClass} type="number" min="0" step="0.01" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} />
                </div>

                {/* Category grid */}
                <div>
                  <label className={labelClass}>Category *</label>
                  <div className="grid grid-cols-4 gap-2">
                    {categories.map(cat => {
                      const meta = metaMap[cat];
                      const Icon = meta?.icon;
                      const isSel = category === cat;
                      return (
                        <button key={cat} type="button" onClick={() => setCategory(cat)}
                          className={`flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all ${isSel ? 'border-forest-500 bg-forest-50 dark:bg-forest-900/30' : 'border-transparent bg-warmgray-50 dark:bg-warmgray-800/50 hover:border-warmgray-200'}`}>
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: meta?.bg }}>
                            {Icon && <Icon className="w-4 h-4" style={{ color: meta?.color }} />}
                          </div>
                          <span className="text-[9px] font-semibold text-center leading-tight text-warmgray-600 dark:text-warmgray-300">{meta?.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className={labelClass}>Description</label>
                  <input className={inputClass} placeholder="e.g. Netflix subscription" value={description} onChange={e => setDescription(e.target.value)} />
                </div>

                {/* Frequency */}
                <div>
                  <label className={labelClass}>Frequency *</label>
                  <div className="grid grid-cols-2 gap-2">
                    {RECURRING_FREQUENCIES.map(f => (
                      <button key={f} type="button" onClick={() => setFrequency(f)}
                        className={`py-2.5 text-sm font-semibold rounded-xl border-2 transition-all ${frequency === f ? 'border-forest-500 bg-forest-50 dark:bg-forest-900/30 text-forest-700 dark:text-forest-400' : 'border-warmgray-200 dark:border-warmgray-700 text-warmgray-600 hover:border-warmgray-300'}`}>
                        {FREQ_LABELS[f]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Next date */}
                <div>
                  <label className={labelClass}>Next Date</label>
                  <input className={inputClass} type="date" value={nextDate} onChange={e => setNextDate(e.target.value)} />
                </div>
              </div>
            </form>

            <div className="px-6 py-4 border-t border-warmgray-100 dark:border-warmgray-800 flex justify-end gap-3">
              <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
              <Button variant="primary" isLoading={isSubmitting} onClick={handleSubmit}>Add Recurring</Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
