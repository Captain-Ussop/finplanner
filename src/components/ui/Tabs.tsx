"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';

export interface Tab {
  id: string;
  label: string;
  content: React.ReactNode;
}

export interface TabsProps {
  tabs: Tab[];
  defaultTabId?: string;
  activeId?: string;
  onChange?: (id: string) => void;
}

export const Tabs = ({ tabs, defaultTabId, activeId: controlledActiveId, onChange }: TabsProps) => {
  const [internalActiveId, setInternalActiveId] = useState(defaultTabId || tabs[0]?.id);
  
  const isControlled = controlledActiveId !== undefined;
  const activeId = isControlled ? controlledActiveId : internalActiveId;

  const handleTabClick = (id: string) => {
    if (!isControlled) {
      setInternalActiveId(id);
    }
    if (onChange) {
      onChange(id);
    }
  };

  const activeContent = tabs.find(tab => tab.id === activeId)?.content;

  return (
    <div>
      <div className="flex space-x-6 border-b border-warmgray-200 dark:border-warmgray-700 relative">
        {tabs.map((tab) => {
          const isActive = tab.id === activeId;
          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab.id)}
              className={`pb-3 text-sm font-medium transition-colors relative focus:outline-none ${
                isActive 
                  ? 'text-forest-700 dark:text-forest-400' 
                  : 'text-warmgray-500 hover:text-warmgray-900 dark:text-warmgray-400 dark:hover:text-white'
              }`}
            >
              {tab.label}
              {isActive && (
                <motion.div
                  layoutId="tabs-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-forest-600 dark:bg-forest-400"
                  initial={false}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>
      <div className="py-6">
        {activeContent}
      </div>
    </div>
  );
};
