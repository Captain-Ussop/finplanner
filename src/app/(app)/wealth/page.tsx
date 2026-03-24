"use client";
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import currency from 'currency.js';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar
} from 'recharts';
import { Search, Download, Upload, Plus, TrendingUp, TrendingDown, Trash2, Camera, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useWealthData } from '@/hooks/useWealthData';
import { AddAssetModal } from '@/components/wealth/AddAssetModal';
import { AddLiabilityModal } from '@/components/wealth/AddLiabilityModal';
import { Asset, Liability } from '@/types/database';
import { AssetCategory } from '@/types/enums';
import { format, parseISO, subMonths } from 'date-fns';

const fmt = (v: number) => currency(v, { symbol: '₹', separator: ',', precision: 0, pattern: '!#' }).format();

const ASSET_COLOR: Record<string, string> = {
  equity: '#2E7D32', mutual_fund: '#1B5E20', etf: '#43A047', gold: '#BA7517',
  real_estate: '#185FA5', fixed_deposit: '#534AB7', cash: '#888780', crypto: '#D85A30',
  recurring_deposit: '#7B3FA5', ppf: '#00796B', epf: '#00838F', nps: '#0277BD',
  sgb: '#C8971B', ulip: '#6D4C41', elss: '#558B2F', bonds: '#4527A0', p2p: '#AD1457', other: '#9E9E9E',
};

const CATEGORY_LABELS: Partial<Record<AssetCategory, string>> = {
  equity: 'Equity', mutual_fund: 'Mutual Fund', etf: 'ETF', fixed_deposit: 'Fixed Deposit',
  recurring_deposit: 'RD', ppf: 'PPF', epf: 'EPF', nps: 'NPS', sgb: 'SGB',
  ulip: 'ULIP', elss: 'ELSS', gold: 'Gold', crypto: 'Crypto',
  real_estate: 'Real Estate', cash: 'Cash', bonds: 'Bonds', p2p: 'P2P', other: 'Other',
};

type WealthTab = 'assets' | 'liabilities' | 'networth' | 'allocation';
type TimeRange = '3m' | '6m' | '1y' | 'all';

// ─── Asset Row ─────────────────────────────────────────
const AssetRow = ({ asset, onDelete }: { asset: Asset; onDelete: (id: string) => void }) => {
  const gain = asset.invested_value ? Number(asset.current_value) - Number(asset.invested_value) : null;
  const gainPct = gain !== null && asset.invested_value ? (gain / Number(asset.invested_value)) * 100 : null;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="flex items-center justify-between px-4 py-3.5 hover:bg-cream-50 dark:hover:bg-white/5 rounded-xl transition-colors group">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-2 h-10 rounded-full shrink-0" style={{ backgroundColor: ASSET_COLOR[asset.category] || '#888' }} />
        <div className="min-w-0">
          <div className="font-semibold text-sm text-foreground truncate">{asset.name}</div>
          <div className="flex items-center gap-2 mt-0.5">
            {asset.institution && <span className="text-xs text-warmgray-500 dark:text-warmgray-400 bg-warmgray-100 dark:bg-warmgray-800 px-1.5 py-0.5 rounded">{asset.institution}</span>}
            <span className="text-xs font-medium" style={{ color: ASSET_COLOR[asset.category] }}>{CATEGORY_LABELS[asset.category as AssetCategory] || asset.category}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-4 shrink-0 ml-4">
        <div className="text-right">
          <div className="font-bold text-sm text-foreground">{fmt(Number(asset.current_value))}</div>
          {gainPct !== null && (
            <div className={`flex items-center justify-end gap-0.5 text-xs font-medium ${gainPct >= 0 ? 'text-green-600' : 'text-red-500'}`}>
              {gainPct >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {Math.abs(gainPct).toFixed(1)}%
            </div>
          )}
        </div>
        <button onClick={() => onDelete(asset.id)}
          className="opacity-0 group-hover:opacity-100 p-1.5 text-warmgray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
};

// ─── Liability Row ──────────────────────────────────────
const LiabilityRow = ({ liability, onDelete }: { liability: Liability; onDelete: (id: string) => void }) => (
  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
    className="flex items-center justify-between px-4 py-3.5 hover:bg-red-50/40 dark:hover:bg-red-900/10 rounded-xl transition-colors group">
    <div className="flex items-center gap-3 min-w-0">
      <div className="w-2 h-10 rounded-full shrink-0 bg-red-400" />
      <div className="min-w-0">
        <div className="font-semibold text-sm text-foreground truncate">{liability.name}</div>
        <div className="flex items-center gap-2 mt-0.5">
          {liability.institution && <span className="text-xs text-warmgray-500 bg-warmgray-100 dark:bg-warmgray-800 px-1.5 py-0.5 rounded">{liability.institution}</span>}
          {liability.interest_rate && <span className="text-xs text-red-500">{liability.interest_rate}% p.a.</span>}
          {liability.emi_amount && <span className="text-xs text-warmgray-500">EMI: {fmt(Number(liability.emi_amount))}/mo</span>}
        </div>
      </div>
    </div>
    <div className="flex items-center gap-4 shrink-0 ml-4">
      <div className="text-right">
        <div className="font-bold text-sm text-red-600 dark:text-red-400">{fmt(Number(liability.outstanding_amount))}</div>
        {liability.original_amount && (
          <div className="text-xs text-warmgray-400">of {fmt(Number(liability.original_amount))}</div>
        )}
      </div>
      <button onClick={() => onDelete(liability.id)}
        className="opacity-0 group-hover:opacity-100 p-1.5 text-warmgray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all">
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  </motion.div>
);

// ─── Main Page ───────────────────────────────────────────
export default function WealthPage() {
  const { assets, liabilities, snapshots, totalAssets, totalLiabilities, netWorth,
    isLoading, addAsset, addLiability, deleteAsset, deleteLiability, takeSnapshot } = useWealthData();

  const [activeTab, setActiveTab] = useState<WealthTab>('assets');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [showAddAsset, setShowAddAsset] = useState(false);
  const [showAddLiability, setShowAddLiability] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('6m');
  const [snapshotLoading, setSnapshotLoading] = useState(false);
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(new Set());

  // Filtered assets
  const filteredAssets = useMemo(() => {
    let list = assets;
    if (searchQuery) list = list.filter(a => a.name.toLowerCase().includes(searchQuery.toLowerCase()) || a.institution?.toLowerCase().includes(searchQuery.toLowerCase()));
    if (activeCategory !== 'all') list = list.filter(a => a.category === activeCategory);
    return list;
  }, [assets, searchQuery, activeCategory]);

  // Category pills for assets
  const categoryGroups = useMemo(() => {
    const groups: Record<string, Asset[]> = {};
    filteredAssets.forEach(a => { if (!groups[a.category]) groups[a.category] = []; groups[a.category].push(a); });
    return groups;
  }, [filteredAssets]);

  const uniqueCategories = useMemo(() => Array.from(new Set(assets.map(a => a.category))), [assets]);

  // Net worth chart data (filtered by time range)
  const chartData = useMemo(() => {
    const sorted = [...snapshots].sort((a, b) => a.date.localeCompare(b.date));
    const cutoff = timeRange === 'all' ? null : subMonths(new Date(), timeRange === '3m' ? 3 : timeRange === '6m' ? 6 : 12);
    const filtered = cutoff ? sorted.filter(s => parseISO(s.date) >= cutoff) : sorted;
    return filtered.map(s => ({ date: format(parseISO(s.date), 'MMM yy'), value: s.net_worth || 0, assets: s.total_assets || 0, liabilities: s.total_liabilities || 0 }));
  }, [snapshots, timeRange]);

  // Allocation chart data
  const allocationData = useMemo(() => {
    const totals: Record<string, number> = {};
    assets.forEach(a => { totals[a.category] = (totals[a.category] || 0) + Number(a.current_value); });
    return Object.entries(totals).map(([k, v]) => ({ name: CATEGORY_LABELS[k as AssetCategory] || k, value: v, color: ASSET_COLOR[k] || '#888', pct: totalAssets > 0 ? ((v / totalAssets) * 100).toFixed(1) : '0' })).sort((a, b) => b.value - a.value);
  }, [assets, totalAssets]);

  const toggleCategory = (cat: string) => {
    setCollapsedCategories(prev => { const n = new Set(prev); n.has(cat) ? n.delete(cat) : n.add(cat); return n; });
  };

  const handleSnapshot = async () => {
    setSnapshotLoading(true);
    await takeSnapshot();
    setSnapshotLoading(false);
  };

  const tabs: { id: WealthTab; label: string }[] = [
    { id: 'assets', label: `Assets ${assets.length > 0 ? `(${assets.length})` : ''}` },
    { id: 'liabilities', label: `Liabilities ${liabilities.length > 0 ? `(${liabilities.length})` : ''}` },
    { id: 'networth', label: 'Net Worth' },
    { id: 'allocation', label: 'Allocation' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Wealth</h1>
          <p className="text-warmgray-500 dark:text-warmgray-400 mt-1">
            {fmt(totalAssets)} assets · {fmt(totalLiabilities)} liabilities
          </p>
        </div>
        <div className="flex items-center gap-2">
          {activeTab === 'assets' && <Button variant="primary" size="sm" onClick={() => setShowAddAsset(true)}><Plus className="w-4 h-4 mr-1" />Add Asset</Button>}
          {activeTab === 'liabilities' && <Button variant="danger" size="sm" onClick={() => setShowAddLiability(true)}><Plus className="w-4 h-4 mr-1" />Add Liability</Button>}
          {activeTab === 'networth' && <Button variant="secondary" size="sm" isLoading={snapshotLoading} onClick={handleSnapshot}><Camera className="w-4 h-4 mr-1" />Take Snapshot</Button>}
        </div>
      </div>

      {/* Net Worth Hero */}
      <Card className="flex flex-col sm:flex-row items-center justify-between gap-4 py-5 bg-gradient-to-br from-forest-900 to-forest-700 text-white border-0 shadow-xl">
        <div>
          <p className="text-xs font-semibold text-forest-200 uppercase tracking-widest mb-1">Net Worth</p>
          <p className="text-4xl font-serif font-bold">{fmt(netWorth)}</p>
        </div>
        <div className="flex gap-8 sm:gap-12">
          <div className="text-center sm:text-right">
            <p className="text-xs text-forest-300 uppercase tracking-wide">Assets</p>
            <p className="text-xl font-bold text-green-300">{fmt(totalAssets)}</p>
          </div>
          <div className="text-center sm:text-right">
            <p className="text-xs text-forest-300 uppercase tracking-wide">Liabilities</p>
            <p className="text-xl font-bold text-red-300">{fmt(totalLiabilities)}</p>
          </div>
        </div>
      </Card>

      {/* Tab Bar */}
      <div className="border-b border-warmgray-200 dark:border-warmgray-800">
        <div className="flex space-x-0 -mb-px">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${activeTab === tab.id ? 'border-forest-600 text-forest-700 dark:text-forest-400' : 'border-transparent text-warmgray-500 hover:text-foreground'}`}>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence mode="wait">

        {/* ── ASSETS TAB ── */}
        {activeTab === 'assets' && (
          <motion.div key="assets" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            {/* Search + filter row */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-warmgray-400" />
                <input placeholder="Search assets..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-warmgray-200 dark:border-warmgray-700 bg-white dark:bg-[#1A1A1A] text-sm focus:outline-none focus:ring-2 focus:ring-forest-500 text-foreground" />
              </div>
              <div className="flex gap-2 flex-wrap">
                <button onClick={() => setActiveCategory('all')}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${activeCategory === 'all' ? 'bg-forest-600 text-white' : 'bg-warmgray-100 dark:bg-warmgray-800 text-warmgray-600 dark:text-warmgray-300 hover:bg-warmgray-200'}`}>
                  All ({assets.length})
                </button>
                {uniqueCategories.map(cat => (
                  <button key={cat} onClick={() => setActiveCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${activeCategory === cat ? 'text-white' : 'bg-warmgray-100 dark:bg-warmgray-800 text-warmgray-600 dark:text-warmgray-300 hover:bg-warmgray-200'}`}
                    style={activeCategory === cat ? { backgroundColor: ASSET_COLOR[cat] } : {}}>
                    {CATEGORY_LABELS[cat as AssetCategory] || cat} ({assets.filter(a => a.category === cat).length})
                  </button>
                ))}
              </div>
            </div>

            {isLoading ? (
              <Card><div className="animate-pulse space-y-3">{[1,2,3].map(i=><div key={i} className="h-14 bg-warmgray-100 dark:bg-warmgray-800 rounded-xl" />)}</div></Card>
            ) : filteredAssets.length === 0 ? (
              <Card className="text-center py-16">
                <div className="text-5xl mb-4">💰</div>
                <h3 className="text-xl font-serif font-bold text-foreground mb-2">No assets yet</h3>
                <p className="text-warmgray-500 dark:text-warmgray-400 mb-6 max-w-sm mx-auto">Add your investments, savings, and properties to see your complete financial picture.</p>
                <Button variant="primary" onClick={() => setShowAddAsset(true)}><Plus className="w-4 h-4 mr-2" />Add Asset</Button>
              </Card>
            ) : (
              <Card className="p-0 overflow-hidden">
                {Object.entries(categoryGroups).map(([cat, catAssets]) => (
                  <div key={cat} className="border-b border-warmgray-100 dark:border-warmgray-800 last:border-0">
                    <button onClick={() => toggleCategory(cat)} className="w-full flex items-center justify-between px-4 py-3 hover:bg-cream-50 dark:hover:bg-white/5 transition-colors">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: ASSET_COLOR[cat] }} />
                        <span className="text-sm font-semibold text-foreground">{CATEGORY_LABELS[cat as AssetCategory] || cat}</span>
                        <span className="text-xs text-warmgray-500">{catAssets.length} {catAssets.length === 1 ? 'holding' : 'holdings'}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-foreground">{fmt(catAssets.reduce((s,a) => s + Number(a.current_value),0))}</span>
                        {collapsedCategories.has(cat) ? <ChevronDown className="w-4 h-4 text-warmgray-400" /> : <ChevronUp className="w-4 h-4 text-warmgray-400" />}
                      </div>
                    </button>
                    {!collapsedCategories.has(cat) && (
                      <div className="px-2 pb-2">
                        {catAssets.map(a => <AssetRow key={a.id} asset={a} onDelete={deleteAsset} />)}
                      </div>
                    )}
                  </div>
                ))}
              </Card>
            )}
          </motion.div>
        )}

        {/* ── LIABILITIES TAB ── */}
        {activeTab === 'liabilities' && (
          <motion.div key="liabilities" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
            {isLoading ? (
              <Card><div className="animate-pulse space-y-3">{[1,2].map(i=><div key={i} className="h-14 bg-warmgray-100 dark:bg-warmgray-800 rounded-xl" />)}</div></Card>
            ) : liabilities.length === 0 ? (
              <Card className="text-center py-16">
                <div className="text-5xl mb-4">🎉</div>
                <h3 className="text-xl font-serif font-bold text-foreground mb-2">Debt free!</h3>
                <p className="text-warmgray-500 dark:text-warmgray-400 mb-6 max-w-sm mx-auto">No liabilities recorded. Add loans, credit cards, or other debts to track what you owe.</p>
                <Button variant="danger" onClick={() => setShowAddLiability(true)}><Plus className="w-4 h-4 mr-2" />Add Liability</Button>
              </Card>
            ) : (
              <Card className="p-2 space-y-1">
                {liabilities.map(l => <LiabilityRow key={l.id} liability={l} onDelete={deleteLiability} />)}
              </Card>
            )}
          </motion.div>
        )}

        {/* ── NET WORTH TAB ── */}
        {activeTab === 'networth' && (
          <motion.div key="networth" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            {/* Chart card */}
            <Card>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-lg font-serif font-bold text-foreground">Net Worth Over Time</h3>
                  <p className="text-sm text-warmgray-500">{snapshots.length} snapshots recorded</p>
                </div>
                <div className="flex gap-1">
                  {(['3m','6m','1y','all'] as TimeRange[]).map(r => (
                    <button key={r} onClick={() => setTimeRange(r)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${timeRange === r ? 'bg-forest-600 text-white' : 'text-warmgray-500 hover:bg-warmgray-100 dark:hover:bg-warmgray-800'}`}>
                      {r.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              {chartData.length < 2 ? (
                <div className="h-48 flex flex-col items-center justify-center text-center text-warmgray-400">
                  <Camera className="w-8 h-8 mb-2 opacity-50" />
                  <p className="text-sm">Take at least 2 snapshots to see your trend</p>
                  <Button className="mt-4" variant="secondary" size="sm" isLoading={snapshotLoading} onClick={handleSnapshot}>
                    <Camera className="w-4 h-4 mr-1" />Take Snapshot Now
                  </Button>
                </div>
              ) : (
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top:5, right:5, left:0, bottom:0 }}>
                      <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize:11, fill:'#888780' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize:11, fill:'#888780' }} tickFormatter={v => `₹${(v/100000).toFixed(0)}L`} />
                      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                      <Tooltip formatter={(v: any) => fmt(Number(v))} contentStyle={{ borderRadius:'8px', border:'none', boxShadow:'0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                      <Line type="monotone" dataKey="value" stroke="#2E7D32" strokeWidth={3} dot={false} name="Net Worth" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </Card>

            {/* Snapshot history */}
            <Card>
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-lg font-serif font-bold text-foreground">Snapshot History</h3>
                <Button variant="secondary" size="sm" isLoading={snapshotLoading} onClick={handleSnapshot}>
                  <Camera className="w-4 h-4 mr-1" />Take Snapshot
                </Button>
              </div>
              {snapshots.length === 0 ? (
                <p className="text-warmgray-500 text-sm text-center py-8">No snapshots yet. Take your first one to start tracking.</p>
              ) : (
                <div className="divide-y divide-warmgray-100 dark:divide-warmgray-800">
                  {snapshots.map((snap, idx) => {
                    const prev = snapshots[idx + 1];
                    const delta = prev ? (snap.net_worth || 0) - (prev.net_worth || 0) : null;
                    return (
                      <div key={snap.id} className="flex items-center justify-between py-3.5">
                        <div>
                          <p className="font-semibold text-sm text-foreground">{format(parseISO(snap.date), 'dd MMM yyyy')}</p>
                          <p className="text-xs text-warmgray-500 mt-0.5">{fmt(snap.total_assets || 0)} assets · {fmt(snap.total_liabilities || 0)} liabilities</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-sm text-foreground">{fmt(snap.net_worth || 0)}</p>
                          {delta !== null && (
                            <p className={`text-xs font-medium ${delta >= 0 ? 'text-green-600' : 'text-red-500'}`}>
                              {delta >= 0 ? '+' : ''}{fmt(delta)}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </motion.div>
        )}

        {/* ── ALLOCATION TAB ── */}
        {activeTab === 'allocation' && (
          <motion.div key="allocation" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            {assets.length === 0 ? (
              <Card className="text-center py-16">
                <div className="text-5xl mb-4">📊</div>
                <h3 className="text-xl font-serif font-bold text-foreground mb-2">No data yet</h3>
                <p className="text-warmgray-500 dark:text-warmgray-400 mb-6">Add assets to see your allocation breakdown.</p>
                <Button variant="primary" onClick={() => setShowAddAsset(true)}><Plus className="w-4 h-4 mr-2" />Add Asset</Button>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Donut */}
                  <Card>
                    <h3 className="text-lg font-serif font-bold text-foreground mb-5">Asset Classes</h3>
                    <div className="h-52">
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie data={allocationData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={3} dataKey="value" stroke="none">
                            {allocationData.map((e, i) => <Cell key={i} fill={e.color} />)}
                          </Pie>
                          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                          <Tooltip formatter={(v: any) => fmt(Number(v))} contentStyle={{ borderRadius:'8px', border:'none' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="mt-4 space-y-2">
                      {allocationData.map(item => (
                        <div key={item.name} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                            <span className="text-warmgray-700 dark:text-warmgray-300">{item.name}</span>
                          </div>
                          <div className="flex gap-3">
                            <span className="font-medium text-foreground">{fmt(item.value)}</span>
                            <span className="text-warmgray-400 w-10 text-right">{item.pct}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </Card>

                  {/* Bar chart — top holdings */}
                  <Card>
                    <h3 className="text-lg font-serif font-bold text-foreground mb-5">Top Holdings</h3>
                    <div className="h-64">
                      <ResponsiveContainer>
                        <BarChart data={assets.slice(0,10).map(a => ({ name: a.name.length > 16 ? a.name.slice(0,16)+'…' : a.name, value: Number(a.current_value), color: ASSET_COLOR[a.category] }))} layout="vertical" margin={{ left:0, right:10 }}>
                          <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize:10, fill:'#888780' }} tickFormatter={v => `₹${(v/100000).toFixed(0)}L`} />
                          <YAxis type="category" dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize:11, fill:'#888780' }} width={100} />
                          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                          <Tooltip formatter={(v: any) => fmt(Number(v))} contentStyle={{ borderRadius:'8px', border:'none' }} />
                          <Bar dataKey="value" radius={[0,4,4,0]}>
                            {assets.slice(0,10).map((a, i) => <Cell key={i} fill={ASSET_COLOR[a.category] || '#888'} />)}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>
                </div>

                {/* Allocation table */}
                <Card>
                  <h3 className="text-lg font-serif font-bold text-foreground mb-5">Full Breakdown</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-warmgray-100 dark:border-warmgray-800">
                          <th className="text-left pb-3 font-semibold text-xs text-warmgray-500 uppercase tracking-wider">Category</th>
                          <th className="text-right pb-3 font-semibold text-xs text-warmgray-500 uppercase tracking-wider">Value</th>
                          <th className="text-right pb-3 font-semibold text-xs text-warmgray-500 uppercase tracking-wider">% of Portfolio</th>
                          <th className="text-right pb-3 font-semibold text-xs text-warmgray-500 uppercase tracking-wider hidden sm:table-cell">Recommended</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-warmgray-50 dark:divide-warmgray-900">
                        {allocationData.map(item => (
                          <tr key={item.name} className="hover:bg-cream-50 dark:hover:bg-white/5 transition-colors">
                            <td className="py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                                {item.name}
                              </div>
                            </td>
                            <td className="py-3 text-right font-medium text-foreground">{fmt(item.value)}</td>
                            <td className="py-3 text-right">
                              <span className="font-medium text-foreground">{item.pct}%</span>
                            </td>
                            <td className="py-3 text-right text-warmgray-400 hidden sm:table-cell text-xs">
                              {item.name === 'Equity' ? '40–60%' : item.name === 'Gold' ? '5–10%' : item.name === 'Cash' ? '5–10%' : item.name === 'Real Estate' ? '15–25%' : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <AddAssetModal isOpen={showAddAsset} onClose={() => setShowAddAsset(false)} onSubmit={addAsset} />
      <AddLiabilityModal isOpen={showAddLiability} onClose={() => setShowAddLiability(false)} onSubmit={addLiability} />
    </div>
  );
}
