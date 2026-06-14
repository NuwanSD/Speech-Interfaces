"use client";

import { useState } from "react";
import TopBar from "@/components/TopBar";
import HomeTab from "@/components/HomeTab";
import VoiceTab from "@/components/VoiceTab";
import ExercisesTab from "@/components/ExercisesTab";
import JournalTab from "@/components/JournalTab";
import ResourcesTab from "@/components/ResourcesTab";
import BreathingOverlay from "@/components/BreathingOverlay";
import AIOverlay from "@/components/AIOverlay";

interface AIOverlayState {
  isOpen: boolean;
  title: string;
  content: string;
  isLoading: boolean;
}

export default function Page() {
  const [activeTab, setActiveTab] = useState<string>("home");
  const [isBreathingOpen, setIsBreathingOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [aiOverlay, setAiOverlay] = useState<AIOverlayState>({
    isOpen: false,
    title: "",
    content: "",
    isLoading: false,
  });

  // Handle showing custom toast
  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2500);
  };

  // Handle opening AI exercise generator modal
  const handleOpenAIExercise = async (type: string) => {
    const titles: Record<string, string> = {
      mindfulness: "Mindfulness Meditation",
      sleep: "Sleep Hygiene Guide",
      reframing: "Positive Reframing Exercise",
      goals: "Goal Setting Workshop",
      stress: "Stress Management Techniques",
    };

    const title = titles[type] || type;
    setAiOverlay({
      isOpen: true,
      title,
      content: "",
      isLoading: true,
    });

    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });
      const data = await res.json();

      if (res.ok && data.text) {
        setAiOverlay((prev) => ({
          ...prev,
          content: data.text,
          isLoading: false,
        }));
      } else if (data.fallback) {
        setAiOverlay((prev) => ({
          ...prev,
          content: data.fallback,
          isLoading: false,
        }));
      } else {
        throw new Error(data.error || "Failed to load content.");
      }
    } catch (error: any) {
      console.error("AI Generate Error:", error);
      setAiOverlay((prev) => ({
        ...prev,
        content: `Error: ${error.message || "Unable to load content. Please check your connection and configuration."}`,
        isLoading: false,
      }));
    }
  };

  // Handle opening AI psychoeducational info modal
  const handleOpenAIInfo = async (topic: string) => {
    const titles: Record<string, string> = {
      anxiety: "Understanding Anxiety",
      depression: "About Depression",
      "stress vs burnout": "Stress vs Burnout",
      "panic attacks": "Understanding Panic Attacks",
    };

    const title = titles[topic] || topic;
    setAiOverlay({
      isOpen: true,
      title,
      content: "",
      isLoading: true,
    });

    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: topic }),
      });
      const data = await res.json();

      if (res.ok && data.text) {
        setAiOverlay((prev) => ({
          ...prev,
          content: data.text,
          isLoading: false,
        }));
      } else if (data.fallback) {
        setAiOverlay((prev) => ({
          ...prev,
          content: data.fallback,
          isLoading: false,
        }));
      } else {
        throw new Error(data.error || "Failed to load info.");
      }
    } catch (error: any) {
      console.error("AI Generate Info Error:", error);
      setAiOverlay((prev) => ({
        ...prev,
        content: `Error: ${error.message || "Unable to load content. Please check your connection and configuration."}`,
        isLoading: false,
      }));
    }
  };

  const handleCloseAIOverlay = () => {
    setAiOverlay((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <>
      {/* Top Navbar */}
      <TopBar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Screen Panels */}
      <div className="flex-1">
        {activeTab === "home" && (
          <HomeTab 
            setActiveTab={setActiveTab} 
            onOpenBreathing={() => setIsBreathingOpen(true)} 
            showToast={showToast} 
          />
        )}
        
        {activeTab === "voice" && (
          <VoiceTab showToast={showToast} />
        )}
        
        {activeTab === "exercises" && (
          <ExercisesTab 
            onOpenBreathing={() => setIsBreathingOpen(true)} 
            onOpenAIExercise={handleOpenAIExercise} 
          />
        )}
        
        {activeTab === "journal" && (
          <JournalTab showToast={showToast} />
        )}
        
        {activeTab === "resources" && (
          <ResourcesTab 
            onOpenAIInfo={handleOpenAIInfo} 
            showToast={showToast} 
          />
        )}
      </div>

      {/* Breathing Exercise Overlay */}
      <BreathingOverlay 
        isOpen={isBreathingOpen} 
        onClose={() => setIsBreathingOpen(false)} 
      />

      {/* AI Exercises & Info Psychoeducation Overlay */}
      <AIOverlay
        isOpen={aiOverlay.isOpen}
        title={aiOverlay.title}
        content={aiOverlay.content}
        isLoading={aiOverlay.isLoading}
        onClose={handleCloseAIOverlay}
      />

      {/* Toast Alert Box */}
      <div 
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 bg-text text-white py-2.5 px-5 rounded-radius-pill text-sm opacity-0 transition-opacity duration-200 pointer-events-none z-[300] ${
          toastMessage ? "opacity-100" : ""
        }`}
      >
        {toastMessage}
      </div>
    </>
  );
}
