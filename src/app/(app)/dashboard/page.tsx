"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { useDashboardData } from '@/hooks/useDashboardData';
import { NetWorthCard } from '@/components/dashboard/NetWorthCard';
import { OnboardingChecklist } from '@/components/dashboard/OnboardingChecklist';
import { CashflowCard } from '@/components/dashboard/CashflowCard';
import { AllocationCard } from '@/components/dashboard/AllocationCard';
import { GoalsCard } from '@/components/dashboard/GoalsCard';
import { InsightsCard } from '@/components/dashboard/InsightsCard';
import { TopHoldingsCard } from '@/components/dashboard/TopHoldingsCard';

export default function DashboardPage() {
  const { data, isLoading, error } = useDashboardData();

  if (error) {
    return (
      <div className="p-6 text-center text-red-600 bg-red-50 dark:bg-red-900/20 rounded-xl">
        <h2 className="text-lg font-bold mb-2">Failed to load dashboard</h2>
        <p className="text-sm">{error.message}</p>
      </div>
    );
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const itemVariants: any = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  // Safe checks
  const hasAssets = (data?.assets?.length || 0) > 0;
  const hasTransactions = (data?.transactions?.length || 0) > 0;
  const hasGoals = (data?.goals?.length || 0) > 0;
  const hasSnapshots = (data?.snapshots?.length || 0) > 0;

  return (
    <motion.div 
      className="space-y-6 pb-12"
      variants={containerVariants}
      initial="hidden"
      animate="show"
    >
      <div className="mb-6">
        <h1 className="text-3xl font-serif font-bold text-foreground">Dashboard</h1>
        <p className="text-warmgray-500 dark:text-warmgray-400 mt-1">Your financial snapshot</p>
      </div>

      {(!isLoading && data) && (
        <OnboardingChecklist 
          hasAssets={hasAssets}
          hasTransactions={hasTransactions}
          hasGoals={hasGoals}
          hasSnapshots={hasSnapshots}
        />
      )}

      {/* Row 1: Net Worth Hero */}
      <motion.div variants={itemVariants}>
        <NetWorthCard 
          metrics={data?.metrics} 
          snapshots={data?.snapshots} 
          isLoading={isLoading} 
        />
      </motion.div>

      {/* Row 2: Cashflow (60%) & Allocation (40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <motion.div variants={itemVariants} className="lg:col-span-3">
          <CashflowCard transactions={data?.transactions || []} isLoading={isLoading} />
        </motion.div>
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <AllocationCard assets={data?.assets || []} isLoading={isLoading} />
        </motion.div>
      </div>

      {/* Row 3: Top Holdings (33%), Insights (33%), Goals (33%) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div variants={itemVariants} className="col-span-1">
          <TopHoldingsCard assets={data?.assets || []} isLoading={isLoading} />
        </motion.div>
        <motion.div variants={itemVariants} className="col-span-1">
          <InsightsCard data={data || null} isLoading={isLoading} />
        </motion.div>
        <motion.div variants={itemVariants} className="col-span-1">
          <GoalsCard goals={data?.goals || []} isLoading={isLoading} />
        </motion.div>
      </div>

    </motion.div>
  );
}
