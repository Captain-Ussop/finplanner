import { useState, useEffect, useCallback, useMemo } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/useAuthStore';
import { Transaction } from '@/types/database';
import { TransactionType, ExpenseCategory, IncomeCategory } from '@/types/enums';
import { startOfMonth, endOfMonth, startOfWeek, endOfWeek, subMonths, format, parseISO, isWithinInterval } from 'date-fns';

export type TimeFilter = 'week' | 'month' | 'last_month' | '6m' | '12m' | 'custom';

export interface NewTransaction {
  type: TransactionType;
  amount: number;
  currency: string;
  category: ExpenseCategory | IncomeCategory | string;
  description: string | null;
  date: string;
  is_recurring: boolean;
  recurring_id: string | null;
  tags: string[] | null;
}

export function useMoneyData(timeFilter: TimeFilter = 'month', customStart?: string, customEnd?: string) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { profile } = useAuthStore();
  const supabase = createClient();

  // Compute date range from filter
  const { rangeStart, rangeEnd } = useMemo(() => {
    const now = new Date();
    switch (timeFilter) {
      case 'week':
        return { rangeStart: format(startOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd'), rangeEnd: format(endOfWeek(now, { weekStartsOn: 1 }), 'yyyy-MM-dd') };
      case 'month':
        return { rangeStart: format(startOfMonth(now), 'yyyy-MM-dd'), rangeEnd: format(endOfMonth(now), 'yyyy-MM-dd') };
      case 'last_month': {
        const lm = subMonths(now, 1);
        return { rangeStart: format(startOfMonth(lm), 'yyyy-MM-dd'), rangeEnd: format(endOfMonth(lm), 'yyyy-MM-dd') };
      }
      case '6m':
        return { rangeStart: format(subMonths(now, 6), 'yyyy-MM-dd'), rangeEnd: format(now, 'yyyy-MM-dd') };
      case '12m':
        return { rangeStart: format(subMonths(now, 12), 'yyyy-MM-dd'), rangeEnd: format(now, 'yyyy-MM-dd') };
      case 'custom':
        return { rangeStart: customStart || format(startOfMonth(now), 'yyyy-MM-dd'), rangeEnd: customEnd || format(endOfMonth(now), 'yyyy-MM-dd') };
    }
  }, [timeFilter, customStart, customEnd]);

  const fetchTransactions = useCallback(async () => {
    if (!profile?.id) { setIsLoading(false); return; }
    try {
      setIsLoading(true);
      const { data, error: fetchError } = await supabase
        .from('transactions')
        .select('*')
        .eq('user_id', profile.id)
        .gte('date', rangeStart)
        .lte('date', rangeEnd)
        .order('date', { ascending: false });
      if (fetchError) throw fetchError;
      setTransactions((data as Transaction[]) || []);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, [profile?.id, rangeStart, rangeEnd, supabase]);

  // Fetch 12 months of data for charts (independent of filter)
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([]);
  const fetchAll = useCallback(async () => {
    if (!profile?.id) return;
    const since = format(subMonths(new Date(), 12), 'yyyy-MM-dd');
    const { data } = await supabase.from('transactions').select('*').eq('user_id', profile.id).gte('date', since).order('date', { ascending: true });
    setAllTransactions((data as Transaction[]) || []);
  }, [profile?.id, supabase]);

  useEffect(() => { fetchTransactions(); fetchAll(); }, [fetchTransactions, fetchAll]);

  const addTransaction = async (data: NewTransaction): Promise<{ error: Error | null }> => {
    if (!profile?.id) return { error: new Error('Not authenticated') };
    try {
      const { error: insertError } = await supabase.from('transactions').insert({ ...data, user_id: profile.id });
      if (insertError) throw insertError;
      await fetchTransactions();
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  const updateTransaction = async (id: string, data: Partial<NewTransaction>): Promise<{ error: Error | null }> => {
    try {
      const { error: updateError } = await supabase.from('transactions').update({ ...data, updated_at: new Date().toISOString() }).eq('id', id);
      if (updateError) throw updateError;
      await fetchTransactions();
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  const deleteTransaction = async (id: string): Promise<{ error: Error | null }> => {
    try {
      const { error: deleteError } = await supabase.from('transactions').delete().eq('id', id);
      if (deleteError) throw deleteError;
      await fetchTransactions();
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  const expenses = useMemo(() => transactions.filter(t => t.type === 'expense'), [transactions]);
  const incomes = useMemo(() => transactions.filter(t => t.type === 'income'), [transactions]);
  const totalExpenses = useMemo(() => expenses.reduce((s, t) => s + Number(t.amount), 0), [expenses]);
  const totalIncome = useMemo(() => incomes.reduce((s, t) => s + Number(t.amount), 0), [incomes]);
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

  // Category breakdown for expenses
  const expenseByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach(t => { map[t.category] = (map[t.category] || 0) + Number(t.amount); });
    return Object.entries(map).map(([cat, val]) => ({ category: cat, amount: val })).sort((a, b) => b.amount - a.amount);
  }, [expenses]);

  // Monthly aggregates (last 12 months from allTransactions)
  const monthlyData = useMemo(() => {
    const months: Record<string, { income: number; expense: number; label: string }> = {};
    for (let i = 11; i >= 0; i--) {
      const d = subMonths(new Date(), i);
      const key = format(d, 'yyyy-MM');
      months[key] = { income: 0, expense: 0, label: format(d, 'MMM yy') };
    }
    allTransactions.forEach(t => {
      const key = t.date.slice(0, 7);
      if (months[key]) {
        if (t.type === 'income') months[key].income += Number(t.amount);
        else months[key].expense += Number(t.amount);
      }
    });
    return Object.values(months);
  }, [allTransactions]);

  // Daily spending this month
  const dailySpending = useMemo(() => {
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);
    const days: Record<string, number> = {};
    const thisMonthExpenses = allTransactions.filter(t =>
      t.type === 'expense' && isWithinInterval(parseISO(t.date), { start: monthStart, end: monthEnd })
    );
    thisMonthExpenses.forEach(t => {
      const day = t.date;
      days[day] = (days[day] || 0) + Number(t.amount);
    });
    // Build cumulative
    let cumulative = 0;
    const result: { date: string; label: string; daily: number; cumulative: number }[] = [];
    const today = format(now, 'yyyy-MM-dd');
    let d = new Date(monthStart);
    while (d <= monthEnd) {
      const key = format(d, 'yyyy-MM-dd');
      const daily = days[key] || 0;
      if (key <= today) {
        cumulative += daily;
        result.push({ date: key, label: format(d, 'd'), daily, cumulative });
      }
      d = new Date(d.getTime() + 86400000);
    }
    return result;
  }, [allTransactions]);

  // Top merchants
  const topMerchants = useMemo(() => {
    const map: Record<string, { total: number; count: number }> = {};
    expenses.forEach(t => {
      const key = t.description || 'Other';
      if (!map[key]) map[key] = { total: 0, count: 0 };
      map[key].total += Number(t.amount);
      map[key].count += 1;
    });
    return Object.entries(map).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.total - a.total).slice(0, 10);
  }, [expenses]);

  return {
    transactions, expenses, incomes,
    totalExpenses, totalIncome, savingsRate,
    expenseByCategory, monthlyData, dailySpending, topMerchants,
    allTransactions, isLoading, error, rangeStart, rangeEnd,
    addTransaction, updateTransaction, deleteTransaction,
    refetch: fetchTransactions,
  };
}
