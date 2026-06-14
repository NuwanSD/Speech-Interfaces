"use client";

import { useState, useEffect } from "react";
import { 
  IconSparkles, 
  IconMicrophone, 
  IconWind, 
  IconNotebook, 
  IconBrain, 
  IconMoon, 
  IconLifebuoy 
} from "@tabler/icons-react";

interface HomeTabProps {
  setActiveTab: (tab: string) => void;
  onOpenBreathing: () => void;
  showToast: (msg: string) => void;
}

interface MoodLog {
  id: string;
  moodScore: number;
  moodLabel: string;
  emoji: string;
  date: string;
}

export default function HomeTab({ setActiveTab, onOpenBreathing, showToast }: HomeTabProps) {
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>([]);

  // Fetch mood logs from database on load
  useEffect(() => {
    fetchMoodLogs();
  }, []);

  const fetchMoodLogs = async () => {
    try {
      const res = await fetch("/api/moods");
      if (res.ok) {
        const data = await res.json();
        setMoodLogs(data);
      }
    } catch (error) {
      console.error("Error fetching mood logs:", error);
    }
  };

  const handleMoodSelect = async (score: number, label: string, emoji: string) => {
    setSelectedMood(label);
    showToast(`Mood logged: ${label} ${emoji}`);

    try {
      const res = await fetch("/api/moods", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ moodScore: score, moodLabel: label, emoji }),
      });
      if (res.ok) {
        // Refresh chart logs
        fetchMoodLogs();
      }
    } catch (error) {
      console.error("Error logging mood:", error);
    }
  };

  // Compile weekly chart bars based on database values + fallback defaults
  const days = ["M", "T", "W", "T", "F", "S", "S"];
  const defaultHeights = [35, 60, 45, 75, 70, 82, 92];
  
  // Create rendering list for 7 days
  const chartBars = days.map((day, i) => {
    const isToday = i === 6;
    let heightPercent = defaultHeights[i];
    let label = day;

    // If we have actual database logs, replace from right to left (newest is today, index 6)
    const logIndex = moodLogs.length - 1 - (6 - i);
    if (logIndex >= 0 && moodLogs[logIndex]) {
      const log = moodLogs[logIndex];
      heightPercent = (log.moodScore / 5) * 100;
      label = day; // Keep the weekday indicator
    }

    return {
      day: label,
      height: `${heightPercent}%`,
      isToday,
    };
  });

  const moods = [
    { score: 1, emoji: "😔", label: "Low" },
    { score: 2, emoji: "😕", label: "Meh" },
    { score: 3, emoji: "😐", label: "Okay" },
    { score: 4, emoji: "🙂", label: "Good" },
    { score: 5, emoji: "😊", label: "Great" },
  ];

  return (
    <div className="p-6 md:p-8 animate-fadein">
      {/* Hero Card */}
      <div className="bg-gradient-to-br from-[#e4f2e9] via-[#eaf7f0] to-[#f0f8ea] border border-[#b8dfc7] rounded-radius-lg p-7 flex flex-col md:flex-row items-center gap-6 mb-6">
        <div className="w-[84px] h-[84px] bg-sage rounded-full flex items-center justify-center flex-shrink-0 relative">
          <div className="absolute inset-0 border-2 border-sage rounded-full animate-pulse-slow"></div>
          <IconSparkles className="text-white w-9 h-9" />
        </div>
        <div className="text-center md:text-left">
          <h1 className="font-serif text-2xl font-bold text-[#1a3d27] mb-2 leading-tight">
            Good evening, Alex.<br />How are you feeling today?
          </h1>
          <p className="text-sm text-[#2e6640] leading-relaxed mb-4 max-w-xl">
            I'm Serene — your AI wellbeing companion. I'm here to listen, guide, and support you through whatever you're facing.
          </p>
          <button 
            onClick={() => setActiveTab("voice")}
            className="bg-sage text-white border-none py-2.5 px-5 rounded-radius-pill text-sm font-medium inline-flex items-center gap-2 transition-all hover:bg-[#2d5440] cursor-pointer"
          >
            <IconMicrophone className="w-4 h-4" /> Start talking with me
          </button>
        </div>
      </div>

      {/* Mood Checkin */}
      <div className="bg-surface border border-border rounded-radius-lg p-5 mb-6">
        <h3 className="text-sm font-medium text-text mb-3">Today's mood check-in</h3>
        <div className="flex gap-2">
          {moods.map((m) => (
            <button
              key={m.label}
              onClick={() => handleMoodSelect(m.score, m.label, m.emoji)}
              className={`flex-1 bg-surface-2 border border-border rounded-radius py-2.5 flex flex-col items-center gap-1 transition-all cursor-pointer hover:border-sage hover:bg-sage-light ${
                selectedMood === m.label ? "border-sage bg-sage-light ring-1 ring-sage/30" : ""
              }`}
            >
              <span className="text-2xl">{m.emoji}</span>
              <span className="text-[10px] text-text-muted">{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Quick Access */}
      <p className="text-[11px] font-medium tracking-wider uppercase text-text-muted mb-3">Quick access</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
        <div 
          onClick={() => setActiveTab("voice")}
          className="bg-surface border border-border rounded-radius-lg p-4 cursor-pointer transition-all hover:border-border-strong hover:-translate-y-0.5 hover:shadow-shadow"
        >
          <div className="w-[38px] h-[38px] rounded-radius-sm flex items-center justify-center text-lg mb-2.5 bg-[#e4f2e9] text-[#1a3d27]">
            <IconMicrophone className="w-5 h-5" />
          </div>
          <div className="text-[13px] font-medium text-text mb-1">Talk to Serene</div>
          <div className="text-[12px] text-text-muted leading-tight">AI-powered voice support</div>
        </div>

        <div 
          onClick={onOpenBreathing}
          className="bg-surface border border-border rounded-radius-lg p-4 cursor-pointer transition-all hover:border-border-strong hover:-translate-y-0.5 hover:shadow-shadow"
        >
          <div className="w-[38px] h-[38px] rounded-radius-sm flex items-center justify-center text-lg mb-2.5 bg-[#eaf3de] text-[#173404]">
            <IconWind className="w-5 h-5" />
          </div>
          <div className="text-[13px] font-medium text-text mb-1">Breathe with me</div>
          <div className="text-[12px] text-text-muted leading-tight">4-7-8 relaxation exercise</div>
        </div>

        <div 
          onClick={() => setActiveTab("journal")}
          className="bg-surface border border-border rounded-radius-lg p-4 cursor-pointer transition-all hover:border-border-strong hover:-translate-y-0.5 hover:shadow-shadow"
        >
          <div className="w-[38px] h-[38px] rounded-radius-sm flex items-center justify-center text-lg mb-2.5 bg-[#faeeda] text-[#412402]">
            <IconNotebook className="w-5 h-5" />
          </div>
          <div className="text-[13px] font-medium text-text mb-1">Journal prompt</div>
          <div className="text-[12px] text-text-muted leading-tight">Reflect & write freely</div>
        </div>

        <div 
          onClick={() => setActiveTab("exercises")}
          className="bg-surface border border-border rounded-radius-lg p-4 cursor-pointer transition-all hover:border-border-strong hover:-translate-y-0.5 hover:shadow-shadow"
        >
          <div className="w-[38px] h-[38px] rounded-radius-sm flex items-center justify-center text-lg mb-2.5 bg-[#faece7] text-[#4a1b0c]">
            <IconBrain className="w-5 h-5" />
          </div>
          <div className="text-[13px] font-medium text-text mb-1">Mindfulness</div>
          <div className="text-[12px] text-text-muted leading-tight">Guided meditation & focus</div>
        </div>

        <div 
          onClick={() => setActiveTab("exercises")}
          className="bg-surface border border-border rounded-radius-lg p-4 cursor-pointer transition-all hover:border-border-strong hover:-translate-y-0.5 hover:shadow-shadow"
        >
          <div className="w-[38px] h-[38px] rounded-radius-sm flex items-center justify-center text-lg mb-2.5 bg-[#e6eef8] text-[#042c53]">
            <IconMoon className="w-5 h-5" />
          </div>
          <div className="text-[13px] font-medium text-text mb-1">Sleep hygiene</div>
          <div className="text-[12px] text-text-muted leading-tight">Tips for better rest</div>
        </div>

        <div 
          onClick={() => setActiveTab("resources")}
          className="bg-surface border border-border rounded-radius-lg p-4 cursor-pointer transition-all hover:border-border-strong hover:-translate-y-0.5 hover:shadow-shadow"
        >
          <div className="w-[38px] h-[38px] rounded-radius-sm flex items-center justify-center text-lg mb-2.5 bg-[#eeeaf8] text-[#26215c]">
            <IconLifebuoy className="w-5 h-5" />
          </div>
          <div className="text-[13px] font-medium text-text mb-1">Get help now</div>
          <div className="text-[12px] text-text-muted leading-tight">Crisis lines & professionals</div>
        </div>
      </div>

      {/* Weekly Mood Chart */}
      <p className="text-[11px] font-medium tracking-wider uppercase text-text-muted mb-3">This week's mood</p>
      <div className="bg-surface border border-border rounded-radius-lg p-5">
        <h3 className="text-sm font-medium text-text mb-4">Mood tracker</h3>
        <div className="flex gap-2 items-end h-[70px] mb-2">
          {chartBars.map((bar, i) => (
            <div
              key={i}
              style={{ height: bar.height }}
              className={`flex-1 rounded-[4px_4px_0_0] transition-[height] duration-300 min-h-[4px] ${
                bar.isToday ? "bg-sage" : "bg-sage-mid"
              }`}
            ></div>
          ))}
        </div>
        <div className="flex gap-2">
          {chartBars.map((bar, i) => (
            <div
              key={i}
              className="flex-1 text-center text-[10px] text-text-hint font-medium"
            >
              {bar.day}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
