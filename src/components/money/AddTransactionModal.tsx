"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, IndianRupee } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { CategorySelector } from '@/components/money/CategorySelector';
import { NewTransaction } from '@/hooks/useMoneyData';
import { TransactionType } from '@/types/enums';
import { format } from 'date-fns';

interface AddTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: NewTransaction) => Promise<{ error: Error | null }>;
  initialType?: TransactionType;
  editTransaction?: { id: string; type: TransactionType; amount: number; category: string; description: string | null; date: string };
  onUpdate?: (id: string, data: Partial<NewTransaction>) => Promise<{ error: Error | null }>;
}

export const AddTransactionModal = ({ isOpen, onClose, onSubmit, initialType = 'expense', editTransaction, onUpdate }: AddTransactionModalProps) => {
  const [type, setType] = useState<TransactionType>(editTransaction?.type || initialType);
  const [amount, setAmount] = useState(editTransaction ? String(editTransaction.amount) : '');
  const [category, setCategory] = useState(editTransaction?.category || '');
  const [description, setDescription] = useState(editTransaction?.description || '');
  const [date, setDate] = useState(editTransaction?.date || format(new Date(), 'yyyy-MM-dd'));
  const [tags, setTags] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'amount' | 'category' | 'details'>(editTransaction ? 'details' : 'amount');

  const isEditing = !!editTransaction;

  const handleTypeChange = (t: TransactionType) => {
    setType(t);
    setCategory('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) { setError('Enter a valid amount'); return; }
    if (!category) { setError('Please select a category'); return; }
    setIsSubmitting(true);

    const data: NewTransaction = {
      type,
      amount: Number(amount),
      currency: 'INR',
      category,
      description: description.trim() || null,
      date,
      is_recurring: false,
      recurring_id: null,
      tags: tags.trim() ? tags.split(',').map(t => t.trim()).filter(Boolean) : null,
    };

    let result;
    if (isEditing && onUpdate) {
      result = await onUpdate(editTransaction.id, data);
    } else {
      result = await onSubmit(data);
    }

    setIsSubmitting(false);
    if (result.error) { setError(result.error.message); return; }

    // Reset
    setAmount(''); setCategory(''); setDescription(''); setTags('');
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setStep('amount');
    onClose();
  };

  const handleClose = () => {
    setAmount(''); setCategory(''); setDescription(''); setError(''); setStep('amount');
    onClose();
  };

  const inputClass = "w-full px-3 py-2.5 rounded-lg border border-warmgray-200 dark:border-warmgray-700 bg-white dark:bg-[#1A1A1A] text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-forest-500 transition-all";

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={handleClose} />

          <motion.div
            initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 100 }}
            transition={{ type: 'spring', stiffness: 400, damping: 35 }}
            className="relative bg-white dark:bg-[#242424] rounded-t-2xl sm:rounded-2xl shadow-2xl w-full sm:max-w-md max-h-[92vh] overflow-hidden flex flex-col z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-warmgray-100 dark:border-warmgray-800">
              <h2 className="text-lg font-serif font-bold text-foreground">
                {isEditing ? 'Edit Transaction' : step === 'amount' ? 'How much?' : step === 'category' ? 'Category' : 'Details'}
              </h2>
              <button onClick={handleClose} className="p-1.5 hover:bg-warmgray-100 dark:hover:bg-warmgray-800 rounded-lg transition-colors">
                <X className="w-5 h-5 text-warmgray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
              {/* Type toggle */}
              <div className="px-5 pt-4">
                <div className="flex rounded-xl border border-warmgray-200 dark:border-warmgray-700 overflow-hidden">
                  {(['expense', 'income'] as TransactionType[]).map(t => (
                    <button key={t} type="button" onClick={() => handleTypeChange(t)}
                      className={`flex-1 py-2.5 text-sm font-semibold transition-colors capitalize ${type === t
                        ? t === 'expense' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
                        : 'text-warmgray-500 hover:bg-warmgray-50 dark:hover:bg-warmgray-800'}`}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="px-5 py-4 space-y-5">
                {error && <div className="bg-red-50 dark:bg-red-900/20 text-red-600 text-sm px-4 py-3 rounded-lg">{error}</div>}

                {/* Amount — always visible */}
                <div>
                  <label className="block text-xs font-semibold text-warmgray-500 uppercase tracking-wider mb-2">Amount *</label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-warmgray-400" />
                    <input
                      type="number" min="0" step="0.01" inputMode="decimal"
                      placeholder="0.00"
                      value={amount} onChange={e => setAmount(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 text-2xl font-bold rounded-xl border border-warmgray-200 dark:border-warmgray-700 bg-white dark:bg-[#1A1A1A] text-foreground focus:outline-none focus:ring-2 focus:ring-forest-500 transition-all"
                      autoFocus
                    />
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-semibold text-warmgray-500 uppercase tracking-wider mb-3">Category *</label>
                  <CategorySelector type={type} selected={category} onChange={setCategory} />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-warmgray-500 uppercase tracking-wider mb-2">Description</label>
                  <input className={inputClass} placeholder="What was it for?" value={description} onChange={e => setDescription(e.target.value)} />
                </div>

                {/* Date */}
                <div>
                  <label className="block text-xs font-semibold text-warmgray-500 uppercase tracking-wider mb-2">Date</label>
                  <input className={inputClass} type="date" value={date} onChange={e => setDate(e.target.value)} />
                </div>

                {/* Tags */}
                <div>
                  <label className="block text-xs font-semibold text-warmgray-500 uppercase tracking-wider mb-2">Tags <span className="text-warmgray-400 normal-case font-normal">(comma separated)</span></label>
                  <input className={inputClass} placeholder="weekend, work, recurring..." value={tags} onChange={e => setTags(e.target.value)} />
                </div>
              </div>
            </form>

            <div className="px-5 py-4 border-t border-warmgray-100 dark:border-warmgray-800 flex gap-3">
              <Button variant="ghost" type="button" onClick={handleClose} className="flex-1">Cancel</Button>
              <Button
                variant={type === 'expense' ? 'danger' : 'primary'}
                type="submit" isLoading={isSubmitting}
                onClick={handleSubmit}
                className={`flex-1 ${type === 'income' ? '!bg-green-600 hover:!bg-green-700' : ''}`}
              >
                {isEditing ? 'Save Changes' : `Add ${type === 'expense' ? 'Expense' : 'Income'}`}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
