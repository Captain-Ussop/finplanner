"use client";
import React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import currency from 'currency.js';

const fmt = (v: number) => currency(v, { symbol: '₹', separator: ',', precision: 0, pattern: '!#' }).format();

interface SpendingSummaryProps {
  totalExpenses: number;
  totalIncome: number;
  dailyAvg: number;
  topCategory: { label: string; amount: number } | null;
  savingsRate: number;
  periodLabel: string;
}

export const SpendingSummary = ({ totalExpenses, totalIncome, dailyAvg, topCategory, savingsRate, periodLabel }: SpendingSummaryProps) => {
  const savings = totalIncome - totalExpenses;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {/* Total Spent */}
      <div className="bg-white dark:bg-[#242424] rounded-2xl border border-warmgray-100 dark:border-warmgray-800 p-4">
        <p className="text-xs font-semibold text-warmgray-500 uppercase tracking-wider mb-2">Total Spent</p>
        <p className="text-2xl font-bold text-red-500">{fmt(totalExpenses)}</p>
        <p className="text-xs text-warmgray-400 mt-1">{periodLabel}</p>
      </div>

      {/* Total Income */}
      <div className="bg-white dark:bg-[#242424] rounded-2xl border border-warmgray-100 dark:border-warmgray-800 p-4">
        <p className="text-xs font-semibold text-warmgray-500 uppercase tracking-wider mb-2">Total Income</p>
        <p className="text-2xl font-bold text-green-600">{fmt(totalIncome)}</p>
        <div className="flex items-center gap-1 mt-1">
          {savings >= 0
            ? <TrendingUp className="w-3 h-3 text-green-500" />
            : <TrendingDown className="w-3 h-3 text-red-500" />}
          <p className={`text-xs font-medium ${savings >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            {savings >= 0 ? 'Saved' : 'Deficit'} {fmt(Math.abs(savings))}
          </p>
        </div>
      </div>

      {/* Daily Average */}
      <div className="bg-white dark:bg-[#242424] rounded-2xl border border-warmgray-100 dark:border-warmgray-800 p-4">
        <p className="text-xs font-semibold text-warmgray-500 uppercase tracking-wider mb-2">Daily Average</p>
        <p className="text-2xl font-bold text-foreground">{fmt(dailyAvg)}</p>
        <p className="text-xs text-warmgray-400 mt-1">per day</p>
      </div>

      {/* Savings Rate */}
      <div className="bg-white dark:bg-[#242424] rounded-2xl border border-warmgray-100 dark:border-warmgray-800 p-4">
        <p className="text-xs font-semibold text-warmgray-500 uppercase tracking-wider mb-2">Savings Rate</p>
        <div className="flex items-end gap-1">
          <p className={`text-2xl font-bold ${savingsRate >= 20 ? 'text-green-600' : savingsRate > 0 ? 'text-yellow-500' : 'text-red-500'}`}>
            {savingsRate > 0 ? savingsRate.toFixed(0) : '0'}%
          </p>
        </div>
        <div className="mt-2 h-1.5 rounded-full bg-warmgray-100 dark:bg-warmgray-700 overflow-hidden">
          <div className={`h-full rounded-full transition-all ${savingsRate >= 20 ? 'bg-green-500' : savingsRate > 0 ? 'bg-yellow-400' : 'bg-red-500'}`}
            style={{ width: `${Math.min(Math.max(savingsRate, 0), 100)}%` }} />
        </div>
        {topCategory && <p className="text-xs text-warmgray-400 mt-1.5">Top: {topCategory.label} ({fmt(topCategory.amount)})</p>}
      </div>
    </div>
  );
};
