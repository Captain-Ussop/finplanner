"use client";
import React from 'react';
import currency from 'currency.js';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';
import { Card } from '@/components/ui/Card';
import { Wallet, CreditCard, PieChart, Heart, Plus } from 'lucide-react';
import Link from 'next/link';
import { DashboardMetrics, DashboardData } from '@/hooks/useDashboardData';

// Format INR properly
const formatINR = (value: number) => {
  return currency(value, { symbol: '₹', separator: ',', precision: 0, pattern: `!#` }).format();
};

interface NetWorthCardProps {
  metrics?: DashboardMetrics;
  snapshots?: DashboardData['snapshots'];
  isLoading: boolean;
}

export const NetWorthCard = ({ metrics, snapshots, isLoading }: NetWorthCardProps) => {
  if (isLoading) {
    return (
      <Card className="animate-pulse h-64 border-none shadow-xl">
        <div className="h-full bg-warmgray-100 dark:bg-warmgray-800 rounded-lg"></div>
      </Card>
    );
  }

  const isEmpty = !snapshots || snapshots.length === 0 || metrics?.totalAssets === 0;

  // Calculate trend
  let trend = 0;
  let trendLabel = '';
  if (snapshots && snapshots.length >= 2) {
    const current = snapshots[snapshots.length - 1].net_worth || 0;
    const previous = snapshots[snapshots.length - 2].net_worth || 0;
    if (previous > 0) {
      trend = ((current - previous) / previous) * 100;
      trendLabel = `${trend > 0 ? '↑' : '↓'} ${Math.abs(trend).toFixed(1)}% from last month`;
    }
  }

  // Map snapshots to chart data
  const chartData = (snapshots || []).map((s) => ({
    name: s.date,
    value: s.net_worth || 0
  }));

  return (
    <Card className="w-full flex flex-col md:flex-row p-0 overflow-hidden shadow-xl border-warmgray-200 dark:border-warmgray-700">
      {/* Left Section (60%) */}
      <div className="flex-1 md:w-[60%] p-6 md:p-8 border-b md:border-b-0 md:border-r border-warmgray-200 dark:border-warmgray-700 bg-white dark:bg-[#242424] flex flex-col justify-between">
        <div>
          <h2 className="text-xs font-semibold text-warmgray-500 uppercase tracking-widest mb-2">NET WORTH · ₹ INR</h2>
          <div className="flex items-baseline space-x-3">
            <span className="font-serif text-4xl md:text-5xl font-bold text-forest-800 dark:text-forest-400 tracking-tight">
              {formatINR(metrics?.netWorth || 0)}
            </span>
          </div>
          {!isEmpty && trendLabel && (
            <div className={`mt-2 text-sm font-medium ${trend >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500 dark:text-red-400'}`}>
              {trendLabel}
            </div>
          )}
        </div>
        
        <div className="h-24 md:h-32 mt-6 -mx-4">
          {isEmpty ? (
            <div className="h-full flex items-center justify-center bg-cream-50 dark:bg-black/20 rounded-lg mx-4 text-center">
              <div>
                <p className="text-sm text-warmgray-500 dark:text-warmgray-400 mb-2">Start tracking your wealth</p>
                <Link href="/wealth" className="text-forest-600 dark:text-forest-400 font-medium hover:underline flex items-center justify-center text-sm">
                  Take your first snapshot →
                </Link>
              </div>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2E7D32" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2E7D32" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke="#2E7D32" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Right Section (40%) */}
      <div className="w-full md:w-[40%] bg-cream-50 dark:bg-[#1C1C1C] p-6 lg:p-8">
        <div className="grid grid-cols-2 gap-4 lg:gap-6 h-full">
          {/* Assets */}
          <div className="flex flex-col justify-center">
            <div className="flex items-center text-warmgray-500 mb-1">
              <Wallet className="w-4 h-4 mr-1.5 text-forest-600" />
              <span className="text-xs font-semibold uppercase tracking-wider">Assets</span>
            </div>
            {isEmpty ? (
              <Link href="/wealth" className="text-sm text-forest-600 hover:underline flex items-center font-medium mt-1">
                <Plus className="w-3 h-3 mr-1" /> Add
              </Link>
            ) : (
              <div>
                <span className="text-lg font-bold text-foreground block">{formatINR(metrics?.totalAssets || 0)}</span>
                <span className="text-xs text-warmgray-500 dark:text-warmgray-400">{metrics?.assetsCount || 0} assets</span>
              </div>
            )}
          </div>

          {/* Liabilities */}
          <div className="flex flex-col justify-center">
            <div className="flex items-center text-warmgray-500 mb-1">
              <CreditCard className="w-4 h-4 mr-1.5 text-red-500" />
              <span className="text-xs font-semibold uppercase tracking-wider">Liabilities</span>
            </div>
            {isEmpty ? (
              <Link href="/wealth" className="text-sm text-forest-600 hover:underline flex items-center font-medium mt-1">
                <Plus className="w-3 h-3 mr-1" /> Add
              </Link>
            ) : (
              <div>
                <span className="text-lg font-bold text-foreground block">{formatINR(metrics?.totalLiabilities || 0)}</span>
                <span className="text-xs text-warmgray-500 dark:text-warmgray-400">{metrics?.liabilitiesCount || 0} accounts</span>
              </div>
            )}
          </div>

          {/* Invested */}
          <div className="flex flex-col justify-center mt-2 lg:mt-0">
            <div className="flex items-center text-warmgray-500 mb-1">
              <PieChart className="w-4 h-4 mr-1.5 text-blue-500" />
              <span className="text-xs font-semibold uppercase tracking-wider">Invested</span>
            </div>
            {isEmpty ? (
              <span className="text-sm text-warmgray-400">—</span>
            ) : (
              <div>
                <span className="text-lg font-bold text-foreground block">{formatINR(metrics?.investedAmount || 0)}</span>
              </div>
            )}
          </div>

          {/* Health Score */}
          <div className="flex flex-col justify-center mt-2 lg:mt-0">
            <div className="flex items-center text-warmgray-500 mb-1">
              <Heart className="w-4 h-4 mr-1.5 text-purple-500" />
              <span className="text-xs font-semibold uppercase tracking-wider">Health</span>
            </div>
            {isEmpty || metrics?.healthScore === null ? (
              <Link href="/wealth" className="text-sm text-forest-600 hover:underline flex items-center font-medium mt-1">
                Set up →
              </Link>
            ) : (
              <div>
                <span className="text-lg font-bold text-foreground block">{metrics?.healthScore}<span className="text-sm font-normal text-warmgray-400">/100</span></span>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};
