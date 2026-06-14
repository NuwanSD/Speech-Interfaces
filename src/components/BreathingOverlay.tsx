"use client";

import { useState, useEffect, useRef } from "react";
import { IconX } from "@tabler/icons-react";

interface BreathingOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

type Phase = "idle" | "Inhale" | "Hold" | "Exhale" | "Rest" | "Complete";

export default function BreathingOverlay({ isOpen, onClose }: BreathingOverlayProps) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [count, setCount] = useState<number | string>("");
  const [cycle, setCycle] = useState<number>(0);
  const [fillWidth, setFillWidth] = useState<string>("0%");
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const phaseTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isRunningRef = useRef<boolean>(false);

  // Clean up timers on unmount or close
  const cleanup = () => {
    isRunningRef.current = false;
    if (timerRef.current) clearInterval(timerRef.current);
    if (phaseTimerRef.current) clearTimeout(phaseTimerRef.current);
    setPhase("idle");
    setCount("");
    setCycle(0);
    setFillWidth("0%");
  };

  useEffect(() => {
    if (!isOpen) {
      cleanup();
    }
  }, [isOpen]);

  const runCountdown = (seconds: number): Promise<void> => {
    return new Promise((resolve) => {
      setCount(seconds);
      if (timerRef.current) clearInterval(timerRef.current);
      
      let currentSec = seconds;
      timerRef.current = setInterval(() => {
        currentSec--;
        if (currentSec > 0) {
          setCount(currentSec);
        } else {
          setCount("");
          if (timerRef.current) clearInterval(timerRef.current);
          resolve();
        }
      }, 1000);
    });
  };

  const startBreathCycle = async () => {
    if (isRunningRef.current) return;
    isRunningRef.current = true;

    let currentCycle = cycle;
    if (currentCycle >= 4) {
      currentCycle = 0;
      setCycle(0);
    }

    while (currentCycle < 4 && isRunningRef.current) {
      // Phase 1: Inhale (4s)
      setPhase("Inhale");
      setFillWidth("33.3%");
      await runCountdown(4);

      if (!isRunningRef.current) break;

      // Phase 2: Hold (7s)
      setPhase("Hold");
      setFillWidth("66.6%");
      await runCountdown(7);

      if (!isRunningRef.current) break;

      // Phase 3: Exhale (8s)
      setPhase("Exhale");
      setFillWidth("100%");
      await runCountdown(8);

      if (!isRunningRef.current) break;

      // Increment cycle
      currentCycle++;
      setCycle(currentCycle);

      if (currentCycle < 4) {
        setPhase("Rest");
        setFillWidth("0%");
        setCount("Tap for next cycle");
        isRunningRef.current = false;
        break; // Wait for user tap for next cycle
      } else {
        setPhase("Complete");
        setFillWidth("100%");
        setCount("Complete 🌿");
        isRunningRef.current = false;
      }
    }
  };

  if (!isOpen) return null;

  // Visual classes for the breathing orb based on current phase
  let orbClass = "w-36 h-36 rounded-full bg-sage-light border-[3px] border-sage flex items-center justify-center mx-auto mb-4 text-sm font-medium text-sage cursor-pointer transition-transform duration-[4000ms] cubic-bezier(0.4, 0, 0.2, 1)";
  
  if (phase === "Inhale") {
    orbClass += " scale-140 duration-[4000ms]";
  } else if (phase === "Hold") {
    orbClass += " scale-140 duration-0";
  } else if (phase === "Exhale") {
    orbClass += " scale-100 duration-[8000ms]";
  } else {
    orbClass += " scale-100 duration-300";
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-[200] flex items-center justify-center p-4">
      <div className="bg-cream rounded-radius-lg p-9 text-center max-w-[380px] w-full shadow-shadow-lg border border-border">
        <h2 className="font-serif text-2xl font-bold mb-2">4-7-8 Breathing</h2>
        <p className="text-sm text-text-muted mb-6">A calming technique to reduce anxiety and promote relaxation</p>
        
        {/* Breathing Orb */}
        <div 
          onClick={phase === "idle" || phase === "Rest" || phase === "Complete" ? startBreathCycle : undefined}
          className={orbClass}
        >
          {phase === "idle" && "Tap to begin"}
          {phase === "Rest" && "Tap to continue"}
          {phase === "Complete" && "Restart"}
          {(phase === "Inhale" || phase === "Hold" || phase === "Exhale") && ""}
        </div>

        {/* Phase and Countdown */}
        <div className="text-[15px] font-medium text-sage mb-1 min-h-[22px]">
          {phase !== "idle" && phase !== "Complete" && phase}
        </div>
        <div className="text-3xl font-serif text-sage min-h-[44px]">
          {count}
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-border rounded-pill my-4 overflow-hidden">
          <div 
            className="h-full bg-sage rounded-pill transition-all duration-500 ease-linear"
            style={{ width: fillWidth }}
          ></div>
        </div>

        <p className="text-xs text-text-hint mb-4">
          Cycle {cycle} of 4
        </p>

        <button 
          onClick={onClose}
          className="border border-border-strong bg-transparent px-4 py-2 rounded-radius-pill text-sm text-text-muted transition-all flex items-center gap-1.5 mx-auto hover:bg-surface-2 hover:border-text-muted hover:text-text cursor-pointer mt-3"
        >
          <IconX className="w-4 h-4" /> Close
        </button>
      </div>
    </div>
  );
}
