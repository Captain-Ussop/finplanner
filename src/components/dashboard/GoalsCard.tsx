"use client";
import React from 'react';
import currency from 'currency.js';
import { Card } from '@/components/ui/Card';
import Link from 'next/link';
import { Goal } from '@/types/database';
import { Target } from 'lucide-react';

const formatINR = (value: number) => currency(value, { symbol: '₹', separator: ',', precision: 0, pattern: `!#` }).format();

interface GoalsCardProps {
  goals: Goal[];
  isLoading: boolean;
}

export const GoalsCard = ({ goals, isLoading }: GoalsCardProps) => {
  if (isLoading) {
    return (
      <Card className="animate-pulse h-64 border-none shadow-xl">
        <div className="h-full bg-warmgray-100 dark:bg-warmgray-800 rounded-lg"></div>
      </Card>
    );
  }

  const hasGoals = goals && goals.length > 0;

  return (
    <Card className="flex flex-col h-full shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-serif font-bold text-foreground">Goals</h3>
        <Link href="/goals" className="text-sm font-medium text-forest-600 dark:text-forest-400 hover:underline">
          Manage →
        </Link>
      </div>

      <div className="flex-1 flex flex-col justify-center">
        {!hasGoals ? (
          <div className="flex flex-col items-center justify-center text-center h-full py-4">
            <div className="bg-cream-100 dark:bg-warmgray-800 p-3 rounded-full mb-3 text-forest-600 dark:text-forest-400">
              <Target className="w-5 h-5" />
            </div>
            <p className="text-warmgray-500 dark:text-warmgray-400 mb-3 text-sm">Set goals to track your progress</p>
            <Link href="/goals" className="text-sm text-forest-600 dark:text-forest-400 font-medium hover:underline">
              Create a goal →
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {goals.map((goal) => {
              const current = Number(goal.current_amount || 0);
              const target = Number(goal.target_amount || 1);
              const percentage = Math.min(100, Math.max(0, (current / target) * 100));
              
              return (
                <div key={goal.id}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-sm text-foreground flex items-center">
                      {goal.icon && <span className="mr-2">{goal.icon}</span>}
                      {goal.name}
                    </span>
                    <span className="text-xs font-bold text-forest-700 dark:text-forest-400">{percentage.toFixed(0)}%</span>
                  </div>
                  <div className="h-2.5 w-full bg-cream-200 dark:bg-warmgray-800 rounded-full overflow-hidden mb-1.5">
                    <div 
                      className="h-full bg-forest-500 dark:bg-forest-600 rounded-full transition-all duration-1000 ease-out"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                  <div className="text-xs text-warmgray-500 dark:text-warmgray-400">
                    {formatINR(current)} of {formatINR(target)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Card>
  );
};
