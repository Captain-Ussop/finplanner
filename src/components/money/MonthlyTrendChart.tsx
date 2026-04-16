"use client";
import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  Legend, ReferenceLine
} from 'recharts';
import currency from 'currency.js';

const fmt = (v: number) => currency(v, { symbol: '₹', separator: ',', precision: 0, pattern: '!#' }).format();

interface MonthlyTrendChartProps {
  data: { label: string; income: number; expense: number }[];
}

export const MonthlyTrendChart = ({ data }: MonthlyTrendChartProps) => {
  if (data.every(d => d.income === 0 && d.expense === 0)) {
    return <div className="h-48 flex items-center justify-center text-warmgray-400 text-sm">No data yet</div>;
  }

  const dataWithSavings = data.map(d => ({
    ...d,
    savings: d.income - d.expense,
    savingsRate: d.income > 0 ? Math.round(((d.income - d.expense) / d.income) * 100) : 0,
  }));

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dataWithSavings} margin={{ top: 20, right: 10, left: 0, bottom: 0 }} barCategoryGap="25%">
          <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#888780' }} />
          <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#888780' }}
            tickFormatter={v => v === 0 ? '₹0' : `₹${(v / 1000).toFixed(0)}k`} />
          <Tooltip
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(v: any, name: any) => [fmt(Number(v)), name === 'income' ? 'Income' : name === 'expense' ? 'Expenses' : 'Savings']}
            contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgb(0 0 0 / 0.1)' }}
          />
          <Legend formatter={(val) => val === 'income' ? 'Income' : val === 'expense' ? 'Expenses' : 'Savings'}
            wrapperStyle={{ fontSize: 12 }} />
          <ReferenceLine y={0} stroke="#e5e7eb" />
          <Bar dataKey="income" fill="#22C55E" radius={[4, 4, 0, 0]} name="income" />
          <Bar dataKey="expense" fill="#EF4444" radius={[4, 4, 0, 0]} name="expense" />
          <Bar dataKey="savings" fill="#3B82F6" radius={[4, 4, 0, 0]} name="savings" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
