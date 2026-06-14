"use client";

import { 
  IconWind, 
  IconBrain, 
  IconMoon, 
  IconSparkles, 
  IconTarget, 
  IconMessages 
} from "@tabler/icons-react";

interface ExercisesTabProps {
  onOpenBreathing: () => void;
  onOpenAIExercise: (type: string) => void;
}

export default function ExercisesTab({ onOpenBreathing, onOpenAIExercise }: ExercisesTabProps) {
  const exercises = [
    {
      id: "breathing",
      title: "Breathing techniques",
      desc: "4-7-8, box breathing, and diaphragmatic exercises to calm anxiety instantly.",
      tag: "Anxiety · 5 min",
      icon: IconWind,
      bg: "#e4f2e9",
      color: "#1a3d27",
      action: onOpenBreathing,
    },
    {
      id: "mindfulness",
      title: "Mindfulness meditation",
      desc: "Body scan and present-moment awareness guided by AI to ground and centre you.",
      tag: "Stress · 10 min",
      icon: IconBrain,
      bg: "#eaf3de",
      color: "#173404",
      action: () => onOpenAIExercise("mindfulness"),
    },
    {
      id: "sleep",
      title: "Sleep hygiene",
      desc: "Personalised wind-down routines and sleep hygiene tips for better rest.",
      tag: "Sleep · 15 min",
      icon: IconMoon,
      bg: "#faeeda",
      color: "#412402",
      action: () => onOpenAIExercise("sleep"),
    },
    {
      id: "reframing",
      title: "Positive reframing",
      desc: "Cognitive prompts to challenge unhelpful thoughts and build resilience.",
      tag: "Mood · 8 min",
      icon: IconSparkles,
      bg: "#e6eef8",
      color: "#042c53",
      action: () => onOpenAIExercise("reframing"),
    },
    {
      id: "goals",
      title: "Goal setting",
      desc: "Build healthy habits with guided SMART goals and habit-tracking strategies.",
      tag: "Habits · 10 min",
      icon: IconTarget,
      bg: "#faece7",
      color: "#4a1b0c",
      action: () => onOpenAIExercise("goals"),
    },
    {
      id: "stress",
      title: "Stress management",
      desc: "Techniques for academic and workplace stress including grounding and time-blocking.",
      tag: "Stress · 12 min",
      icon: IconMessages,
      bg: "#eeeaf8",
      color: "#26215c",
      action: () => onOpenAIExercise("stress"),
    },
  ];

  return (
    <div className="p-6 md:p-8 animate-fadein">
      <div className="mb-6">
        <h2 className="font-serif text-2xl font-bold mb-1">Wellbeing exercises</h2>
        <p className="text-sm text-text-muted">Evidence-based techniques to support your mental health</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {exercises.map((ex) => {
          const Icon = ex.icon;
          return (
            <div
              key={ex.id}
              onClick={ex.action}
              className="bg-surface border border-border rounded-radius-lg p-5 cursor-pointer transition-all hover:border-border-strong hover:-translate-y-0.5 hover:shadow-shadow flex flex-col justify-between"
            >
              <div>
                <div 
                  className="w-12 h-12 rounded-radius flex items-center justify-center text-2xl mb-3"
                  style={{ backgroundColor: ex.bg, color: ex.color }}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-[15px] font-medium text-text mb-1.5">{ex.title}</h3>
                <p className="text-xs md:text-sm text-text-muted leading-relaxed mb-4">{ex.desc}</p>
              </div>
              <span 
                className="text-[11px] px-2.5 py-0.5 rounded-radius-pill font-medium self-start"
                style={{ backgroundColor: ex.bg, color: ex.color }}
              >
                {ex.tag}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
