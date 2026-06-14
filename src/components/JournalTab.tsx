"use client";

import { useState, useEffect } from "react";
import { IconSparkles, IconDeviceFloppy } from "@tabler/icons-react";

interface PastEntry {
  id: string;
  content: string;
  date: string;
}

interface JournalTabProps {
  showToast: (msg: string) => void;
}

export default function JournalTab({ showToast }: JournalTabProps) {
  const [prompts, setPrompts] = useState<string[]>([
    "What's one thing that went well today, however small?",
    "What emotion has been most present today? Where do you feel it in your body?",
    "Describe a moment today when you felt most like yourself.",
    "What three things are you grateful for right now?",
    "If you could give your past self one piece of advice, what would it be?",
  ]);
  const [activePrompt, setActivePrompt] = useState<string | null>(null);
  const [journalText, setJournalText] = useState("");
  const [pastEntries, setPastEntries] = useState<PastEntry[]>([]);
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState(false);
  const [isSavingEntry, setIsSavingEntry] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  useEffect(() => {
    fetchPastEntries();
  }, []);

  const fetchPastEntries = async () => {
    try {
      const res = await fetch("/api/journal");
      if (res.ok) {
        const data = await res.json();
        setPastEntries(data);
      }
    } catch (error) {
      console.error("Error fetching past entries:", error);
    }
  };

  const generateAIPrompt = async () => {
    setIsGeneratingPrompt(true);
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "journal" }),
      });
      const data = await res.json();

      if (res.ok && data.text) {
        // Parse prompts from 1-3 list
        const lines = data.text
          .split("\n")
          .map((line: string) => line.trim())
          .filter((line: string) => line.length > 0)
          .map((line: string) => line.replace(/^\d+[\.\)]\s*/, "").trim())
          .slice(0, 3);

        if (lines.length > 0) {
          setPrompts((prev) => [...lines, ...prev]);
          showToast("3 new prompts generated!");
        } else {
          throw new Error("Empty lines parsed");
        }
      } else {
        throw new Error(data.error || "Generation failed");
      }
    } catch (error) {
      console.error("Error generating journal prompt:", error);
      showToast("Could not generate prompts. Try again.");
    } finally {
      setIsGeneratingPrompt(false);
    }
  };

  const handleUsePrompt = (prompt: string) => {
    setActivePrompt(prompt);
    setJournalText((prev) => {
      const trimmed = prev.trim();
      return trimmed ? `${trimmed}\n\n[Prompt: ${prompt}]\n` : `[Prompt: ${prompt}]\n\n`;
    });
  };

  const handleSaveEntry = async () => {
    const text = journalText.trim();
    if (!text) {
      showToast("Write something first!");
      return;
    }

    setIsSavingEntry(true);
    setSaveStatus("Saving...");
    try {
      const res = await fetch("/api/journal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text }),
      });

      if (res.ok) {
        setJournalText("");
        setActivePrompt(null);
        showToast("Entry saved 🌿");
        setSaveStatus("Saved");
        fetchPastEntries();
        setTimeout(() => setSaveStatus(""), 3000);
      } else {
        throw new Error("Failed to save");
      }
    } catch (error) {
      console.error("Error saving entry:", error);
      showToast("Could not save entry. Try again.");
      setSaveStatus("Failed to save");
    } finally {
      setIsSavingEntry(false);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch (e) {
      return dateStr;
    }
  };

  return (
    <div className="p-6 md:p-8 animate-fadein">
      <div className="mb-6">
        <h2 className="font-serif text-2xl font-bold mb-1">Reflection journal</h2>
        <p className="text-sm text-text-muted">A private space to explore your thoughts and feelings</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr] gap-6">
        {/* Left Side: Prompts */}
        <div>
          <p className="text-[11px] font-medium tracking-wider uppercase text-text-muted mb-3">Prompts</p>
          <button
            onClick={generateAIPrompt}
            disabled={isGeneratingPrompt}
            className="w-full bg-sage-light border border-[#b8dfc7] text-[#1a3d27] py-2 px-3.5 rounded-radius-pill text-xs md:text-sm font-medium flex items-center justify-center gap-1.5 transition-all hover:bg-[#cce8d7] disabled:opacity-55 cursor-pointer mb-3"
          >
            <IconSparkles className="w-4 h-4" /> Generate AI prompt
          </button>

          {isGeneratingPrompt && (
            <div className="flex gap-1 py-2 items-center mb-2 justify-center">
              <div className="w-1.5 h-1.5 bg-text-hint rounded-full animate-typing-dot"></div>
              <div className="w-1.5 h-1.5 bg-text-hint rounded-full animate-typing-dot [animation-delay:0.18s]"></div>
              <div className="w-1.5 h-1.5 bg-text-hint rounded-full animate-typing-dot [animation-delay:0.36s]"></div>
              <span className="text-xs text-text-muted ml-1">Generating…</span>
            </div>
          )}

          <div className="flex flex-col gap-2 max-h-[400px] overflow-y-auto pr-1">
            {prompts.map((prompt, i) => (
              <div
                key={i}
                onClick={() => handleUsePrompt(prompt)}
                className={`bg-surface-2 border border-border border-l-[3px] border-l-sage rounded-r-radius p-3 text-xs md:text-sm text-text leading-relaxed cursor-pointer transition-all hover:bg-sage-light hover:border-l-[#1a3d27] ${
                  activePrompt === prompt ? "bg-sage-light border-l-[#1a3d27] font-medium" : ""
                }`}
              >
                {prompt}
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Text Editor and History */}
        <div className="flex flex-col gap-3">
          <p className="text-[11px] font-medium tracking-wider uppercase text-text-muted">Your entry</p>
          <textarea
            value={journalText}
            onChange={(e) => setJournalText(e.target.value)}
            placeholder="Start writing… your thoughts are safe here."
            className="w-full h-48 border border-border rounded-radius-lg p-4 text-xs md:text-sm bg-surface text-text resize-none leading-relaxed focus:border-sage focus:ring-1 focus:ring-sage/30 outline-none transition-all"
          ></textarea>

          <div className="flex gap-2.5 items-center">
            <button
              onClick={handleSaveEntry}
              disabled={isSavingEntry}
              className="bg-sage hover:bg-[#2d5440] text-white border-none py-2.5 px-4.5 rounded-radius-sm text-sm font-medium flex items-center gap-2 transition-all cursor-pointer disabled:opacity-60"
            >
              <IconDeviceFloppy className="w-4 h-4" /> Save entry
            </button>
            <span className="text-xs text-text-muted font-medium">
              {saveStatus}
            </span>
          </div>

          <p className="text-[11px] font-medium tracking-wider uppercase text-text-muted mt-4">Past entries</p>
          <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
            {pastEntries.length === 0 ? (
              <div className="text-xs md:text-sm text-text-muted italic py-2">
                No past entries saved. Write your first entry to begin reflecting!
              </div>
            ) : (
              pastEntries.map((entry) => (
                <div key={entry.id} className="bg-surface-2 rounded-radius p-3 border border-border">
                  <div className="text-[10px] text-text-muted font-medium mb-1">
                    {formatDate(entry.date)}
                  </div>
                  <div className="text-xs md:text-sm text-text leading-relaxed whitespace-pre-wrap">
                    {entry.content}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
