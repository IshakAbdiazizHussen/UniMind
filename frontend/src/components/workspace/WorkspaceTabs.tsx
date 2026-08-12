"use client";

import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

type Tab = {
  id: string;
  label: string;
  icon: LucideIcon;
};

type WorkspaceTabsProps = {
  tabs: Tab[];
  activeTab: string;
  onChange: (id: any) => void;
};

export function WorkspaceTabs({ tabs, activeTab, onChange }: WorkspaceTabsProps) {
  return (
    <div className="w-full overflow-x-auto no-scrollbar pb-1">
      <div className="flex items-center gap-2 p-1.5 bg-muted/30 rounded-2xl border border-border/50 min-w-max">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={`relative flex items-center gap-2.5 px-4 sm:px-6 py-2.5 text-xs sm:text-sm font-bold transition-all duration-300 rounded-xl ${
                isActive 
                  ? "text-primary" 
                  : "text-muted-foreground hover:text-foreground hover:bg-white/50"
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="active-tab"
                  className="absolute inset-0 bg-white border border-border shadow-sm rounded-xl"
                  transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                />
              )}
              <Icon className={`relative z-10 h-3.5 sm:h-4 w-3.5 sm:w-4 ${isActive ? "text-primary" : "text-muted-foreground"}`} />
              <span className="relative z-10 whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
