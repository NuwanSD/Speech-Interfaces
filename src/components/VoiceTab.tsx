"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import {
  IconSparkles,
  IconInfoCircle,
  IconMicrophone,
  IconArrowUp,
  IconAlertTriangle,
  IconLeaf,
  IconVolume,
  IconVolumeOff,
  IconMicrophoneOff,
} from "@tabler/icons-react";

interface Message {
  role: "ai" | "user";
  content: string;
}

interface VoiceTabProps {
  showToast: (msg: string) => void;
}

const CRISIS_WORDS = [
  "suicide",
  "kill myself",
  "end my life",
  "want to die",
  "self harm",
  "self-harm",
  "hurt myself",
  "hopeless",
  "can't go on",
];

export default function VoiceTab({ showToast }: VoiceTabProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      content:
        "Hello, I'm Serene 🌿 I'm here to support your mental wellbeing. How are you feeling today? You can speak freely — this is a safe space.",
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showCrisisBanner, setShowCrisisBanner] = useState(false);
  const [orbStatus, setOrbStatus] = useState("Tap to speak");
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState<
    "connected" | "disconnected" | "checking"
  >("checking");

  const chatLogRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Check Ollama connection status on mount
  useEffect(() => {
    checkOllamaConnection();
  }, []);

  const checkOllamaConnection = async () => {
    try {
      const response = await fetch("/api/ai/health");
      if (response.ok) {
        setConnectionStatus("connected");
      } else {
        setConnectionStatus("disconnected");
        showToast("Ollama is not running. Please start it with 'ollama serve'");
      }
    } catch (error) {
      setConnectionStatus("disconnected");
      showToast(
        "Cannot connect to AI service. Please ensure Ollama is running.",
      );
    }
  };

  // Initialize Speech Recognition on client load
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.lang = "en-US";
        rec.interimResults = false;
        rec.maxAlternatives = 1;

        rec.onresult = (event: any) => {
          const text = event.results[0][0].transcript;
          stopListening();
          processUserMessage(text);
        };

        rec.onerror = (err: any) => {
          console.error("Speech Recognition Error:", err);
          let errorMessage = "Could not recognize speech. ";
          if (err.error === "not-allowed") {
            errorMessage += "Please allow microphone access.";
          } else if (err.error === "no-speech") {
            errorMessage += "No speech detected. Please try again.";
          } else {
            errorMessage += "Please try typing instead.";
          }
          showToast(errorMessage);
          stopListening();
        };

        rec.onend = () => {
          if (isListening) {
            stopListening();
          }
        };

        recognitionRef.current = rec;
      } else {
        showToast(
          "Speech recognition is not supported in your browser. Please use typing instead.",
        );
      }
    }
  }, []);

  // Scroll chat log to bottom when messages or thinking state changes
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isThinking]);

  // Voice output (TTS)
  const speakText = useCallback(
    (text: string) => {
      if (!audioEnabled) return;

      if (typeof window !== "undefined" && window.speechSynthesis) {
        // Cancel ongoing speech
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.95;
        utterance.pitch = 1.05;
        utterance.volume = 1;

        utterance.onstart = () => {
          setIsSpeaking(true);
          setOrbStatus("Speaking…");
        };

        utterance.onend = () => {
          setIsSpeaking(false);
          setOrbStatus("Tap to speak");
        };

        utterance.onerror = () => {
          setIsSpeaking(false);
          setOrbStatus("Tap to speak");
          console.error("Speech synthesis error");
        };

        // Wait for voices to be loaded
        const loadVoices = () => {
          const voices = window.speechSynthesis.getVoices();
          const femaleVoice = voices.find(
            (v) =>
              v.name.includes("Samantha") ||
              v.name.includes("Karen") ||
              v.name.includes("Female") ||
              v.name.includes("Google UK English Female") ||
              (v.lang === "en-US" && v.name.includes("Female")),
          );

          if (femaleVoice) {
            utterance.voice = femaleVoice;
          }
        };

        if (window.speechSynthesis.getVoices().length) {
          loadVoices();
        } else {
          window.speechSynthesis.onvoiceschanged = loadVoices;
        }

        window.speechSynthesis.speak(utterance);
      }
    },
    [audioEnabled],
  );

  const startListening = useCallback(() => {
    if (isSpeaking) {
      if (typeof window !== "undefined" && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
    }

    if (recognitionRef.current) {
      setIsListening(true);
      setOrbStatus("Listening…");
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error("Failed to start speech recognition:", e);
        showToast("Failed to start microphone. Please check permissions.");
        stopListening();
      }
    } else {
      showToast(
        "Speech recognition is not supported in your browser. Please type your message.",
      );
      setOrbStatus("Tap to speak");
    }
  }, [isSpeaking, showToast]);

  const stopListening = useCallback(() => {
    setIsListening(false);
    setOrbStatus("Tap to speak");
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignore errors when stopping
      }
    }
  }, []);

  const toggleListening = useCallback(() => {
    if (connectionStatus !== "connected") {
      showToast("AI service is not connected. Please check Ollama.");
      return;
    }

    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening, connectionStatus, showToast]);

  const toggleAudio = useCallback(() => {
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
    setAudioEnabled(!audioEnabled);
    showToast(audioEnabled ? "Voice output disabled" : "Voice output enabled");
  }, [audioEnabled, isSpeaking, showToast]);

  const processUserMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    // Append user message
    const userMessage: Message = { role: "user", content: trimmed };
    setMessages((prev) => [...prev, userMessage]);

    // Clear input if it was from text input
    setInputText("");

    // Crisis detection
    const lower = trimmed.toLowerCase();
    const isCrisisDetected = CRISIS_WORDS.some((word) => lower.includes(word));
    if (isCrisisDetected) {
      setShowCrisisBanner(true);
    }

    // Call AI API route handler
    setIsThinking(true);
    setOrbStatus("Thinking…");

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...messages, userMessage] }),
      });

      const data = await res.json();
      setIsThinking(false);

      if (res.ok && data.reply) {
        const aiMessage: Message = { role: "ai", content: data.reply };
        setMessages((prev) => [...prev, aiMessage]);
        speakText(data.reply);
      } else if (data.fallback) {
        const fallbackMessage: Message = { role: "ai", content: data.fallback };
        setMessages((prev) => [...prev, fallbackMessage]);
        speakText(data.fallback);
      } else {
        throw new Error(data.error || "Failed to get response");
      }
    } catch (err) {
      console.error("Chat API Error:", err);
      setIsThinking(false);
      setOrbStatus("Tap to speak");

      let errorMessage = "I'm having difficulty connecting right now. ";
      if (connectionStatus === "disconnected") {
        errorMessage =
          "AI service is not available. Please ensure Ollama is running with 'ollama serve'. ";
      }
      errorMessage +=
        "If you're in distress, please call 988 or 116. Try again in a moment.";

      const errorMsgObj: Message = { role: "ai", content: errorMessage };
      setMessages((prev) => [...prev, errorMsgObj]);
      speakText(errorMessage);
    } finally {
      setOrbStatus("Tap to speak");
    }
  };

  const handleSendText = () => {
    if (!inputText.trim()) return;
    processUserMessage(inputText);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendText();
    }
  };

  const clearConversation = () => {
    setMessages([
      {
        role: "ai",
        content: "Conversation cleared. How can I support you today? 🌿",
      },
    ]);
    setShowCrisisBanner(false);
    showToast("Conversation has been reset");
  };

  return (
    <div className="p-4 md:p-8 animate-fadein flex flex-col items-center min-h-screen">
      {/* Header */}
      <div className="w-full mb-6 text-left">
        <h2 className="font-serif text-2xl font-bold mb-1">Voice companion</h2>
        <p className="text-sm text-text-muted">
          Speak naturally — Serene will listen, understand, and respond with
          care.
        </p>
        <div className="flex flex-wrap gap-2 mt-2">
          <span className="bg-purple-light border border-[#c4b8f0] text-purple-color text-[11px] font-medium px-2.5 py-0.5 rounded-radius-pill inline-flex items-center gap-1">
            <IconSparkles className="w-3.5 h-3.5" /> Powered by Llama 3.2
            (Ollama)
          </span>
          <span
            className={`text-[11px] font-medium px-2.5 py-0.5 rounded-radius-pill inline-flex items-center gap-1 ${
              connectionStatus === "connected"
                ? "bg-green-100 text-green-700 border border-green-300"
                : connectionStatus === "disconnected"
                  ? "bg-red-100 text-red-700 border border-red-300"
                  : "bg-yellow-100 text-yellow-700 border border-yellow-300"
            }`}
          >
            <div
              className={`w-1.5 h-1.5 rounded-full ${
                connectionStatus === "connected"
                  ? "bg-green-500"
                  : connectionStatus === "disconnected"
                    ? "bg-red-500"
                    : "bg-yellow-500"
              }`}
            />
            {connectionStatus === "connected"
              ? "Connected"
              : connectionStatus === "disconnected"
                ? "Disconnected"
                : "Checking..."}
          </span>
        </div>
      </div>

      {/* Info Warning */}
      <div className="bg-sage-light border border-[#b8dfc7] rounded-radius p-3 text-xs md:text-sm text-[#2e6640] flex items-start gap-2 mb-6 w-full max-w-[640px]">
        <IconInfoCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
        <div>
          Serene detects emotional cues and responds with empathy. All
          conversations are processed locally for privacy.
        </div>
      </div>

      {/* Orb Area */}
      <div className="flex flex-col items-center mb-7">
        <div
          onClick={toggleListening}
          className={`w-28 h-28 rounded-full flex items-center justify-center cursor-pointer relative select-none transition-all duration-300 hover:scale-105 active:scale-95 ${
            isListening
              ? "bg-coral shadow-lg shadow-coral/30"
              : isSpeaking
                ? "bg-sage shadow-lg shadow-sage/30 scale-102"
                : connectionStatus === "connected"
                  ? "bg-sage hover:bg-[#2d5440] shadow-shadow"
                  : "bg-gray-400 cursor-not-allowed shadow-shadow"
          }`}
        >
          {isListening && (
            <>
              <div className="absolute inset-0 border-2 border-coral rounded-full animate-ripple-1"></div>
              <div className="absolute inset-0 border-2 border-coral rounded-full animate-ripple-2"></div>
            </>
          )}

          {isListening ? (
            <div className="flex items-center gap-0.5 h-8">
              <div className="w-[3px] h-2 bg-white rounded-pill animate-wave-bar"></div>
              <div className="w-[3px] h-5 bg-white rounded-pill animate-wave-bar [animation-delay:0.1s]"></div>
              <div className="w-[3px] h-7 bg-white rounded-pill animate-wave-bar [animation-delay:0.2s]"></div>
              <div className="w-[3px] h-4 bg-white rounded-pill animate-wave-bar [animation-delay:0.3s]"></div>
              <div className="w-[3px] h-5.5 bg-white rounded-pill animate-wave-bar [animation-delay:0.4s]"></div>
              <div className="w-[3px] h-2.5 bg-white rounded-pill animate-wave-bar [animation-delay:0.5s]"></div>
            </div>
          ) : isSpeaking ? (
            <IconVolume className="text-white w-11 h-11 animate-pulse" />
          ) : (
            <IconMicrophone className="text-white w-11 h-11" />
          )}
        </div>
        <div className="text-sm text-text-muted mt-3.5 font-medium min-h-[20px] transition-all">
          {orbStatus}
        </div>

        {/* Audio toggle button */}
        <button
          onClick={toggleAudio}
          className="mt-2 text-xs text-text-muted hover:text-sage transition-colors flex items-center gap-1"
        >
          {audioEnabled ? (
            <IconVolume className="w-3 h-3" />
          ) : (
            <IconVolumeOff className="w-3 h-3" />
          )}
          {audioEnabled ? "Voice on" : "Voice off"}
        </button>
      </div>

      {/* Chat Log */}
      <div
        ref={chatLogRef}
        className="w-full max-w-[640px] flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-1 mb-3.5 rounded-lg"
      >
        {messages.map((msg, index) => {
          const isAI = msg.role === "ai";
          return (
            <div
              key={index}
              className={`flex gap-2.5 items-start animate-fadein ${!isAI ? "flex-row-reverse" : ""}`}
            >
              <div
                className={`w-[30px] h-[30px] rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0 ${
                  isAI
                    ? "bg-sage-light text-[#1a3d27]"
                    : "bg-blue-color-light text-[#1a2d4a]"
                }`}
              >
                {isAI ? <IconLeaf className="w-3.5 h-3.5" /> : "👤"}
              </div>
              <div
                className={`p-3 md:px-4 rounded-2xl text-sm leading-relaxed max-w-[82%] whitespace-pre-wrap ${
                  isAI
                    ? "bg-surface-2 border border-border rounded-bl-sm text-text"
                    : "bg-sage text-white rounded-br-sm"
                }`}
              >
                {msg.content}
              </div>
            </div>
          );
        })}

        {isThinking && (
          <div className="flex gap-2.5 items-start">
            <div className="w-[30px] h-[30px] rounded-full bg-sage-light text-[#1a3d27] flex items-center justify-center text-xs font-semibold flex-shrink-0">
              <IconLeaf className="w-3.5 h-3.5" />
            </div>
            <div className="flex gap-1.5 p-3.5 bg-surface-2 border border-border rounded-2xl rounded-bl-sm w-14 items-center justify-center">
              <div className="w-1.5 h-1.5 bg-text-hint rounded-full animate-typing-dot"></div>
              <div className="w-1.5 h-1.5 bg-text-hint rounded-full animate-typing-dot [animation-delay:0.18s]"></div>
              <div className="w-1.5 h-1.5 bg-text-hint rounded-full animate-typing-dot [animation-delay:0.36s]"></div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Row */}
      <div className="w-full max-w-[640px] flex gap-2 items-center">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Or type your message here…"
          disabled={connectionStatus !== "connected"}
          className="flex-1 border border-border rounded-radius-pill py-2.5 px-4.5 text-sm bg-surface text-text placeholder:text-text-muted focus:border-sage focus:ring-1 focus:ring-sage/30 transition-all outline-none disabled:opacity-50 disabled:cursor-not-allowed"
        />
        <button
          onClick={handleSendText}
          disabled={!inputText.trim() || connectionStatus !== "connected"}
          className="w-10.5 h-10.5 bg-sage hover:bg-[#2d5440] disabled:bg-gray-300 disabled:cursor-not-allowed text-white border-none rounded-full flex items-center justify-center flex-shrink-0 transition-all cursor-pointer"
        >
          <IconArrowUp className="w-5 h-5" />
        </button>
        <button
          onClick={clearConversation}
          className="px-3 py-2 text-xs text-text-muted hover:text-sage transition-colors rounded-full"
        >
          Clear
        </button>
      </div>

      {/* Crisis Banner */}
      {showCrisisBanner && (
        <div className="w-full max-w-[640px] bg-[#fef2ee] border border-[#f0a898] rounded-radius p-3 text-xs md:text-sm text-[#8b2a1a] mt-4 flex items-start gap-2.5">
          <IconAlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>
            It sounds like you may need immediate support. Please call a crisis
            line: <strong>988</strong> (US) or <strong>116</strong> (SL). You
            are not alone.
            <button
              onClick={() => setShowCrisisBanner(false)}
              className="ml-2 underline hover:no-underline"
            >
              Dismiss
            </button>
          </span>
        </div>
      )}
    </div>
  );
}
