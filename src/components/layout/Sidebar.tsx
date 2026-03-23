"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, TrendingUp, Wallet, Target, Upload, Settings } from 'lucide-react';

const MAIN_NAV = [
  { name: 'Overview', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Wealth', href: '/wealth', icon: TrendingUp },
  { name: 'Money', href: '/money', icon: Wallet },
  { name: 'Essentials', href: '/essentials', icon: Target },
];

const TOOLS_NAV = [
  { name: 'Import', href: '/import', icon: Upload },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export const Sidebar = ({ isOpen, onClose }: { isOpen?: boolean, onClose?: () => void }) => {
  const pathname = usePathname();

  const renderLinks = (items: typeof MAIN_NAV) => (
    <ul className="space-y-1">
      {items.map((item) => {
        const isActive = pathname.startsWith(item.href);
        const Icon = item.icon;
        
        return (
          <li key={item.name}>
            <Link
              href={item.href}
              className={`flex items-center px-4 py-2.5 text-sm font-medium transition-colors border-l-4 ${
                isActive 
                  ? 'bg-forest-50 text-forest-600 border-forest-600 dark:bg-forest-900/40 dark:text-forest-400' 
                  : 'border-transparent text-warmgray-700 hover:bg-warmgray-50 hover:text-warmgray-900 dark:text-warmgray-300 dark:hover:bg-warmgray-800 dark:hover:text-white'
              }`}
              onClick={onClose}
            >
              <Icon className="w-5 h-5 mr-3" />
              {item.name}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden" 
          onClick={onClose}
        />
      )}
      
      {/* Sidebar aside */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-[240px] bg-white dark:bg-[#2C2C2A] border-r border-warmgray-200 dark:border-warmgray-700 flex flex-col transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 h-16 flex items-center shrink-0">
          <h1 className="text-2xl font-bold font-serif text-forest-700 dark:text-forest-500 tracking-tight">FinPlanner</h1>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4 flex flex-col gap-6">
          <div className="px-3">
            <h2 className="px-4 text-xs font-semibold text-warmgray-500 uppercase tracking-wider mb-2">Main</h2>
            {renderLinks(MAIN_NAV)}
          </div>
          
          <div className="px-3">
            <h2 className="px-4 text-xs font-semibold text-warmgray-500 uppercase tracking-wider mb-2">Tools</h2>
            {renderLinks(TOOLS_NAV)}
          </div>
        </div>
        
        <div className="p-4 shrink-0">
          <div className="bg-gradient-to-r from-forest-600 to-forest-500 rounded-xl p-4 text-white shadow-md">
            <h3 className="font-semibold text-sm mb-1">Upgrade to Pro</h3>
            <p className="text-xs text-forest-50 mb-3 opacity-90">Unlock advanced analytics and unlimited imports.</p>
            <button className="w-full py-1.5 px-3 bg-white text-forest-700 text-xs font-bold rounded-lg hover:bg-cream-50 transition-colors">
              Upgrade Now
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
