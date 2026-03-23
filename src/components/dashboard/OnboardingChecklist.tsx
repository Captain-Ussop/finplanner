"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Circle, TrendingUp, Wallet, Target, Camera, X } from 'lucide-react';
import Link from 'next/link';

interface CheckProps {
  hasAssets: boolean;
  hasTransactions: boolean;
  hasGoals: boolean;
  hasSnapshots: boolean;
}

export const OnboardingChecklist = ({ hasAssets, hasTransactions, hasGoals, hasSnapshots }: CheckProps) => {
  const [isDismissed, setIsDismissed] = useState(false);

  const steps = [
    {
      id: 'asset',
      title: 'Add your first asset',
      description: 'Track your bank accounts, investments, etc.',
      icon: TrendingUp,
      isComplete: hasAssets,
      href: '/wealth'
    },
    {
      id: 'transaction',
      title: 'Log income & expenses',
      description: 'Stay on top of your cashflow.',
      icon: Wallet,
      isComplete: hasTransactions,
      href: '/money'
    },
    {
      id: 'goal',
      title: 'Set a financial goal',
      description: 'Plan for the future with targets.',
      icon: Target,
      isComplete: hasGoals,
      href: '/goals'
    },
    {
      id: 'snapshot',
      title: 'Take a snapshot',
      description: 'Record your net worth history.',
      icon: Camera,
      isComplete: hasSnapshots,
      href: '/wealth?tab=networth'
    }
  ];

  const completedCount = steps.filter(s => s.isComplete).length;
  
  if (isDismissed || completedCount >= 4) {
    return null;
  }

  return (
    <AnimatePresence>
      {!isDismissed && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-serif font-bold text-foreground">Getting Started</h2>
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-warmgray-500 bg-cream-100 dark:bg-warmgray-800 px-3 py-1 rounded-full">
                {completedCount}/4 completed
              </span>
              <button onClick={() => setIsDismissed(true)} className="p-1 hover:bg-warmgray-100 dark:hover:bg-warmgray-800 rounded-full transition-colors text-warmgray-400">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <Link key={step.id} href={step.href}>
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`h-full relative overflow-hidden bg-white dark:bg-[#242424] rounded-xl border p-5 transition-shadow shadow-sm hover:shadow-md ${
                      step.isComplete 
                        ? 'border-forest-200 dark:border-forest-900/50 bg-forest-50/30' 
                        : 'border-warmgray-200 dark:border-warmgray-700'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className={`p-2 rounded-lg ${step.isComplete ? 'bg-forest-100 text-forest-600 dark:bg-forest-900/40 dark:text-forest-400' : 'bg-warmgray-100 text-warmgray-600 dark:bg-warmgray-800 dark:text-warmgray-300'}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <motion.div
                        initial={false}
                        animate={{ scale: step.isComplete ? [1, 1.2, 1] : 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        {step.isComplete ? (
                          <CheckCircle2 className="w-6 h-6 text-forest-600 dark:text-forest-400" />
                        ) : (
                          <Circle className="w-6 h-6 text-warmgray-300 dark:text-warmgray-600" />
                        )}
                      </motion.div>
                    </div>
                    <h3 className={`font-semibold text-base mb-1 ${step.isComplete ? 'text-forest-800 dark:text-forest-300' : 'text-foreground'}`}>
                      {step.title}
                    </h3>
                    <p className="text-xs text-warmgray-500 dark:text-warmgray-400 leading-relaxed">
                      {step.description}
                    </p>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
