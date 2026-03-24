"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { LIABILITY_CATEGORIES, LiabilityCategory } from '@/types/enums';
import { NewLiability } from '@/hooks/useWealthData';

const CATEGORY_LABELS: Record<LiabilityCategory, string> = {
  home_loan: 'Home Loan', car_loan: 'Car Loan', personal_loan: 'Personal Loan',
  education_loan: 'Education Loan', credit_card: 'Credit Card', gold_loan: 'Gold Loan', other: 'Other',
};

interface AddLiabilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: NewLiability) => Promise<{ error: Error | null }>;
}

const emptyForm = () => ({
  name: '', category: '' as LiabilityCategory | '', institution: '',
  outstanding_amount: '', original_amount: '', interest_rate: '',
  emi_amount: '', start_date: '', end_date: '', currency: 'INR', notes: '',
});

export const AddLiabilityModal = ({ isOpen, onClose, onSubmit }: AddLiabilityModalProps) => {
  const [form, setForm] = useState(emptyForm());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const set = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) { setError('Liability name is required'); return; }
    if (!form.category) { setError('Please select a category'); return; }
    if (!form.outstanding_amount || isNaN(Number(form.outstanding_amount))) { setError('Outstanding amount is required'); return; }
    setIsSubmitting(true);
    const data: NewLiability = {
      name: form.name.trim(),
      category: form.category as LiabilityCategory,
      institution: form.institution || null,
      outstanding_amount: Number(form.outstanding_amount),
      original_amount: form.original_amount ? Number(form.original_amount) : null,
      interest_rate: form.interest_rate ? Number(form.interest_rate) : null,
      emi_amount: form.emi_amount ? Number(form.emi_amount) : null,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      currency: form.currency,
      notes: form.notes || null,
      is_active: true,
    };
    const { error: submitError } = await onSubmit(data);
    setIsSubmitting(false);
    if (submitError) { setError(submitError.message); return; }
    setForm(emptyForm());
    onClose();
  };

  const inputClass = "w-full px-3 py-2.5 rounded-lg border border-warmgray-200 dark:border-warmgray-700 bg-white dark:bg-[#1A1A1A] text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-forest-500 focus:border-transparent transition-all";
  const labelClass = "block text-xs font-semibold text-warmgray-600 dark:text-warmgray-400 uppercase tracking-wider mb-1.5";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="relative bg-white dark:bg-[#242424] rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col z-10">
            
            <div className="flex items-center justify-between px-6 py-5 border-b border-warmgray-100 dark:border-warmgray-800">
              <div>
                <h2 className="text-xl font-serif font-bold text-foreground">Add Liability</h2>
                <p className="text-xs text-warmgray-500 mt-0.5">Track loans, credit cards, and debts</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-warmgray-100 dark:hover:bg-warmgray-800 rounded-lg transition-colors">
                <X className="w-5 h-5 text-warmgray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
              <div className="px-6 py-5 space-y-5">
                {error && <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm px-4 py-3 rounded-lg border border-red-200 dark:border-red-800">{error}</div>}

                <div>
                  <label className={labelClass}>Liability Name *</label>
                  <input className={inputClass} placeholder="e.g. Home Loan — SBI" value={form.name} onChange={e => set('name', e.target.value)} />
                </div>

                <div>
                  <label className={labelClass}>Category *</label>
                  <div className="relative">
                    <select className={`${inputClass} appearance-none pr-8`} value={form.category} onChange={e => set('category', e.target.value)}>
                      <option value="">Select category...</option>
                      {LIABILITY_CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-warmgray-400 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Institution / Lender</label>
                  <input className={inputClass} placeholder="e.g. SBI, HDFC, Axis Bank" value={form.institution} onChange={e => set('institution', e.target.value)} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Outstanding Amount (₹) *</label>
                    <input className={inputClass} type="number" min="0" step="0.01" placeholder="0.00" value={form.outstanding_amount} onChange={e => set('outstanding_amount', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>Original Amount (₹)</label>
                    <input className={inputClass} type="number" min="0" step="0.01" placeholder="0.00" value={form.original_amount} onChange={e => set('original_amount', e.target.value)} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Interest Rate (% p.a.)</label>
                    <input className={inputClass} type="number" min="0" max="100" step="0.01" placeholder="e.g. 8.5" value={form.interest_rate} onChange={e => set('interest_rate', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>EMI Amount (₹/month)</label>
                    <input className={inputClass} type="number" min="0" step="0.01" placeholder="0.00" value={form.emi_amount} onChange={e => set('emi_amount', e.target.value)} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Start Date</label>
                    <input className={inputClass} type="date" value={form.start_date} onChange={e => set('start_date', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>End Date</label>
                    <input className={inputClass} type="date" value={form.end_date} onChange={e => set('end_date', e.target.value)} />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Notes</label>
                  <textarea className={`${inputClass} resize-none`} rows={2} placeholder="Optional notes..." value={form.notes} onChange={e => set('notes', e.target.value)} />
                </div>
              </div>
            </form>

            <div className="px-6 py-4 border-t border-warmgray-100 dark:border-warmgray-800 flex justify-end gap-3">
              <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
              <Button variant="danger" type="submit" isLoading={isSubmitting} onClick={handleSubmit}>Add Liability</Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
