import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuthStore } from '@/stores/useAuthStore';
import { Asset, Liability, Snapshot } from '@/types/database';

export type NewAsset = Omit<Asset, 'id' | 'user_id' | 'created_at' | 'updated_at'>;
export type NewLiability = Omit<Liability, 'id' | 'user_id' | 'created_at' | 'updated_at'>;

export function useWealthData() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [liabilities, setLiabilities] = useState<Liability[]>([]);
  const [snapshots, setSnapshots] = useState<Snapshot[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const { profile } = useAuthStore();
  const supabase = createClient();

  const fetchAll = useCallback(async () => {
    if (!profile?.id) { setIsLoading(false); return; }
    try {
      setIsLoading(true);
      const [assetsRes, liabRes, snapRes] = await Promise.all([
        supabase.from('assets').select('*').eq('user_id', profile.id).eq('is_active', true).order('current_value', { ascending: false }),
        supabase.from('liabilities').select('*').eq('user_id', profile.id).eq('is_active', true).order('outstanding_amount', { ascending: false }),
        supabase.from('snapshots').select('*').eq('user_id', profile.id).order('date', { ascending: false }).limit(24),
      ]);
      if (assetsRes.error) throw assetsRes.error;
      if (liabRes.error) throw liabRes.error;
      if (snapRes.error) throw snapRes.error;
      setAssets((assetsRes.data as Asset[]) || []);
      setLiabilities((liabRes.data as Liability[]) || []);
      setSnapshots((snapRes.data as Snapshot[]) || []);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error('useWealthData error:', err);
      setError(err as Error);
    } finally {
      setIsLoading(false);
    }
  }, [profile?.id, supabase]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const addAsset = async (data: NewAsset): Promise<{ error: Error | null }> => {
    if (!profile?.id) return { error: new Error('Not authenticated') };
    try {
      const { error } = await supabase.from('assets').insert({ ...data, user_id: profile.id });
      if (error) throw error;
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  const updateAsset = async (id: string, data: Partial<NewAsset>): Promise<{ error: Error | null }> => {
    try {
      const { error } = await supabase.from('assets').update({ ...data, updated_at: new Date().toISOString() }).eq('id', id);
      if (error) throw error;
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  const deleteAsset = async (id: string): Promise<{ error: Error | null }> => {
    try {
      const { error } = await supabase.from('assets').update({ is_active: false }).eq('id', id);
      if (error) throw error;
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  const addLiability = async (data: NewLiability): Promise<{ error: Error | null }> => {
    if (!profile?.id) return { error: new Error('Not authenticated') };
    try {
      const { error } = await supabase.from('liabilities').insert({ ...data, user_id: profile.id });
      if (error) throw error;
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  const deleteLiability = async (id: string): Promise<{ error: Error | null }> => {
    try {
      const { error } = await supabase.from('liabilities').update({ is_active: false }).eq('id', id);
      if (error) throw error;
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  const takeSnapshot = async (): Promise<{ error: Error | null }> => {
    if (!profile?.id) return { error: new Error('Not authenticated') };
    try {
      const totalAssets = assets.reduce((s, a) => s + Number(a.current_value), 0);
      const totalLiabilities = liabilities.reduce((s, l) => s + Number(l.outstanding_amount), 0);
      const breakdown = assets.reduce((acc, a) => {
        acc[a.category] = (acc[a.category] || 0) + Number(a.current_value);
        return acc;
      }, {} as Record<string, number>);
      const liabBreakdown = liabilities.reduce((acc, l) => {
        acc[l.category] = (acc[l.category] || 0) + Number(l.outstanding_amount);
        return acc;
      }, {} as Record<string, number>);
      const { error } = await supabase.from('snapshots').insert({
        user_id: profile.id,
        date: new Date().toISOString().split('T')[0],
        total_assets: totalAssets,
        total_liabilities: totalLiabilities,
        net_worth: totalAssets - totalLiabilities,
        asset_breakdown: breakdown,
        liability_breakdown: liabBreakdown,
      });
      if (error) throw error;
      await fetchAll();
      return { error: null };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) { return { error: err as Error }; }
  };

  const totalAssets = assets.reduce((s, a) => s + Number(a.current_value), 0);
  const totalLiabilities = liabilities.reduce((s, l) => s + Number(l.outstanding_amount), 0);
  const netWorth = totalAssets - totalLiabilities;

  return {
    assets, liabilities, snapshots,
    totalAssets, totalLiabilities, netWorth,
    isLoading, error,
    addAsset, updateAsset, deleteAsset,
    addLiability, deleteLiability,
    takeSnapshot, refetch: fetchAll,
  };
}
