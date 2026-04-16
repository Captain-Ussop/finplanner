"use client";
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Target, Wallet, RefreshCw, Trash2, Pencil, TrendingUp, Calendar, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useEssentialsData } from '@/hooks/useEssentialsData';
import { AddGoalModal } from '@/components/goals/AddGoalModal';
import { AddBudgetModal } from '@/components/goals/AddBudgetModal';
import { AddRecurringModal } from '@/components/goals/AddRecurringModal';
import { EXPENSE_CATEGORY_META, INCOME_CATEGORY_META } from '@/components/money/CategorySelector';
import { Goal, Budget, RecurringEntry } from '@/types/database';
import { RecurringFrequency } from '@/types/enums';
import { format, parseISO, differenceInDays, isPast } from 'date-fns';
import currency from 'currency.js';

const fmt = (v: number) => currency(v, { symbol: '₹', separator: ',', precision: 0, pattern: '!#' }).format();

type EssentialsTab = 'goals' | 'budgets' | 'recurring';

const FREQ_LABELS: Record<RecurringFrequency, string> = {
  weekly: 'Weekly', monthly: 'Monthly', quarterly: 'Quarterly', yearly: 'Yearly',
};

// ── Goal Card ──────────────────────────────────────────────────────────────
const GoalCard = ({ goal, onDelete, onEdit }: { goal: Goal; onDelete: (id: string) => void; onEdit: (g: Goal) => void }) => {
  const pct = goal.target_amount > 0 ? Math.min((Number(goal.current_amount) / Number(goal.target_amount)) * 100, 100) : 0;
  const remaining = Number(goal.target_amount) - Number(goal.current_amount);
  const daysLeft = differenceInDays(parseISO(goal.target_date), new Date());
  const isOverdue = isPast(parseISO(goal.target_date)) && pct < 100;
  const isDone = pct >= 100;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-[#242424] rounded-2xl border border-warmgray-100 dark:border-warmgray-800 p-5 group hover:shadow-md transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl ${isDone ? 'bg-green-100 dark:bg-green-900/30' : 'bg-cream-100 dark:bg-warmgray-800'}`}>
            {goal.icon || '🎯'}
          </div>
          <div>
            <h3 className="font-bold text-foreground text-sm">{goal.name}</h3>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Calendar className="w-3 h-3 text-warmgray-400" />
              <span className={`text-xs ${isOverdue ? 'text-red-500 font-semibold' : 'text-warmgray-400'}`}>
                {isDone ? 'Completed! 🎉' : isOverdue ? 'Overdue' : `${daysLeft} days left`}
              </span>
            </div>
          </div>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onEdit(goal)} className="p-1.5 text-warmgray-400 hover:text-forest-600 hover:bg-forest-50 dark:hover:bg-forest-900/30 rounded-lg transition-all">
            <Pencil className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => onDelete(goal.id)} className="p-1.5 text-warmgray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs">
          <span className="font-semibold text-foreground">{fmt(Number(goal.current_amount))}</span>
          <span className="text-warmgray-500">of {fmt(Number(goal.target_amount))}</span>
        </div>
        <div className="h-2.5 bg-warmgray-100 dark:bg-warmgray-700 rounded-full overflow-hidden">
          <motion.div className={`h-full rounded-full ${isDone ? 'bg-green-500' : isOverdue ? 'bg-red-400' : pct > 70 ? 'bg-forest-500' : 'bg-forest-400'}`}
            initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} />
        </div>
        <div className="flex justify-between text-xs">
          <span className={`font-bold ${isDone ? 'text-green-600' : 'text-forest-600 dark:text-forest-400'}`}>{pct.toFixed(1)}%</span>
          {!isDone && <span className="text-warmgray-400">{fmt(remaining)} to go</span>}
        </div>
      </div>
    </motion.div>
  );
};

// ── Budget Card ──────────────────────────────────────────────────────────
const BudgetCard = ({ budget, spent, onDelete }: { budget: Budget; spent: number; onDelete: (id: string) => void }) => {
  const limit = Number(budget.monthly_limit);
  const pct = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
  const remaining = limit - spent;
  const isOver = spent > limit;
  const isWarning = pct > 80 && !isOver;
  const meta = EXPENSE_CATEGORY_META[budget.category];
  const Icon = meta?.icon;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="bg-white dark:bg-[#242424] rounded-2xl border border-warmgray-100 dark:border-warmgray-800 p-4 group hover:shadow-sm transition-all">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: meta?.bg }}>
            {Icon && <Icon className="w-4.5 h-4.5" style={{ color: meta?.color }} />}
          </div>
          <div>
            <p className="font-semibold text-sm text-foreground">{meta?.label || budget.category}</p>
            {budget.rollover && <p className="text-xs text-warmgray-400">Rollover enabled</p>}
          </div>
        </div>
        <button onClick={() => onDelete(budget.id)} className="opacity-0 group-hover:opacity-100 p-1.5 text-warmgray-400 hover:text-red-500 rounded-lg transition-all">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="h-2 bg-warmgray-100 dark:bg-warmgray-700 rounded-full overflow-hidden">
          <motion.div className={`h-full rounded-full transition-colors ${isOver ? 'bg-red-500' : isWarning ? 'bg-yellow-400' : 'bg-forest-500'}`}
            initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6, ease: 'easeOut' }} />
        </div>
        <div className="flex justify-between text-xs">
          <span className={`font-semibold ${isOver ? 'text-red-500' : 'text-warmgray-600 dark:text-warmgray-400'}`}>
            {fmt(spent)} spent
          </span>
          <span className={`font-semibold ${isOver ? 'text-red-500' : remaining < limit * 0.2 ? 'text-yellow-500' : 'text-green-600'}`}>
            {isOver ? `${fmt(Math.abs(remaining))} over` : `${fmt(remaining)} left`}
          </span>
        </div>
        <p className="text-xs text-warmgray-400 text-right">Budget: {fmt(limit)}/mo</p>
      </div>
    </motion.div>
  );
};

// ── Recurring Row ─────────────────────────────────────────────────────────
const RecurringRow = ({ entry, onDelete }: { entry: RecurringEntry; onDelete: (id: string) => void }) => {
  const isExpense = entry.type === 'expense';
  const meta = isExpense ? EXPENSE_CATEGORY_META[entry.category] : INCOME_CATEGORY_META[entry.category];
  const Icon = meta?.icon;
  const monthlyEquiv = useMemo(() => {
    const base = Number(entry.amount);
    switch (entry.frequency as RecurringFrequency) {
      case 'weekly': return base * 4.33;
      case 'monthly': return base;
      case 'quarterly': return base / 3;
      case 'yearly': return base / 12;
    }
  }, [entry]);

  return (
    <div className="flex items-center justify-between py-3.5 px-4 hover:bg-warmgray-50 dark:hover:bg-white/5 rounded-xl group transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: meta?.bg }}>
          {Icon && <Icon className="w-4.5 h-4.5" style={{ color: meta?.color }} />}
        </div>
        <div>
          <p className="font-semibold text-sm text-foreground">{entry.description || meta?.label || entry.category}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs bg-warmgray-100 dark:bg-warmgray-800 text-warmgray-500 px-1.5 py-0.5 rounded">{FREQ_LABELS[entry.frequency as RecurringFrequency]}</span>
            <span className="text-xs text-warmgray-400">Next: {format(parseISO(entry.next_date), 'dd MMM')}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <div className="text-right">
          <p className={`font-bold text-sm ${isExpense ? 'text-red-500' : 'text-green-600'}`}>
            {isExpense ? '-' : '+'}{fmt(Number(entry.amount))}
          </p>
          <p className="text-xs text-warmgray-400">{fmt(monthlyEquiv)}/mo</p>
        </div>
        <button onClick={() => onDelete(entry.id)} className="opacity-0 group-hover:opacity-100 p-1.5 text-warmgray-400 hover:text-red-500 rounded-lg transition-all">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

// ── Main Page ──────────────────────────────────────────────────────────────
export default function EssentialsPage() {
  const {
    goals, budgets, recurring, monthlySpend,
    totalBudgeted, totalMonthlySpend, totalRecurringMonthly,
    isLoading, addGoal, updateGoal, deleteGoal, addBudget, deleteBudget, addRecurring, deleteRecurring,
  } = useEssentialsData();

  const [activeTab, setActiveTab] = useState<EssentialsTab>('goals');
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [showAddBudget, setShowAddBudget] = useState(false);
  const [showAddRecurring, setShowAddRecurring] = useState(false);
  const [editGoal, setEditGoal] = useState<Goal | null>(null);

  const existingBudgetCategories = useMemo(() => budgets.map(b => b.category), [budgets]);
  const completedGoals = goals.filter(g => Number(g.current_amount) >= Number(g.target_amount));
  const activeGoals = goals.filter(g => Number(g.current_amount) < Number(g.target_amount));
  const totalBudgetUtilisation = totalBudgeted > 0 ? ((totalMonthlySpend / totalBudgeted) * 100).toFixed(0) : '0';

  const tabs = [
    { id: 'goals' as EssentialsTab, label: `Goals (${goals.length})`, icon: Target },
    { id: 'budgets' as EssentialsTab, label: `Budgets (${budgets.length})`, icon: Wallet },
    { id: 'recurring' as EssentialsTab, label: `Recurring (${recurring.length})`, icon: RefreshCw },
  ];

  const handleGoalEdit = async (id: string, data: Partial<Parameters<typeof updateGoal>[1]>) => {
    await updateGoal(id, data as Parameters<typeof updateGoal>[1]);
    setEditGoal(null);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Essentials</h1>
          <p className="text-warmgray-500 dark:text-warmgray-400 mt-1">
            {activeGoals.length} active goals · {budgets.length} budgets · {recurring.length} recurring
          </p>
        </div>
        <div className="flex gap-2">
          {activeTab === 'goals' && <Button variant="primary" size="sm" onClick={() => setShowAddGoal(true)}><Plus className="w-4 h-4 mr-1" />Add Goal</Button>}
          {activeTab === 'budgets' && <Button variant="primary" size="sm" onClick={() => setShowAddBudget(true)}><Plus className="w-4 h-4 mr-1" />Set Budget</Button>}
          {activeTab === 'recurring' && <Button variant="primary" size="sm" onClick={() => setShowAddRecurring(true)}><Plus className="w-4 h-4 mr-1" />Add Recurring</Button>}
        </div>
      </div>

      {/* Summary strip */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white dark:bg-[#242424] rounded-2xl border border-warmgray-100 dark:border-warmgray-800 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Target className="w-4 h-4 text-forest-600" />
            <p className="text-xs font-semibold text-warmgray-500 uppercase tracking-wider">Active Goals</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{activeGoals.length}</p>
          {completedGoals.length > 0 && <p className="text-xs text-green-600 mt-1 flex items-center gap-1"><CheckCircle className="w-3 h-3" />{completedGoals.length} completed</p>}
        </div>
        <div className="bg-white dark:bg-[#242424] rounded-2xl border border-warmgray-100 dark:border-warmgray-800 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Wallet className="w-4 h-4 text-forest-600" />
            <p className="text-xs font-semibold text-warmgray-500 uppercase tracking-wider">Budget Used</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{totalBudgetUtilisation}%</p>
          <p className="text-xs text-warmgray-400 mt-1">{fmt(totalMonthlySpend)} of {fmt(totalBudgeted)}</p>
        </div>
        <div className="bg-white dark:bg-[#242424] rounded-2xl border border-warmgray-100 dark:border-warmgray-800 p-4">
          <div className="flex items-center gap-2 mb-1">
            <RefreshCw className="w-4 h-4 text-forest-600" />
            <p className="text-xs font-semibold text-warmgray-500 uppercase tracking-wider">Monthly Auto</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{fmt(totalRecurringMonthly)}</p>
          <p className="text-xs text-warmgray-400 mt-1">{recurring.length} entries</p>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="border-b border-warmgray-200 dark:border-warmgray-800">
        <div className="flex -mb-px">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
                  activeTab === tab.id ? 'border-forest-600 text-forest-700 dark:text-forest-400' : 'border-transparent text-warmgray-500 hover:text-foreground'
                }`}>
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">

        {/* ── GOALS ── */}
        {activeTab === 'goals' && (
          <motion.div key="goals" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {isLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
                {[1,2,3].map(i => <div key={i} className="h-40 bg-warmgray-100 dark:bg-warmgray-800 rounded-2xl" />)}
              </div>
            ) : goals.length === 0 ? (
              <Card className="text-center py-16">
                <div className="text-5xl mb-4">🎯</div>
                <h3 className="text-xl font-serif font-bold text-foreground mb-2">No goals yet</h3>
                <p className="text-warmgray-500 mb-6 max-w-sm mx-auto">Set financial goals to stay motivated and track your progress toward what matters most.</p>
                <Button variant="primary" onClick={() => setShowAddGoal(true)}><Plus className="w-4 h-4 mr-2" />Add Your First Goal</Button>
              </Card>
            ) : (
              <div className="space-y-6">
                {activeGoals.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-warmgray-500 uppercase tracking-widest mb-3">In Progress</h3>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {activeGoals.map(g => <GoalCard key={g.id} goal={g} onDelete={deleteGoal} onEdit={setEditGoal} />)}
                    </div>
                  </div>
                )}
                {completedGoals.length > 0 && (
                  <div>
                    <h3 className="text-sm font-bold text-green-600 uppercase tracking-widest mb-3 flex items-center gap-2"><CheckCircle className="w-4 h-4" />Completed</h3>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {completedGoals.map(g => <GoalCard key={g.id} goal={g} onDelete={deleteGoal} onEdit={setEditGoal} />)}
                    </div>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}

        {/* ── BUDGETS ── */}
        {activeTab === 'budgets' && (
          <motion.div key="budgets" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {isLoading ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
                {[1,2,3,4].map(i => <div key={i} className="h-28 bg-warmgray-100 dark:bg-warmgray-800 rounded-2xl" />)}
              </div>
            ) : budgets.length === 0 ? (
              <Card className="text-center py-16">
                <div className="text-5xl mb-4">📊</div>
                <h3 className="text-xl font-serif font-bold text-foreground mb-2">No budgets set</h3>
                <p className="text-warmgray-500 mb-6 max-w-sm mx-auto">Set monthly spending limits by category to stay on track and avoid overspending.</p>
                <Button variant="primary" onClick={() => setShowAddBudget(true)}><Plus className="w-4 h-4 mr-2" />Set Your First Budget</Button>
              </Card>
            ) : (
              <div>
                {/* Budget utilisation banner */}
                <div className="mb-6 p-4 bg-white dark:bg-[#242424] rounded-2xl border border-warmgray-100 dark:border-warmgray-800">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold text-foreground">Total Budget Utilisation</p>
                    <p className="text-sm font-bold text-foreground">{totalBudgetUtilisation}%</p>
                  </div>
                  <div className="h-2.5 bg-warmgray-100 dark:bg-warmgray-700 rounded-full overflow-hidden">
                    <motion.div className={`h-full rounded-full ${Number(totalBudgetUtilisation) > 100 ? 'bg-red-500' : Number(totalBudgetUtilisation) > 80 ? 'bg-yellow-400' : 'bg-forest-500'}`}
                      initial={{ width: 0 }} animate={{ width: `${Math.min(Number(totalBudgetUtilisation), 100)}%` }}
                      transition={{ duration: 0.8, ease: 'easeOut' }} />
                  </div>
                  <div className="flex justify-between mt-1.5 text-xs text-warmgray-400">
                    <span>{fmt(totalMonthlySpend)} spent</span>
                    <span>{fmt(totalBudgeted)} budgeted</span>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {budgets.map(b => (
                    <BudgetCard key={b.id} budget={b} spent={monthlySpend[b.category] || 0} onDelete={deleteBudget} />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* ── RECURRING ── */}
        {activeTab === 'recurring' && (
          <motion.div key="recurring" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {isLoading ? (
              <Card><div className="animate-pulse space-y-3">{[1,2,3].map(i => <div key={i} className="h-14 bg-warmgray-100 dark:bg-warmgray-800 rounded-xl" />)}</div></Card>
            ) : recurring.length === 0 ? (
              <Card className="text-center py-16">
                <div className="text-5xl mb-4">🔄</div>
                <h3 className="text-xl font-serif font-bold text-foreground mb-2">No recurring entries</h3>
                <p className="text-warmgray-500 mb-6 max-w-sm mx-auto">Add subscriptions, rent, EMIs, and salary to automatically track regular cash flows.</p>
                <Button variant="primary" onClick={() => setShowAddRecurring(true)}><Plus className="w-4 h-4 mr-2" />Add Recurring Entry</Button>
              </Card>
            ) : (
              <div className="space-y-4">
                {/* Monthly commitment summary */}
                <Card className="!p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-warmgray-500 uppercase tracking-wider">Monthly Commitment</p>
                    <p className="text-2xl font-bold text-foreground mt-1">{fmt(totalRecurringMonthly)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-warmgray-500">Expenses: <span className="font-semibold text-red-500">{fmt(recurring.filter(r => r.type === 'expense').reduce((s,r) => s + Number(r.amount), 0))}</span></p>
                    <p className="text-xs text-warmgray-500 mt-1">Income: <span className="font-semibold text-green-600">{fmt(recurring.filter(r => r.type === 'income').reduce((s,r) => s + Number(r.amount), 0))}</span></p>
                  </div>
                </Card>

                {/* Expenses */}
                {recurring.filter(r => r.type === 'expense').length > 0 && (
                  <Card className="!p-2">
                    <h3 className="text-xs font-bold text-red-500 uppercase tracking-widest px-2 py-1.5">Recurring Expenses</h3>
                    {recurring.filter(r => r.type === 'expense').map(r => <RecurringRow key={r.id} entry={r} onDelete={deleteRecurring} />)}
                  </Card>
                )}

                {/* Income */}
                {recurring.filter(r => r.type === 'income').length > 0 && (
                  <Card className="!p-2">
                    <h3 className="text-xs font-bold text-green-600 uppercase tracking-widest px-2 py-1.5">Recurring Income</h3>
                    {recurring.filter(r => r.type === 'income').map(r => <RecurringRow key={r.id} entry={r} onDelete={deleteRecurring} />)}
                  </Card>
                )}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <AddGoalModal isOpen={showAddGoal} onClose={() => setShowAddGoal(false)} onSubmit={addGoal} />
      <AddBudgetModal isOpen={showAddBudget} onClose={() => setShowAddBudget(false)} onSubmit={addBudget} existingCategories={existingBudgetCategories} />
      <AddRecurringModal isOpen={showAddRecurring} onClose={() => setShowAddRecurring(false)} onSubmit={addRecurring} />
    </div>
  );
}
