"use client";
import React from 'react';
import currency from 'currency.js';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Card } from '@/components/ui/Card';
import Link from 'next/link';
import { Asset } from '@/types/database';

const formatINR = (value: number) => currency(value, { symbol: '₹', separator: ',', precision: 0, pattern: `!#` }).format();

const CATEGORY_COLORS: Record<string, string> = {
  equity: '#2E7D32',
  mutual_fund: '#1B5E20',
  gold: '#BA7517',
  real_estate: '#185FA5',
  fixed_deposit: '#534AB7',
  cash: '#888780',
  crypto: '#D85A30',
  other: '#9E9E9E'
};

const formatCategoryName = (cat: string) => {
  return cat.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

interface AllocationCardProps {
  assets: Asset[];
  isLoading: boolean;
}

export const AllocationCard = ({ assets, isLoading }: AllocationCardProps) => {
  if (isLoading) {
    return (
      <Card className="animate-pulse h-96 border-none shadow-xl">
        <div className="h-full bg-warmgray-100 dark:bg-warmgray-800 rounded-lg"></div>
      </Card>
    );
  }

  const totalAssets = assets.reduce((sum, a) => sum + Number(a.current_value || 0), 0);
  const hasAssets = totalAssets > 0;

  // Aggregate by category
  const allocation = assets.reduce((acc, asset) => {
    const val = Number(asset.current_value || 0);
    if (!acc[asset.category]) acc[asset.category] = 0;
    acc[asset.category] += val;
    return acc;
  }, {} as Record<string, number>);

  const chartData = Object.keys(allocation).map(key => ({
    name: key,
    value: allocation[key],
    percentage: ((allocation[key] / totalAssets) * 100).toFixed(1)
  })).sort((a, b) => b.value - a.value);

  return (
    <Card className="flex flex-col h-full shadow-xl">
      <div className="mb-6">
        <h3 className="text-lg font-serif font-bold text-foreground">Asset allocation</h3>
        <p className="text-sm text-warmgray-500 dark:text-warmgray-400">By category</p>
      </div>

      <div className="flex-1 flex flex-col justify-center min-h-[250px]">
        {!hasAssets ? (
          <div className="flex flex-col items-center justify-center text-center h-full">
            <p className="text-warmgray-500 dark:text-warmgray-400 mb-3">No assets tracking yet</p>
            <Link href="/wealth" className="text-sm text-forest-600 dark:text-forest-400 font-medium hover:underline">
              Add assets to see allocation →
            </Link>
          </div>
        ) : (
           <>
            <div className="h-48 mb-6 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip 
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={(value: any) => formatINR(Number(value))}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    labelFormatter={(label: any) => formatCategoryName(String(label))}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="none"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || CATEGORY_COLORS.other} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                 <span className="text-xs text-warmgray-500 font-semibold uppercase tracking-wider">Total</span>
                 <span className="text-sm font-bold text-foreground">{formatINR(totalAssets)}</span>
              </div>
            </div>

            <div className="space-y-3 overflow-y-auto pr-2 max-h-40 custom-scrollbar">
              {chartData.map((item) => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center">
                    <div 
                      className="w-3 h-3 rounded-full mr-3 shrink-0" 
                      style={{ backgroundColor: CATEGORY_COLORS[item.name] || CATEGORY_COLORS.other }}
                    />
                    <span className="text-warmgray-700 dark:text-warmgray-300 truncate max-w-[100px]" title={formatCategoryName(item.name)}>
                      {formatCategoryName(item.name)}
                    </span>
                  </div>
                  <div className="flex items-center text-right shrink-0">
                    <span className="font-medium text-foreground mr-3">{formatINR(item.value)}</span>
                    <span className="text-warmgray-500 w-10 text-right">{item.percentage}%</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </Card>
  );
};
