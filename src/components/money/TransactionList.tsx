"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { Trash2, Pencil } from 'lucide-react';
import { Transaction } from '@/types/database';
import { EXPENSE_CATEGORY_META, INCOME_CATEGORY_META } from '@/components/money/CategorySelector';
import { format, parseISO, isToday, isYesterday } from 'date-fns';
import currency from 'currency.js';

const fmt = (v: number) => currency(v, { symbol: '₹', separator: ',', precision: 0, pattern: '!#' }).format();

function groupByDate(transactions: Transaction[]): Record<string, Transaction[]> {
  const groups: Record<string, Transaction[]> = {};
  transactions.forEach(t => {
    if (!groups[t.date]) groups[t.date] = [];
    groups[t.date].push(t);
  });
  return groups;
}

function formatDateLabel(dateStr: string): string {
  const d = parseISO(dateStr);
  if (isToday(d)) return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMMM d, yyyy');
}

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => Promise<{ error: Error | null }>;
  onEdit: (tx: Transaction) => void;
  emptyMessage?: string;
  emptyIcon?: string;
}

export const TransactionList = ({ transactions, onDelete, onEdit, emptyMessage = 'No transactions yet', emptyIcon = '📋' }: TransactionListProps) => {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-5xl mb-4">{emptyIcon}</div>
        <p className="text-warmgray-500 dark:text-warmgray-400">{emptyMessage}</p>
      </div>
    );
  }

  const groups = groupByDate(transactions);
  const sortedDates = Object.keys(groups).sort((a, b) => b.localeCompare(a));

  return (
    <div className="space-y-6">
      {sortedDates.map(date => {
        const dayTotal = groups[date].reduce((s, t) => {
          return t.type === 'expense' ? s - Number(t.amount) : s + Number(t.amount);
        }, 0);

        return (
          <div key={date}>
            {/* Date header */}
            <div className="flex items-center justify-between mb-2 px-1">
              <h3 className="text-xs font-bold text-warmgray-500 dark:text-warmgray-400 uppercase tracking-widest">
                {formatDateLabel(date)}
              </h3>
              <span className={`text-xs font-semibold ${dayTotal >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                {dayTotal >= 0 ? '+' : ''}{fmt(Math.abs(dayTotal))}
              </span>
            </div>

            {/* Transaction rows */}
            <div className="bg-white dark:bg-[#242424] rounded-2xl border border-warmgray-100 dark:border-warmgray-800 overflow-hidden divide-y divide-warmgray-50 dark:divide-warmgray-800/50">
              {groups[date].map((tx, idx) => {
                const isExpense = tx.type === 'expense';
                const meta = isExpense ? EXPENSE_CATEGORY_META[tx.category] : INCOME_CATEGORY_META[tx.category];
                const Icon = meta?.icon;
                const color = meta?.color || '#888';
                const bg = meta?.bg || '#F9FAFB';

                return (
                  <motion.div
                    key={tx.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03 }}
                    className="flex items-center gap-3 px-4 py-3.5 hover:bg-warmgray-50 dark:hover:bg-white/5 group transition-colors"
                  >
                    {/* Category icon */}
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: bg }}>
                      {Icon && <Icon className="w-5 h-5" style={{ color }} />}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        {tx.description || meta?.label || tx.category}
                      </p>
                      <p className="text-xs text-warmgray-400 mt-0.5">{meta?.label || tx.category}</p>
                    </div>

                    {/* Amount */}
                    <div className="text-right shrink-0">
                      <p className={`font-bold text-sm ${isExpense ? 'text-red-500' : 'text-green-600'}`}>
                        {isExpense ? '-' : '+'}{fmt(Number(tx.amount))}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <button onClick={() => onEdit(tx)}
                        className="p-1.5 text-warmgray-400 hover:text-forest-600 hover:bg-forest-50 dark:hover:bg-forest-900/30 rounded-lg transition-all">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => onDelete(tx.id)}
                        className="p-1.5 text-warmgray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
