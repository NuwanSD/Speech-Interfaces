"use client";

import { IconX } from "@tabler/icons-react";

interface AIOverlayProps {
  isOpen: boolean;
  title: string;
  content: string;
  isLoading: boolean;
  onClose: () => void;
}

export default function AIOverlay({ isOpen, title, content, isLoading, onClose }: AIOverlayProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/40 z-[200] flex items-center justify-center p-4">
      <div className="bg-cream rounded-radius-lg p-6 md:p-8 text-center max-w-[480px] w-full shadow-shadow-lg border border-border flex flex-col max-h-[85vh]">
        {/* Title */}
        <h2 className="font-serif text-2xl font-bold mb-1 text-text text-left">
          {isLoading ? "Loading..." : title}
        </h2>
        
        {/* Body Content */}
        <div className="text-sm text-text-muted text-left line-height-1.7 mt-4 overflow-y-auto pr-2 flex-1 min-h-[150px]">
          {isLoading ? (
            <div className="flex items-center gap-1.5 py-4">
              <div className="w-2.5 h-2.5 bg-text-hint rounded-full animate-typing-dot"></div>
              <div className="w-2.5 h-2.5 bg-text-hint rounded-full animate-typing-dot [animation-delay:0.18s]"></div>
              <div className="w-2.5 h-2.5 bg-text-hint rounded-full animate-typing-dot [animation-delay:0.36s]"></div>
              <span className="text-[13px] text-text-muted ml-1">Generating personalized content…</span>
            </div>
          ) : (
            // Replace newlines with paragraph tags or list blocks, or parse simply
            content.split("\n").map((paragraph, index) => {
              const trimmed = paragraph.trim();
              if (!trimmed) return <div key={index} className="h-2"></div>;
              
              // Simple check for numbered list items to style them nicely
              if (/^\d+\./.test(trimmed)) {
                return (
                  <p key={index} className="mb-2 pl-4 -indent-4 font-sans text-text">
                    {trimmed}
                  </p>
                );
              }

              return (
                <p key={index} className="mb-3 font-sans text-text">
                  {trimmed}
                </p>
              );
            })
          )}
        </div>

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="border border-border-strong bg-transparent px-4 py-2 rounded-radius-pill text-sm text-text-muted transition-all flex items-center gap-1.5 mx-auto hover:bg-surface-2 hover:border-text-muted hover:text-text cursor-pointer mt-5"
        >
          <IconX className="w-4 h-4" /> Close
        </button>
      </div>
    </div>
  );
}
