"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ASSET_CATEGORIES, AssetCategory } from '@/types/enums';
import { NewAsset } from '@/hooks/useWealthData';

const CATEGORY_LABELS: Record<AssetCategory, string> = {
  equity: 'Equity / Stocks', mutual_fund: 'Mutual Fund', etf: 'ETF',
  fixed_deposit: 'Fixed Deposit', recurring_deposit: 'Recurring Deposit',
  ppf: 'PPF', epf: 'EPF', nps: 'NPS', sgb: 'Sovereign Gold Bond',
  ulip: 'ULIP', elss: 'ELSS', gold: 'Gold', crypto: 'Crypto',
  real_estate: 'Real Estate', cash: 'Cash / Savings', bonds: 'Bonds',
  p2p: 'P2P Lending', other: 'Other',
};

const COMMON_INSTITUTIONS = [
  'Zerodha', 'Groww', 'Kuvera', 'Coin by Zerodha', 'HDFC Bank', 'SBI',
  'ICICI Bank', 'Axis Bank', 'Kotak Mahindra', 'Paytm Money', 'ET Money',
  'PPFAS', 'Mirae Asset', 'HDFC AMC', 'SBI Mutual Fund', 'EPFO',
];

const CATEGORIES_WITH_INTEREST = ['fixed_deposit', 'recurring_deposit', 'ppf', 'epf', 'nps', 'bonds', 'p2p'];
const CATEGORIES_WITH_MATURITY = ['fixed_deposit', 'recurring_deposit', 'bonds'];
const CATEGORIES_WITH_UNITS = ['equity', 'mutual_fund', 'etf', 'elss', 'sgb', 'gold', 'crypto'];

interface AddAssetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: NewAsset) => Promise<{ error: Error | null }>;
}

const emptyForm = () => ({
  name: '', category: '' as AssetCategory | '', institution: '',
  current_value: '', invested_value: '', currency: 'INR',
  units: '', purchase_date: '', maturity_date: '', interest_rate: '', notes: '',
});

export const AddAssetModal = ({ isOpen, onClose, onSubmit }: AddAssetModalProps) => {
  const [form, setForm] = useState(emptyForm());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [instSuggestions, setInstSuggestions] = useState<string[]>([]);

  const cat = form.category as AssetCategory;
  const showUnits = CATEGORIES_WITH_UNITS.includes(cat);
  const showInterest = CATEGORIES_WITH_INTEREST.includes(cat);
  const showMaturity = CATEGORIES_WITH_MATURITY.includes(cat);

  const set = (key: string, val: string) => setForm(f => ({ ...f, [key]: val }));

  const handleInstChange = (val: string) => {
    set('institution', val);
    setInstSuggestions(val.length > 0 ? COMMON_INSTITUTIONS.filter(i => i.toLowerCase().includes(val.toLowerCase())).slice(0, 5) : []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) { setError('Asset name is required'); return; }
    if (!form.category) { setError('Please select a category'); return; }
    if (!form.current_value || isNaN(Number(form.current_value))) { setError('Current value is required'); return; }
    setIsSubmitting(true);
    const data: NewAsset = {
      name: form.name.trim(),
      category: form.category as AssetCategory,
      institution: form.institution || null,
      current_value: Number(form.current_value),
      invested_value: form.invested_value ? Number(form.invested_value) : null,
      currency: form.currency,
      units: form.units ? Number(form.units) : null,
      purchase_date: form.purchase_date || null,
      maturity_date: form.maturity_date || null,
      interest_rate: form.interest_rate ? Number(form.interest_rate) : null,
      notes: form.notes || null,
      subcategory: null,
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
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-warmgray-100 dark:border-warmgray-800">
              <div>
                <h2 className="text-xl font-serif font-bold text-foreground">Add Asset</h2>
                <p className="text-xs text-warmgray-500 mt-0.5">Track your investments and savings</p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-warmgray-100 dark:hover:bg-warmgray-800 rounded-lg transition-colors">
                <X className="w-5 h-5 text-warmgray-500" />
              </button>
            </div>
            {/* Body */}
            <form onSubmit={handleSubmit} className="overflow-y-auto flex-1">
              <div className="px-6 py-5 space-y-5">
                {error && <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm px-4 py-3 rounded-lg border border-red-200 dark:border-red-800">{error}</div>}

                {/* Name */}
                <div>
                  <label className={labelClass}>Asset Name *</label>
                  <input className={inputClass} placeholder="e.g. Zerodha — HDFC Bank" value={form.name} onChange={e => set('name', e.target.value)} />
                </div>

                {/* Category */}
                <div>
                  <label className={labelClass}>Category *</label>
                  <div className="relative">
                    <select className={`${inputClass} appearance-none pr-8`} value={form.category} onChange={e => set('category', e.target.value)}>
                      <option value="">Select category...</option>
                      {ASSET_CATEGORIES.map(c => <option key={c} value={c}>{CATEGORY_LABELS[c]}</option>)}
                    </select>
                    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-warmgray-400 pointer-events-none" />
                  </div>
                </div>

                {/* Institution */}
                <div className="relative">
                  <label className={labelClass}>Institution</label>
                  <input className={inputClass} placeholder="e.g. Zerodha, SBI, HDFC..." value={form.institution} onChange={e => handleInstChange(e.target.value)} autoComplete="off" />
                  {instSuggestions.length > 0 && (
                    <div className="absolute z-10 w-full bg-white dark:bg-[#2C2C2C] border border-warmgray-200 dark:border-warmgray-700 rounded-lg mt-1 shadow-lg overflow-hidden">
                      {instSuggestions.map(s => (
                        <button key={s} type="button" className="w-full text-left px-3 py-2 text-sm hover:bg-cream-50 dark:hover:bg-[#333] transition-colors"
                          onClick={() => { set('institution', s); setInstSuggestions([]); }}>{s}</button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Values row */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Current Value (₹) *</label>
                    <input className={inputClass} type="number" min="0" step="0.01" placeholder="0.00" value={form.current_value} onChange={e => set('current_value', e.target.value)} />
                  </div>
                  <div>
                    <label className={labelClass}>Invested Value (₹)</label>
                    <input className={inputClass} type="number" min="0" step="0.01" placeholder="0.00" value={form.invested_value} onChange={e => set('invested_value', e.target.value)} />
                  </div>
                </div>

                {/* Units (conditional) */}
                {showUnits && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Units / Shares</label>
                      <input className={inputClass} type="number" min="0" step="0.000001" placeholder="0" value={form.units} onChange={e => set('units', e.target.value)} />
                    </div>
                    <div>
                      <label className={labelClass}>Currency</label>
                      <select className={`${inputClass} appearance-none`} value={form.currency} onChange={e => set('currency', e.target.value)}>
                        <option value="INR">₹ INR</option>
                        <option value="USD">$ USD</option>
                        <option value="EUR">€ EUR</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* Interest rate (conditional) */}
                {showInterest && (
                  <div>
                    <label className={labelClass}>Interest Rate (%)</label>
                    <input className={inputClass} type="number" min="0" max="100" step="0.01" placeholder="e.g. 7.1" value={form.interest_rate} onChange={e => set('interest_rate', e.target.value)} />
                  </div>
                )}

                {/* Dates */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Purchase Date</label>
                    <input className={inputClass} type="date" value={form.purchase_date} onChange={e => set('purchase_date', e.target.value)} />
                  </div>
                  {showMaturity && (
                    <div>
                      <label className={labelClass}>Maturity Date</label>
                      <input className={inputClass} type="date" value={form.maturity_date} onChange={e => set('maturity_date', e.target.value)} />
                    </div>
                  )}
                </div>

                {/* Notes */}
                <div>
                  <label className={labelClass}>Notes</label>
                  <textarea className={`${inputClass} resize-none`} rows={2} placeholder="Optional notes..." value={form.notes} onChange={e => set('notes', e.target.value)} />
                </div>
              </div>
            </form>
            {/* Footer */}
            <div className="px-6 py-4 border-t border-warmgray-100 dark:border-warmgray-800 flex justify-end gap-3">
              <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
              <Button variant="primary" type="submit" isLoading={isSubmitting} onClick={handleSubmit}>Add Asset</Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
