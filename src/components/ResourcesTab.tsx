"use client";

import { 
  IconAlertTriangle, 
  IconPhone, 
  IconBook, 
  IconCircleDashed, 
  IconBrain, 
  IconChartLine, 
  IconActivity, 
  IconSparkles 
} from "@tabler/icons-react";

interface ResourcesTabProps {
  onOpenAIInfo: (topic: string) => void;
  showToast: (msg: string) => void;
}

export default function ResourcesTab({ onOpenAIInfo, showToast }: ResourcesTabProps) {
  const hotlines = [
    { num: "1926", name: "NIMHANS Helpline", sub: "National mental health (India/SL)" },
    { num: "116", name: "Samaritans SL", sub: "24/7 emotional support, Sri Lanka" },
    { num: "988", name: "Suicide & Crisis Lifeline", sub: "Call or text, multiple languages" },
    { num: "1800", name: "Vandrevala Foundation", sub: "Free 24/7 mental health helpline" },
  ];

  const topics = [
    {
      id: "anxiety",
      title: "Understanding anxiety",
      sub: "Signs, symptoms, when to seek help",
      icon: IconCircleDashed,
      bg: "#e4f2e9",
      color: "#1a3d27",
    },
    {
      id: "depression",
      title: "About depression",
      sub: "What it is and how it's treated",
      icon: IconBrain,
      bg: "#faeeda",
      color: "#412402",
    },
    {
      id: "stress vs burnout",
      title: "Stress vs burnout",
      sub: "Know the difference and recover",
      icon: IconChartLine,
      bg: "#eaf3de",
      color: "#173404",
    },
    {
      id: "panic attacks",
      title: "Panic attacks",
      sub: "What happens and coping strategies",
      icon: IconActivity,
      bg: "#eeeaf8",
      color: "#26215c",
    },
  ];

  return (
    <div className="p-6 md:p-8 animate-fadein">
      <div className="mb-6">
        <h2 className="font-serif text-2xl font-bold mb-1">Help & resources</h2>
        <p className="text-sm text-text-muted">You are not alone. Support is available 24/7.</p>
      </div>

      {/* SOS Bar */}
      <div className="bg-[#fef2ee] border-[1.5px] border-coral rounded-radius-lg p-5 flex flex-col sm:flex-row items-center gap-4 mb-6">
        <IconAlertTriangle className="text-coral w-7 h-7 flex-shrink-0" />
        <div className="text-center sm:text-left">
          <h3 className="text-[15px] font-semibold text-[#4a1b0c] mb-0.5">In immediate crisis?</h3>
          <p className="text-xs md:text-sm text-coral">Contact emergency services or a crisis line right now</p>
        </div>
        <button
          onClick={() => showToast("Dialling crisis support…")}
          className="sm:ml-auto bg-coral hover:bg-[#a0472f] text-white border-none py-2 px-4 rounded-radius-sm text-xs md:text-sm font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <IconPhone className="w-4 h-4" /> Call 988
        </button>
      </div>

      {/* Hotlines */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-text mb-3 flex items-center gap-2">
          <IconPhone className="w-4 h-4" /> Crisis hotlines
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {hotlines.map((h, i) => (
            <div key={i} className="bg-surface border border-border rounded-radius-lg p-4 cursor-pointer hover:border-border-strong hover:shadow-shadow">
              <div className="font-serif text-2xl font-bold text-sage mb-1">{h.num}</div>
              <div className="text-[13px] font-medium text-text mb-0.5 leading-tight">{h.name}</div>
              <div className="text-[11px] text-text-muted leading-tight">{h.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* AI psychoeducation info cards */}
      <div>
        <h3 className="text-sm font-semibold text-text mb-3 flex items-center gap-2">
          <IconBook className="w-4 h-4" /> Learn about mental health
          <span className="bg-purple-light border border-[#c4b8f0] text-purple-color text-[10px] font-semibold px-2 py-0.5 rounded-radius-pill flex items-center gap-1">
            <IconSparkles className="w-3 h-3" /> AI-powered
          </span>
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
          {topics.map((t) => {
            const Icon = t.icon;
            return (
              <div
                key={t.id}
                onClick={() => onOpenAIInfo(t.id)}
                className="bg-surface border border-border rounded-radius-lg p-4 cursor-pointer transition-all hover:border-border-strong hover:shadow-shadow flex flex-col justify-between"
              >
                <div>
                  <div 
                    className="w-[38px] h-[38px] rounded-radius-sm flex items-center justify-center text-lg mb-3"
                    style={{ backgroundColor: t.bg, color: t.color }}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-[13px] font-semibold text-text mb-1 leading-tight">{t.title}</h4>
                  <p className="text-[11px] text-text-muted leading-tight">{t.sub}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
