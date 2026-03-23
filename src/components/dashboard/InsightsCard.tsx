"use client";
import React, { useMemo } from 'react';
import { Card } from '@/components/ui/Card';
import { Lightbulb, AlertTriangle, Info, CheckCircle, ArrowRight } from 'lucide-react';
import { DashboardData } from '@/hooks/useDashboardData';
import { isSameMonth, parseISO } from 'date-fns';
import Link from 'next/link';

interface Insight {
  id: string;
  type: 'success' | 'warning' | 'info';
  message: string;
  actionUrl?: string;
  actionText?: string;
}

export const InsightsCard = ({ data, isLoading }: { data: DashboardData | null, isLoading: boolean }) => {
  const insights = useMemo(() => {
    if (!data) return [];
    
    const results: Insight[] = [];
    const currentMonthData = data.transactions.filter(t => isSameMonth(parseISO(t.date), new Date()));
    const incomeThisMonth = currentMonthData.filter(t => t.type === 'income').reduce((sum, t) => sum + Number(t.amount), 0);
    const expensesThisMonth = currentMonthData.filter(t => t.type === 'expense').reduce((sum, t) => sum + Number(t.amount), 0);
    
    // Rule 1: No income this month
    if (incomeThisMonth === 0) {
      results.push({
        id: 'no-income',
        type: 'warning',
        message: 'No income recorded for this month yet.',
        actionUrl: '/money?tab=income',
        actionText: 'Log income'
      });
    }

    // Rule 2: High savings rate (> 30%)
    if (incomeThisMonth > 0) {
      const saved = incomeThisMonth - expensesThisMonth;
      const rate = (saved / incomeThisMonth) * 100;
      if (rate > 30) {
        results.push({
          id: 'high-savings',
          type: 'success',
          message: `Your savings rate this month is ${rate.toFixed(1)}% — above the 30% target!`
        });
      } else if (rate < 0) {
         results.push({
          id: 'negative-savings',
          type: 'warning',
          message: `Your expenses have exceeded your income this month by ${(Math.abs(rate)).toFixed(1)}%.`,
          actionUrl: '/budget',
          actionText: 'Check budget'
        });
      }
    }

    // Rule 3: No snapshot yet
    if (data.snapshots.length === 0) {
      results.push({
        id: 'no-snapshot',
        type: 'info',
        message: "You haven't taken a wealth snapshot yet.",
        actionUrl: '/wealth?tab=networth',
        actionText: 'Take snapshot'
      });
    } else {
      // Rule 4: Stale snapshot
      const lastSnapshot = parseISO(data.snapshots[0].date); // Array is inverted so index 0 is latest
      const daysSince = Math.floor((new Date().getTime() - lastSnapshot.getTime()) / (1000 * 3600 * 24));
      if (daysSince > 30) {
        results.push({
          id: 'stale-snapshot',
          type: 'info',
          message: `It's been ${daysSince} days since your last net worth snapshot.`,
          actionUrl: '/wealth?tab=networth',
          actionText: 'Update now'
        });
      }
    }

    // fallback info
    if (results.length === 0) {
      results.push({
        id: 'all-good',
        type: 'success',
        message: "Everything is looking good! Keep tracking your progress."
      });
    }

    return results.slice(0, 3); // top 3
  }, [data]);

  if (isLoading) {
    return (
      <Card className="animate-pulse h-64 border-none shadow-xl">
        <div className="h-full bg-warmgray-100 dark:bg-warmgray-800 rounded-lg"></div>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col h-full shadow-xl bg-gradient-to-br from-white to-cream-50 dark:from-[#242424] dark:to-[#1A1A1A]">
      <div className="flex items-center mb-5">
        <Lightbulb className="w-4 h-4 text-amber-500 mr-2" />
        <h3 className="text-xs font-semibold text-warmgray-500 tracking-widest uppercase">Insights</h3>
      </div>

      <div className="flex-1 flex flex-col space-y-4">
        {insights.map((insight) => (
          <div key={insight.id} className="flex items-start">
            <div className={`mt-0.5 mr-3 shrink-0`}>
              {insight.type === 'success' && <CheckCircle className="w-4 h-4 text-green-500" />}
              {insight.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-500" />}
              {insight.type === 'info' && <Info className="w-4 h-4 text-blue-500" />}
            </div>
            <div>
              <p className="text-sm font-medium text-foreground leading-snug">{insight.message}</p>
              {insight.actionUrl && (
                <Link href={insight.actionUrl} className="inline-flex items-center mt-1 text-xs font-bold text-forest-600 dark:text-forest-400 hover:underline">
                  {insight.actionText || 'Take action'} <ArrowRight className="w-3 h-3 ml-1" />
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
