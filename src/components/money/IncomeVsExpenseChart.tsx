"use client";
import React from 'react';
import {
  ComposedChart, Bar, Line, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine
} from 'recharts';
import currency from 'currency.js';

const fmt = (v: number) => currency(v, { symbol: '₹', separator: ',', precision: 0, pattern: '!#' }).format();

interface IncomeVsExpenseChartProps {
  data: { label: string; income: number; expense: number }[];
}

export const IncomeVsExpenseChart = ({ data }: IncomeVsExpenseChartProps) => {
  const enriched = data.map(d => ({
    ...d,
    savingsRate: d.income > 0 ? Math.round(((d.income - d.expense) / d.income) * 100) : 0,
  }));

  const avgSavings = enriched.reduce((s, d) => s + (d.income - d.expense), 0) / (enriched.length || 1);
  const avgRate = enriched.reduce((s, d) => s + d.savingsRate, 0) / (enriched.length || 1);

  if (data.every(d => d.income === 0 && d.expense === 0)) {
    return <div className="h-48 flex items-center justify-center text-warmgray-400 text-sm">No data yet — add income and expenses to see the chart.</div>;
  }

  return (
    <div className="space-y-4">
      {/* Summary banner */}
      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-green-500" />
          <span className="text-warmgray-500">Avg monthly savings:</span>
          <span className="font-bold text-foreground">{fmt(avgSavings)}</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-blue-500" />
          <span className="text-warmgray-500">Avg savings rate:</span>
          <span className={`font-bold ${avgRate >= 20 ? 'text-green-600' : avgRate > 0 ? 'text-yellow-500' : 'text-red-500'}`}>
            {avgRate.toFixed(1)}%
          </span>
        </div>
      </div>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={enriched} margin={{ top: 10, right: 20, left: 0, bottom: 0 }} barCategoryGap="30%">
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#888780' }} />
            <YAxis yAxisId="left" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#888780' }}
              tickFormatter={v => v === 0 ? '₹0' : `₹${(v / 1000).toFixed(0)}k`} />
            <YAxis yAxisId="right" orientation="right" axisLine={false} tickLine={false}
              tick={{ fontSize: 11, fill: '#888780' }} tickFormatter={v => `${v}%`} domain={[-20, 100]} />
            <Tooltip
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(v: any, name: any) => {
                if (name === 'savingsRate') return [`${Number(v).toFixed(1)}%`, 'Savings Rate'];
                return [fmt(Number(v)), name === 'income' ? 'Income' : 'Expenses'];
              }}
              contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgb(0 0 0 / 0.1)' }}
            />
            <Legend formatter={val => val === 'income' ? 'Income' : val === 'expense' ? 'Expenses' : 'Savings Rate %'}
              wrapperStyle={{ fontSize: 12 }} />
            <ReferenceLine yAxisId="left" y={0} stroke="#e5e7eb" />
            <Bar yAxisId="left" dataKey="income" fill="#22C55E" radius={[4, 4, 0, 0]} name="income" />
            <Bar yAxisId="left" dataKey="expense" fill="#EF4444" radius={[4, 4, 0, 0]} name="expense" />
            <Line yAxisId="right" type="monotone" dataKey="savingsRate" stroke="#3B82F6"
              strokeWidth={2} dot={{ r: 3, fill: '#3B82F6' }} name="savingsRate" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
