"use client";
import React from 'react';
import currency from 'currency.js';
import { Card } from '@/components/ui/Card';
import { Asset } from '@/types/database';
import { Diamond } from 'lucide-react';
import Link from 'next/link';

interface TopHoldingsCardProps {
  assets: Asset[];
  isLoading: boolean;
}

export const TopHoldingsCard = ({ assets, isLoading }: TopHoldingsCardProps) => {
  if (isLoading) {
    return (
      <Card className="animate-pulse h-64 border-none shadow-xl">
        <div className="h-full bg-warmgray-100 dark:bg-warmgray-800 rounded-lg"></div>
      </Card>
    );
  }

  const topAssets = [...assets].sort((a, b) => Number(b.current_value) - Number(a.current_value)).slice(0, 3);
  const hasAssets = topAssets.length > 0;

  return (
    <Card className="flex flex-col h-full shadow-xl">
      <div className="flex items-center justify-between mb-5">
        <h3 className="text-lg font-serif font-bold text-foreground">Top Holdings</h3>
        <Link href="/wealth" className="text-sm font-medium text-forest-600 dark:text-forest-400 hover:underline">
          View all →
        </Link>
      </div>

      <div className="flex-1 flex flex-col justify-center">
        {!hasAssets ? (
           <div className="flex flex-col items-center justify-center text-center py-4 text-warmgray-500 dark:text-warmgray-400 text-sm">
             <Diamond className="w-5 h-5 mb-2 text-warmgray-400" />
             No assets tracking yet
           </div>
        ) : (
          <div className="space-y-4">
            {topAssets.map((asset) => (
              <div key={asset.id} className="flex justify-between items-center">
                <div className="overflow-hidden pr-2">
                  <div className="font-semibold text-sm text-foreground truncate">{asset.name}</div>
                  <div className="text-xs text-warmgray-500 truncate">{asset.institution || asset.category}</div>
                </div>
                <div className="font-bold text-sm text-right shrink-0">
                  {currency(asset.current_value, { symbol: '₹', separator: ',', precision: 0 }).format()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
};
