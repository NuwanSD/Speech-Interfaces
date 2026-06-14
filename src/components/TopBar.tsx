"use client";

import { IconLeaf, IconHome, IconMicrophone, IconHeart, IconNotebook, IconLifebuoy } from "@tabler/icons-react";

interface TopBarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function TopBar({ activeTab, setActiveTab }: TopBarProps) {
  const tabs = [
    { id: "home", label: "Home", icon: IconHome },
    { id: "voice", label: "Voice", icon: IconMicrophone },
    { id: "exercises", label: "Exercises", icon: IconHeart },
    { id: "journal", label: "Journal", icon: IconNotebook },
    { id: "resources", label: "Resources", icon: IconLifebuoy },
  ];

  return (
    <div className="flex items-center justify-between p-4 md:px-6 bg-surface border-bottom border-border sticky top-0 z-50">
      {/* Logo */}
      <div className="flex items-center gap-2 font-serif text-xl font-bold text-text">
        <div className="w-8 h-8 bg-sage rounded-full flex items-center justify-center">
          <IconLeaf className="text-white w-4 h-4" />
        </div>
        <span>Serene</span>
      </div>

      {/* Navigation Pills */}
      <div className="flex gap-1 bg-surface-2 p-1 rounded-radius">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 border-none bg-transparent rounded-radius-sm text-[13px] transition-all cursor-pointer ${
                isActive
                  ? "bg-surface text-text font-medium shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
                  : "text-text-muted hover:bg-surface hover:text-text"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Avatar Button */}
      <button className="w-[34px] h-[34px] bg-[#c0dd97] rounded-full border-none text-[13px] font-medium text-[#27500a] flex items-center justify-center hover:opacity-90">
        A
      </button>
    </div>
  );
}
