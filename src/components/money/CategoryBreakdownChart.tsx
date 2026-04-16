"use client";
import React, { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Sector } from 'recharts';
import { EXPENSE_CATEGORY_META } from '@/components/money/CategorySelector';
import currency from 'currency.js';

const fmt = (v: number) => currency(v, { symbol: '₹', separator: ',', precision: 0, pattern: '!#' }).format();

interface CategoryBreakdownChartProps {
  data: { category: string; amount: number }[];
  total: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const renderActiveShape = (props: any) => {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill, payload, percent } = props;
  return (
    <g>
      <text x={cx} y={cy - 8} textAnchor="middle" className="fill-foreground" style={{ fontSize: 18, fontWeight: 700, fontFamily: 'DM Serif Display' }}>
        {fmt(payload.amount)}
      </text>
      <text x={cx} y={cy + 14} textAnchor="middle" style={{ fontSize: 12, fill: '#888780' }}>
        {(percent * 100).toFixed(1)}%
      </text>
      <Sector cx={cx} cy={cy} innerRadius={innerRadius} outerRadius={outerRadius + 6} startAngle={startAngle} endAngle={endAngle} fill={fill} />
      <Sector cx={cx} cy={cy} innerRadius={outerRadius + 10} outerRadius={outerRadius + 14} startAngle={startAngle} endAngle={endAngle} fill={fill} />
    </g>
  );
};

export const CategoryBreakdownChart = ({ data, total }: CategoryBreakdownChartProps) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const chartData = data.map(d => ({
    ...d,
    name: EXPENSE_CATEGORY_META[d.category]?.label || d.category,
    color: EXPENSE_CATEGORY_META[d.category]?.color || '#888',
    pct: total > 0 ? ((d.amount / total) * 100).toFixed(1) : '0',
  }));

  if (chartData.length === 0) return (
    <div className="h-48 flex items-center justify-center text-warmgray-400 text-sm">No expense data</div>
  );

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <div className="h-56 w-full lg:w-56 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
            {React.createElement(Pie as any, {
              activeShape: renderActiveShape,
              data: chartData,
              cx: '50%', cy: '50%',
              innerRadius: 65, outerRadius: 85,
              dataKey: 'amount',
              activeIndex: activeIndex,
              onMouseEnter: (_: unknown, index: number) => setActiveIndex(index),
              stroke: 'none',
              children: chartData.map((entry, i) => <Cell key={i} fill={entry.color} />),
            })}
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="flex-1 space-y-2.5 overflow-y-auto max-h-56">
        {chartData.map((item, i) => (
          <button key={item.category} onClick={() => setActiveIndex(i)}
            className={`w-full flex items-center justify-between p-2.5 rounded-xl transition-all ${i === activeIndex ? 'bg-warmgray-50 dark:bg-white/5' : 'hover:bg-warmgray-50 dark:hover:bg-white/5'}`}>
            <div className="flex items-center gap-2.5">
              <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
              <span className="text-sm font-medium text-foreground">{item.name}</span>
            </div>
            <div className="flex items-center gap-3 text-right">
              <span className="text-sm font-bold text-foreground">{fmt(item.amount)}</span>
              <span className="text-xs text-warmgray-400 w-10">{item.pct}%</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
