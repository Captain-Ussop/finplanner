"use client";
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import currency from 'currency.js';
import { getDaysInMonth } from 'date-fns';

const fmt = (v: number) => currency(v, { symbol: '₹', separator: ',', precision: 0, pattern: '!#' }).format();

interface DailySpendingChartProps {
  data: { date: string; label: string; daily: number; cumulative: number }[];
  budgetLimit?: number;
}

export const DailySpendingChart = ({ data, budgetLimit }: DailySpendingChartProps) => {
  if (data.length === 0) {
    return <div className="h-48 flex items-center justify-center text-warmgray-400 text-sm">No spending data this month</div>;
  }

  // Project month-end total based on current velocity
  const today = data.length;
  const totalDays = getDaysInMonth(new Date());
  const currentTotal = data[data.length - 1]?.cumulative || 0;
  const dailyVelocity = today > 0 ? currentTotal / today : 0;
  const projectedTotal = Math.round(dailyVelocity * totalDays);

  // Build projected extension (dotted)
  const projectedData = data.map(d => ({ ...d, projected: null as number | null }));
  if (today < totalDays) {
    projectedData[data.length - 1] = { ...projectedData[data.length - 1], projected: currentTotal };
    projectedData.push({
      date: 'projected',
      label: `${totalDays}`,
      daily: 0,
      cumulative: currentTotal,
      projected: projectedTotal,
    });
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4 text-sm">
        <div>
          <span className="text-warmgray-500">Spent so far: </span>
          <span className="font-bold text-red-500">{fmt(currentTotal)}</span>
        </div>
        <div>
          <span className="text-warmgray-500">Projected month-end: </span>
          <span className="font-bold text-foreground">{fmt(projectedTotal)}</span>
        </div>
        {budgetLimit && (
          <div>
            <span className="text-warmgray-500">Budget: </span>
            <span className={`font-bold ${projectedTotal > budgetLimit ? 'text-red-500' : 'text-green-600'}`}>{fmt(budgetLimit)}</span>
          </div>
        )}
      </div>

      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={projectedData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="cumGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#EF4444" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="projGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#F97316" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#F97316" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#888780' }}
              interval={4} />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#888780' }}
              tickFormatter={v => v === 0 ? '₹0' : `₹${(v / 1000).toFixed(0)}k`} />
            <Tooltip
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              formatter={(v: any, name: any) => [fmt(Number(v)), name === 'cumulative' ? 'Cumulative' : 'Projected']}
              contentStyle={{ borderRadius: '10px', border: 'none', boxShadow: '0 4px 12px rgb(0 0 0 / 0.1)' }}
            />
            {budgetLimit && (
              <ReferenceLine y={budgetLimit} stroke="#F59E0B" strokeDasharray="4 4"
                label={{ value: 'Budget', fontSize: 10, fill: '#F59E0B', position: 'right' }} />
            )}
            <Area type="monotone" dataKey="cumulative" stroke="#EF4444" strokeWidth={2}
              fill="url(#cumGrad)" dot={false} connectNulls />
            <Area type="monotone" dataKey="projected" stroke="#F97316" strokeWidth={2}
              strokeDasharray="5 5" fill="url(#projGrad)" dot={false} connectNulls />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
