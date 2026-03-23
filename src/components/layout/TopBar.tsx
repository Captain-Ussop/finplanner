"use client";
import React, { useState } from 'react';
import { Menu, Moon, Sun, UserCircle } from 'lucide-react';
import { useAuthStore } from '@/stores/useAuthStore';
import { useTheme } from 'next-themes';
import Link from 'next/link';

export const TopBar = ({ onMenuClick }: { onMenuClick: () => void }) => {
  const { profile, signOut } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  return (
    <header className="h-16 bg-white dark:bg-[#2C2C2A] border-b border-warmgray-200 dark:border-warmgray-700 flex items-center justify-between px-4 sm:px-6 z-10 shrink-0">
      <div className="flex items-center">
        <button 
          onClick={onMenuClick}
          className="p-2 mr-2 -ml-2 text-warmgray-500 hover:text-warmgray-900 dark:text-warmgray-400 dark:hover:text-white lg:hidden rounded-md"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>
      
      <div className="flex items-center space-x-2 sm:space-x-4 ml-auto">
        <button 
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 text-warmgray-500 hover:bg-warmgray-100 dark:text-warmgray-400 dark:hover:bg-warmgray-700 rounded-full transition-colors"
          aria-label="Toggle dark mode"
        >
          <Sun className="w-5 h-5 hidden dark:block" />
          <Moon className="w-5 h-5 block dark:hidden" />
        </button>
        
        <div className="relative">
          <button 
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="flex items-center space-x-2 p-1 rounded-full hover:bg-warmgray-50 dark:hover:bg-warmgray-700 transition-colors"
          >
            <UserCircle className="w-8 h-8 text-warmgray-400 dark:text-warmgray-500" />
            <span className="text-sm font-medium text-warmgray-700 dark:text-warmgray-300 hidden md:block pr-2">
              {profile?.name || 'My Profile'}
            </span>
          </button>
          
          {isDropdownOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setIsDropdownOpen(false)} />
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#2C2C2A] rounded-md shadow-lg py-1 border border-warmgray-200 dark:border-warmgray-700 z-20">
                <Link href="/profile" className="block px-4 py-2 text-sm text-warmgray-700 hover:bg-warmgray-50 dark:text-warmgray-300 dark:hover:bg-warmgray-700" onClick={() => setIsDropdownOpen(false)}>
                  Profile
                </Link>
                <Link href="/settings" className="block px-4 py-2 text-sm text-warmgray-700 hover:bg-warmgray-50 dark:text-warmgray-300 dark:hover:bg-warmgray-700" onClick={() => setIsDropdownOpen(false)}>
                  Settings
                </Link>
                <div className="border-t border-warmgray-100 dark:border-warmgray-700 my-1"></div>
                <button 
                  onClick={() => { signOut(); setIsDropdownOpen(false); }}
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                >
                  Logout
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
