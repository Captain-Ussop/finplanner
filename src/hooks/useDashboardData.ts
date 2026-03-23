import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/useAuthStore';
import { Snapshot, Asset, Liability, Transaction, Goal } from '@/types/database';

export interface DashboardMetrics {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  investedAmount: number;
  assetsCount: number;
  liabilitiesCount: number;
  healthScore: number | null;
}

export interface DashboardData {
  snapshots: Snapshot[];
  assets: Asset[];
  liabilities: Liability[];
  transactions: Transaction[];
  goals: Goal[];
  metrics: DashboardMetrics;
}

export function useDashboardData() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { profile } = useAuthStore();
  const supabase = createClient();

  useEffect(() => {
    async function fetchData() {
      if (!profile?.id) {
        setIsLoading(false);
        return;
      }
      
      try {
        setIsLoading(true);
        // Fetch snapshots
        const { data: snapshots, error: snapError } = await supabase
          .from('snapshots')
          .select('*')
          .eq('user_id', profile.id)
          .order('date', { ascending: false })
          .limit(12);
        
        if (snapError) throw snapError;

        // Fetch assets
        const { data: assets, error: assetsError } = await supabase
          .from('assets')
          .select('*')
          .eq('user_id', profile.id)
          .eq('is_active', true);
        
        if (assetsError) throw assetsError;

        // Fetch liabilities
        const { data: liabilities, error: liabError } = await supabase
          .from('liabilities')
          .select('*')
          .eq('user_id', profile.id)
          .eq('is_active', true);
          
        if (liabError) throw liabError;
        
        // Fetch transactions (past 6 months for cashflow map)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
        sixMonthsAgo.setDate(1); // 1st of that month
        
        const { data: transactions, error: txError } = await supabase
          .from('transactions')
          .select('*')
          .eq('user_id', profile.id)
          .gte('date', sixMonthsAgo.toISOString().split('T')[0]);
          
        if (txError) throw txError;

        // Fetch active goals
        const { data: goals, error: goalsError } = await supabase
          .from('goals')
          .select('*')
          .eq('user_id', profile.id)
          .eq('is_active', true)
          .order('target_date', { ascending: true })
          .limit(3);
          
        if (goalsError) throw goalsError;

        // Calculate totals
        const totalAssets = (assets as Asset[])?.reduce((sum, a) => sum + (a.current_value || 0), 0) || 0;
        const totalLiabilities = (liabilities as Liability[])?.reduce((sum, l) => sum + (l.outstanding_amount || 0), 0) || 0;
        const netWorth = totalAssets - totalLiabilities;
        const investedAmount = (assets as Asset[])?.reduce((sum, a) => sum + (a.invested_value || a.current_value || 0), 0) || 0;
        
        setData({
          snapshots: (snapshots as Snapshot[])?.reverse() || [],
          assets: (assets as Asset[]) || [],
          liabilities: (liabilities as Liability[]) || [],
          transactions: (transactions as Transaction[]) || [],
          goals: (goals as Goal[]) || [],
          metrics: {
            totalAssets,
            totalLiabilities,
            netWorth,
            investedAmount,
            assetsCount: assets?.length || 0,
            liabilitiesCount: liabilities?.length || 0,
            healthScore: calculateHealthScore(totalAssets, totalLiabilities)
          }
        });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        console.error('Error fetching dashboard data:', err);
        setError(err as Error);
      } finally {
        setIsLoading(false);
      }
    }

    if (profile?.id) {
      fetchData();
    } else {
      setIsLoading(false);
    }
  }, [profile?.id, supabase]);

  return { data, isLoading, error };
}

function calculateHealthScore(assets: number, liabilities: number) {
  if (assets === 0 && liabilities === 0) return null; // Not configured
  if (assets === 0) return 0;
  const ratio = (assets - liabilities) / assets;
  const score = Math.max(0, Math.min(100, Math.round(ratio * 100)));
  return score;
}
