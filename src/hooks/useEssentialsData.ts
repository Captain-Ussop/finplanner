import { useState, useEffect, useCallback, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/useAuthStore';
import { Goal, Budget, RecurringEntry } from '@/types/database';
import { GoalCategory, ExpenseCategory, IncomeCategory, TransactionType, RecurringFrequency } from '@/types/enums';
import { format, startOfMonth, endOfMonth } from 'date-fns';

export type NewGoal = Omit<Goal, 'id' | 'user_id' | 'created_at' | 'updated_at'>;
export type NewBudget = Omit<Budget, 'id' | 'user_id' | 'created_at'>;
export type NewRecurring = Omit<RecurringEntry, 'id' | 'user_id' | 'created_at'>;

export function useEssentialsData() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [recurring, setRecurring] = useState<RecurringEntry[]>([]);
  const [monthlySpend, setMonthlySpend] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { profile } = useAuthStore();
  const supabase = createClient();

  const fetchAll = useCallback(async () => {
    if (!profile?.id) { setIsLoading(false); return; }
    try {
      setIsLoading(true);
      const rangeStart = format(startOfMonth(new Date()), 'yyyy-MM-dd');
      const rangeEnd = format(endOfMonth(new Date()), 'yyyy-MM-dd');

      const [goalsRes, budgetsRes, recurringRes, txRes] = await Promise.all([
        supabase.from('goals').select('*').eq('user_id', profile.id).eq('is_active', true).order('target_date', { ascending: true }),
        supabase.from('budgets').select('*').eq('user_id', profile.id).eq('is_active', true),
        supabase.from('recurring_entries').select('*').eq('user_id', profile.id).eq('is_active', true).order('next_date', { ascending: true }),
        supabase.from('transactions').select('category, amount').eq('user_id', profile.id)
          .eq('type', 'expense').gte('date', rangeStart).lte('date', rangeEnd),
      ]);

      if (goalsRes.error) throw goalsRes.error;
      if (budgetsRes.error) throw budgetsRes.error;
      if (recurringRes.error) throw recurringRes.error;

      setGoals((goalsRes.data as Goal[]) || []);
      setBudgets((budgetsRes.data as Budget[]) || []);
      setRecurring((recurringRes.data as RecurringEntry[]) || []);

      // Aggregate monthly spend per category
      const spend: Record<string, number> = {};
      ((txRes.data as { category: string; amount: number }[]) || []).forEach(t => {
        spend[t.category] = (spend[t.category] || 0) + Number(t.amount);
      });
      setMonthlySpend(spend);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, [profile?.id, supabase]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // ── Goals ──────────────────────────────────────────────
  const addGoal = async (data: NewGoal): Promise<{ error: Error | null }> => {
    if (!profile?.id) return { error: new Error('Not authenticated') };
    try {
      const { error } = await supabase.from('goals').insert({ ...data, user_id: profile.id });
      if (error) throw error;
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  const updateGoal = async (id: string, data: Partial<NewGoal>): Promise<{ error: Error | null }> => {
    try {
      const { error } = await supabase.from('goals').update({ ...data, updated_at: new Date().toISOString() }).eq('id', id);
      if (error) throw error;
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  const deleteGoal = async (id: string): Promise<{ error: Error | null }> => {
    try {
      const { error } = await supabase.from('goals').update({ is_active: false }).eq('id', id);
      if (error) throw error;
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  // ── Budgets ────────────────────────────────────────────
  const addBudget = async (data: NewBudget): Promise<{ error: Error | null }> => {
    if (!profile?.id) return { error: new Error('Not authenticated') };
    try {
      const { error } = await supabase.from('budgets').insert({ ...data, user_id: profile.id });
      if (error) throw error;
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  const deleteBudget = async (id: string): Promise<{ error: Error | null }> => {
    try {
      const { error } = await supabase.from('budgets').update({ is_active: false }).eq('id', id);
      if (error) throw error;
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  // ── Recurring ──────────────────────────────────────────
  const addRecurring = async (data: NewRecurring): Promise<{ error: Error | null }> => {
    if (!profile?.id) return { error: new Error('Not authenticated') };
    try {
      const { error } = await supabase.from('recurring_entries').insert({ ...data, user_id: profile.id });
      if (error) throw error;
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  const deleteRecurring = async (id: string): Promise<{ error: Error | null }> => {
    try {
      const { error } = await supabase.from('recurring_entries').update({ is_active: false }).eq('id', id);
      if (error) throw error;
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  // ── Derived stats ──────────────────────────────────────
  const totalBudgeted = useMemo(() => budgets.reduce((s, b) => s + Number(b.monthly_limit), 0), [budgets]);
  const totalMonthlySpend = useMemo(() => Object.values(monthlySpend).reduce((s, v) => s + v, 0), [monthlySpend]);
  const totalRecurringMonthly = useMemo(() => recurring.reduce((s, r) => {
    const base = Number(r.amount);
    switch (r.frequency as RecurringFrequency) {
      case 'weekly': return s + base * 4.33;
      case 'monthly': return s + base;
      case 'quarterly': return s + base / 3;
      case 'yearly': return s + base / 12;
    }
  }, 0), [recurring]);

  return {
    goals, budgets, recurring, monthlySpend,
    totalBudgeted, totalMonthlySpend, totalRecurringMonthly,
    isLoading, error,
    addGoal, updateGoal, deleteGoal,
    addBudget, deleteBudget,
    addRecurring, deleteRecurring,
    refetch: fetchAll,
  };
}
