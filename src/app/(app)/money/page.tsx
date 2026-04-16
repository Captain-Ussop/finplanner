"use client";
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useMoneyData, TimeFilter } from '@/hooks/useMoneyData';
import { AddTransactionModal } from '@/components/money/AddTransactionModal';
import { TransactionList } from '@/components/money/TransactionList';
import { SpendingSummary } from '@/components/money/SpendingSummary';
import { CategoryBreakdownChart } from '@/components/money/CategoryBreakdownChart';
import { MonthlyTrendChart } from '@/components/money/MonthlyTrendChart';
import { IncomeVsExpenseChart } from '@/components/money/IncomeVsExpenseChart';
import { DailySpendingChart } from '@/components/money/DailySpendingChart';
import { EXPENSE_CATEGORY_META } from '@/components/money/CategorySelector';
import { Transaction } from '@/types/database';
import currency from 'currency.js';
import { getDaysInMonth } from 'date-fns';

const fmt = (v: number) => currency(v, { symbol: '₹', separator: ',', precision: 0, pattern: '!#' }).format();

type MoneyTab = 'expenses' | 'income' | 'insights';

const TIME_FILTERS: { id: TimeFilter; label: string }[] = [
  { id: 'week', label: 'This Week' },
  { id: 'month', label: 'This Month' },
  { id: 'last_month', label: 'Last Month' },
  { id: '6m', label: '6 Months' },
  { id: '12m', label: '12 Months' },
];

const PERIOD_LABELS: Record<TimeFilter, string> = {
  week: 'this week', month: 'this month', last_month: 'last month',
  '6m': 'last 6 months', '12m': 'last 12 months', custom: 'custom period',
};

export default function MoneyPage() {
  const [activeTab, setActiveTab] = useState<MoneyTab>('expenses');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('month');
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editTx, setEditTx] = useState<Transaction | null>(null);
  const [modalType, setModalType] = useState<'expense' | 'income'>('expense');

  const {
    expenses, incomes, totalExpenses, totalIncome, savingsRate,
    expenseByCategory, monthlyData, dailySpending, topMerchants,
    isLoading, addTransaction, updateTransaction, deleteTransaction,
  } = useMoneyData(timeFilter);

  // Filtered lists with search
  const filteredExpenses = useMemo(() =>
    searchQuery ? expenses.filter(t =>
      t.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase())
    ) : expenses,
    [expenses, searchQuery]
  );

  const filteredIncomes = useMemo(() =>
    searchQuery ? incomes.filter(t =>
      t.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase())
    ) : incomes,
    [incomes, searchQuery]
  );

  // Daily average calculation (only for month-based filters)
  const dailyAvg = useMemo(() => {
    if (timeFilter === 'month') return totalExpenses / getDaysInMonth(new Date());
    if (timeFilter === 'week') return totalExpenses / 7;
    if (timeFilter === '6m') return totalExpenses / 180;
    if (timeFilter === '12m') return totalExpenses / 365;
    return 0;
  }, [totalExpenses, timeFilter]);

  // Top expense category
  const topCategory = useMemo(() => {
    if (expenseByCategory.length === 0) return null;
    const top = expenseByCategory[0];
    return { label: EXPENSE_CATEGORY_META[top.category]?.label || top.category, amount: top.amount };
  }, [expenseByCategory]);

  const openAdd = (type: 'expense' | 'income') => {
    setEditTx(null);
    setModalType(type);
    setShowModal(true);
  };

  const handleEdit = (tx: Transaction) => {
    setEditTx(tx);
    setModalType(tx.type as 'expense' | 'income');
    setShowModal(true);
  };

  const tabs: { id: MoneyTab; label: string }[] = [
    { id: 'expenses', label: `Expenses${expenses.length > 0 ? ` (${expenses.length})` : ''}` },
    { id: 'income', label: `Income${incomes.length > 0 ? ` (${incomes.length})` : ''}` },
    { id: 'insights', label: 'Insights' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Money</h1>
          <p className="text-warmgray-500 dark:text-warmgray-400 mt-1">
            {expenses.length + incomes.length} entries · {PERIOD_LABELS[timeFilter]}
          </p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'expenses' && (
            <Button variant="danger" size="sm" onClick={() => openAdd('expense')}>
              <Plus className="w-4 h-4 mr-1" /> Add Expense
            </Button>
          )}
          {activeTab === 'income' && (
            <Button variant="primary" size="sm" onClick={() => openAdd('income')}
              className="!bg-green-600 hover:!bg-green-700">
              <Plus className="w-4 h-4 mr-1" /> Add Income
            </Button>
          )}
          {activeTab === 'insights' && (
            <Button variant="ghost" size="sm" onClick={() => openAdd('expense')}>
              <Plus className="w-4 h-4 mr-1" /> Add Transaction
            </Button>
          )}
        </div>
      </div>

      {/* Time Filter Pills */}
      <div className="flex gap-2 flex-wrap">
        {TIME_FILTERS.map(f => (
          <button key={f.id} onClick={() => setTimeFilter(f.id)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-all ${
              timeFilter === f.id
                ? 'bg-forest-600 text-white shadow-sm'
                : 'bg-warmgray-100 dark:bg-warmgray-800 text-warmgray-600 dark:text-warmgray-300 hover:bg-warmgray-200 dark:hover:bg-warmgray-700'
            }`}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Summary Row */}
      <SpendingSummary
        totalExpenses={totalExpenses}
        totalIncome={totalIncome}
        dailyAvg={dailyAvg}
        topCategory={topCategory}
        savingsRate={savingsRate}
        periodLabel={PERIOD_LABELS[timeFilter]}
      />

      {/* Tab Bar */}
      <div className="border-b border-warmgray-200 dark:border-warmgray-800">
        <div className="flex space-x-0 -mb-px">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-forest-600 text-forest-700 dark:text-forest-400'
                  : 'border-transparent text-warmgray-500 hover:text-foreground'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">

        {/* ── EXPENSES TAB ── */}
        {activeTab === 'expenses' && (
          <motion.div key="expenses" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warmgray-400" />
              <input placeholder="Search expenses…" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-warmgray-200 dark:border-warmgray-700 bg-white dark:bg-[#1A1A1A] text-sm focus:outline-none focus:ring-2 focus:ring-forest-500 text-foreground" />
            </div>

            {isLoading ? (
              <div className="space-y-3 animate-pulse">
                {[1, 2, 3].map(i => <div key={i} className="h-16 bg-warmgray-100 dark:bg-warmgray-800 rounded-2xl" />)}
              </div>
            ) : filteredExpenses.length === 0 ? (
              <Card className="text-center py-16">
                <div className="text-5xl mb-4">💸</div>
                <h3 className="text-xl font-serif font-bold text-foreground mb-2">No expenses yet</h3>
                <p className="text-warmgray-500 mb-6 max-w-sm mx-auto">Start tracking your spending to get insights into where your money goes.</p>
                <Button variant="danger" onClick={() => openAdd('expense')}><Plus className="w-4 h-4 mr-2" />Add Expense</Button>
              </Card>
            ) : (
              <TransactionList transactions={filteredExpenses} onDelete={deleteTransaction} onEdit={handleEdit}
                emptyMessage="No matching expenses" emptyIcon="🔍" />
            )}
          </motion.div>
        )}

        {/* ── INCOME TAB ── */}
        {activeTab === 'income' && (
          <motion.div key="income" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warmgray-400" />
              <input placeholder="Search income…" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-warmgray-200 dark:border-warmgray-700 bg-white dark:bg-[#1A1A1A] text-sm focus:outline-none focus:ring-2 focus:ring-forest-500 text-foreground" />
            </div>

            {isLoading ? (
              <div className="space-y-3 animate-pulse">
                {[1, 2].map(i => <div key={i} className="h-16 bg-warmgray-100 dark:bg-warmgray-800 rounded-2xl" />)}
              </div>
            ) : filteredIncomes.length === 0 ? (
              <Card className="text-center py-16">
                <div className="text-5xl mb-4">💰</div>
                <h3 className="text-xl font-serif font-bold text-foreground mb-2">No income logged yet</h3>
                <p className="text-warmgray-500 mb-6 max-w-sm mx-auto">Log your salary, freelance work, dividends, and other income sources.</p>
                <Button variant="primary" onClick={() => openAdd('income')}
                  className="!bg-green-600 hover:!bg-green-700"><Plus className="w-4 h-4 mr-2" />Add Income</Button>
              </Card>
            ) : (
              <TransactionList transactions={filteredIncomes} onDelete={deleteTransaction} onEdit={handleEdit}
                emptyMessage="No matching income entries" emptyIcon="🔍" />
            )}
          </motion.div>
        )}

        {/* ── INSIGHTS TAB ── */}
        {activeTab === 'insights' && (
          <motion.div key="insights" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">

            {/* Section 1: Category Breakdown */}
            <Card>
              <h3 className="text-lg font-serif font-bold text-foreground mb-5">Expense Breakdown</h3>
              <CategoryBreakdownChart data={expenseByCategory} total={totalExpenses} />
            </Card>

            {/* Section 2: Monthly Trend */}
            <Card>
              <div className="mb-5">
                <h3 className="text-lg font-serif font-bold text-foreground">6-Month Trend</h3>
                <p className="text-sm text-warmgray-500 mt-1">Income, expenses, and savings per month</p>
              </div>
              <MonthlyTrendChart data={monthlyData.slice(-6)} />
            </Card>

            {/* Section 3: Daily Spending */}
            <Card>
              <div className="mb-5">
                <h3 className="text-lg font-serif font-bold text-foreground">Daily Spending — {new Date().toLocaleString('default', { month: 'long' })}</h3>
                <p className="text-sm text-warmgray-500 mt-1">Cumulative spend with month-end projection</p>
              </div>
              <DailySpendingChart data={dailySpending} />
            </Card>

            {/* Section 4: Top Merchants */}
            <Card>
              <h3 className="text-lg font-serif font-bold text-foreground mb-5">Top Spending Descriptions</h3>
              {topMerchants.length === 0 ? (
                <p className="text-warmgray-400 text-sm text-center py-8">No expense data yet</p>
              ) : (
                <div className="divide-y divide-warmgray-50 dark:divide-warmgray-800">
                  {topMerchants.map((m, i) => (
                    <div key={m.name} className="flex items-center justify-between py-3">
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-warmgray-100 dark:bg-warmgray-800 text-warmgray-500 text-xs font-bold flex items-center justify-center">
                          {i + 1}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">{m.name}</p>
                          <p className="text-xs text-warmgray-400">{m.count} {m.count === 1 ? 'transaction' : 'transactions'}</p>
                        </div>
                      </div>
                      <p className="font-bold text-sm text-red-500">{fmt(m.total)}</p>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Section 5: Income vs Expense (12M) */}
            <Card>
              <div className="mb-5">
                <h3 className="text-lg font-serif font-bold text-foreground">Income vs Expenses — 12 Months</h3>
                <p className="text-sm text-warmgray-500 mt-1">Monthly comparison with savings rate trend</p>
              </div>
              <IncomeVsExpenseChart data={monthlyData} />
            </Card>

          </motion.div>
        )}
      </AnimatePresence>

      {/* Add / Edit Modal */}
      <AddTransactionModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditTx(null); }}
        onSubmit={addTransaction}
        initialType={modalType}
        editTransaction={editTx ? {
          id: editTx.id,
          type: editTx.type as 'expense' | 'income',
          amount: Number(editTx.amount),
          category: editTx.category,
          description: editTx.description,
          date: editTx.date,
        } : undefined}
        onUpdate={updateTransaction}
      />
    </div>
  );
}
