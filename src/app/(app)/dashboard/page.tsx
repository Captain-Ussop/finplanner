import React from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Wallet, TrendingUp, TrendingDown } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold font-serif text-forest-800 dark:text-forest-100">Welcome back</h1>
          <p className="text-warmgray-500 dark:text-warmgray-400 mt-1 text-sm">Here&apos;s your financial overview for this month.</p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Button variant="primary">Add Transaction</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-warmgray-500 dark:text-warmgray-400">Total Net Worth</h3>
            <div className="p-2 bg-forest-50 dark:bg-forest-900/30 rounded-lg">
              <Wallet className="w-5 h-5 text-forest-600 dark:text-forest-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">₹0</p>
          <div className="mt-4 text-sm">
            <span className="text-green-600 dark:text-green-400 font-medium">0%</span>
            <span className="text-warmgray-500 dark:text-warmgray-400 ml-2">from last month</span>
          </div>
        </Card>
        
        <Card className="flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-warmgray-500 dark:text-warmgray-400">Monthly Income</h3>
            <div className="p-2 bg-green-50 dark:bg-green-900/30 rounded-lg">
              <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">₹0</p>
        </Card>

        <Card className="flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-medium text-warmgray-500 dark:text-warmgray-400">Monthly Expenses</h3>
            <div className="p-2 bg-red-50 dark:bg-red-900/30 rounded-lg">
              <TrendingDown className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
          </div>
          <p className="text-3xl font-bold text-gray-900 dark:text-white">₹0</p>
        </Card>
      </div>
    </div>
  );
}
