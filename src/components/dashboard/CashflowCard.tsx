"use client";
import React, { useState } from 'react';
import currency from 'currency.js';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Card } from '@/components/ui/Card';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { format, subMonths, isSameMonth, parseISO } from 'date-fns';
import { Transaction } from '@/types/database';

const formatINR = (value: number) => currency(value, { symbol: '₹', separator: ',', precision: 0, pattern: `!#` }).format();

interface CashflowCardProps {
  transactions: Transaction[];
  isLoading: boolean;
}

export const CashflowCard = ({ transactions, isLoading }: CashflowCardProps) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  if (isLoading) {
    return (
      <Card className="animate-pulse h-96 border-none shadow-xl">
        <div className="h-full bg-warmgray-100 dark:bg-warmgray-800 rounded-lg"></div>
      </Card>
    );
  }

  // Generate last 6 months data for chart
  const monthsData = Array.from({ length: 6 }).map((_, i) => {
    const d = subMonths(new Date(), 5 - i);
    const monthTx = transactions.filter(t => isSameMonth(parseISO(t.date), d));
    
    const income = monthTx.filter(t => t.type === 'income').reduce((sum, t) => sum + Number(t.amount), 0);
    const expenses = monthTx.filter(t => t.type === 'expense').reduce((sum, t) => sum + Number(t.amount), 0);
    
    return {
      name: format(d, 'MMM'),
      fullDate: d,
      income,
      expenses
    };
  });

  // Calculate summary for selected month
  const selectedMonthData = monthsData.find(m => isSameMonth(m.fullDate, currentDate)) || { income: 0, expenses: 0 };
  const saved = selectedMonthData.income - selectedMonthData.expenses;
  const savingsRate = selectedMonthData.income > 0 ? ((saved / selectedMonthData.income) * 100).toFixed(1) : '0.0';

  const hasNoData = selectedMonthData.income === 0 && selectedMonthData.expenses === 0;

  const handlePrevMonth = () => setCurrentDate(prev => subMonths(prev, 1));
  const handleNextMonth = () => setCurrentDate(prev => subMonths(prev, -1));

  return (
    <Card className="flex flex-col h-full shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-serif font-bold text-foreground">Cashflow</h3>
        <div className="flex space-x-3 text-sm">
          <Link href="/money?tab=income" className="text-forest-600 dark:text-forest-400 hover:underline font-medium">Income →</Link>
          <Link href="/money?tab=expenses" className="text-red-500 dark:text-red-400 hover:underline font-medium">Expenses →</Link>
        </div>
      </div>

      <div className="flex items-center justify-between bg-warmgray-50 dark:bg-[#1A1A1A] rounded-lg p-2 mb-6">
        <button onClick={handlePrevMonth} className="p-1 hover:bg-warmgray-200 dark:hover:bg-warmgray-700 rounded transition-colors">
          <ChevronLeft className="w-5 h-5 text-warmgray-600 dark:text-warmgray-300" />
        </button>
        <span className="font-semibold text-warmgray-800 dark:text-warmgray-200">
          {format(currentDate, 'MMMM yyyy')}
        </span>
        <button onClick={handleNextMonth} className="p-1 hover:bg-warmgray-200 dark:hover:bg-warmgray-700 rounded transition-colors" disabled={isSameMonth(currentDate, new Date())}>
          <ChevronRight className={`w-5 h-5 ${isSameMonth(currentDate, new Date()) ? 'text-warmgray-300 dark:text-warmgray-600' : 'text-warmgray-600 dark:text-warmgray-300'}`} />
        </button>
      </div>

      <div className="flex-1 min-h-[200px] mb-6">
        {hasNoData ? (
          <div className="h-full flex flex-col items-center justify-center text-center">
            <p className="text-warmgray-500 dark:text-warmgray-400 mb-3">No transactions for {format(currentDate, 'MMMM yyyy')}</p>
            <Link href="/money" className="text-sm text-forest-600 dark:text-forest-400 font-medium hover:underline">
              Add income & expenses →
            </Link>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthsData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
               <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888780' }} dy={10} />
               <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
               <Bar dataKey="income" stackId="a" fill="#2E7D32" radius={[0, 0, 4, 4]} />
               <Bar dataKey="expenses" stackId="a" fill="#D32F2F" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="pt-4 border-t border-warmgray-200 dark:border-warmgray-700 text-sm flex flex-col sm:flex-row justify-between items-center text-warmgray-600 dark:text-warmgray-300 gap-2 sm:gap-0">
        <div><span className="font-medium text-forest-700 dark:text-forest-400">Income:</span> {formatINR(selectedMonthData.income)}</div>
        <div className="hidden sm:block text-warmgray-300">|</div>
        <div><span className="font-medium text-red-600 dark:text-red-400">Expenses:</span> {formatINR(selectedMonthData.expenses)}</div>
        <div className="hidden sm:block text-warmgray-300">|</div>
        <div><span className="font-medium text-foreground">Saved:</span> {formatINR(saved)} ({savingsRate}%)</div>
      </div>
    </Card>
  );
};
