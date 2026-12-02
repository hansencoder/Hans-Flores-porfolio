"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { flushSync } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, Sun, Moon, Volume2, VolumeX, MousePointer2 } from "lucide-react";
import {
  ThinkingTrace,
  VIDEO_THINKING_STEPS,
} from "@/components/ThinkingStep";
import { StreamedIntro } from "@/components/StreamedIntro";
import { WorkHistory } from "@/components/WorkHistory";
import { LiveVisitorsMap } from "@/components/LiveVisitorsMap";
import {
  LiveVisitorCursors,
  LIVE_VISITOR_PROFILES,
} from "@/components/LiveVisitorCursors";
import { StatusFooter } from "@/components/StatusFooter";
import { PORTFOLIO_CONFIG } from "@/data/portfolio-config";
import { sound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export function ChatWindow() {
  // Theme, Mute & Live AI Cursors states
  const [isDark, setIsDark] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [showCursors, setShowCursors] = useState<boolean>(true);
  const [visitorActivities, setVisitorActivities] = useState<Record<string, string>>({});

  const toggleCursors = useCallback(() => {
    sound.playPop();
    setShowCursors((p) => !p);
  }, []);

  const handleActivityUpdate = useCallback((updates: Record<string, string>) => {
    setVisitorActivities((prev) => ({ ...prev, ...updates }));
  }, []);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  const toggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    sound.playPop();
    const nextIsDark = !isDark;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const doc = document as Document & {
      startViewTransition?: (callback: () => void) => {
        ready: Promise<void>;
        finished: Promise<void>;
      };
    };

    if (!doc.startViewTransition || prefersReducedMotion) {
      setIsDark(nextIsDark);
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = doc.startViewTransition(() => {
      document.documentElement.classList.toggle("dark", nextIsDark);
      flushSync(() => {
        setIsDark(nextIsDark);
      });
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 600,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          }
        );
      })
      .catch(() => {
        // Ignore aborted transition if toggled rapidly
      });
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    sound.isMuted = next;
    if (!next) sound.playPop();
  };

  // ---------------------------------------------------------------------------
  // TIMELINE-COORDINATED ANIMATION STAGES
  // ---------------------------------------------------------------------------
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isThinkingComplete, setIsThinkingComplete] = useState<boolean>(false);
  const [isTraceOpen, setIsTraceOpen] = useState<boolean>(true);

  // Synchronized element visibilities
  const [showPhoto, setShowPhoto] = useState<boolean>(false);
  const [isIntroStarted, setIsIntroStarted] = useState<boolean>(false);
  const [showVisitorBadge, setShowVisitorBadge] = useState<boolean>(false);
  const [showWorldMap, setShowWorldMap] = useState<boolean>(false);
  const [showInputArea, setShowInputArea] = useState<boolean>(false);

  // View state: 'home' vs 'experience'
  const [activeView, setActiveView] = useState<"home" | "experience">("home");
  const [inputValue, setInputValue] = useState<string>("show me your work");
  const [userSubmittedPrompt, setUserSubmittedPrompt] = useState<string>("show me your work");
  const [isInputHovered, setIsInputHovered] = useState<boolean>(false);
  const [promptOriginRect, setPromptOriginRect] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
  } | null>(null);
  const promptFormRef = useRef<HTMLFormElement | null>(null);

  // Keyboard shortcut: Esc to go back
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && activeView === "experience") {
        sound.playPop();
        setPromptOriginRect(null);
        setActiveView("home");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeView]);

  // Synchronized opening sequence engine
  useEffect(() => {
    if (isThinkingComplete) return;

    const stepTimings = [500, 400, 900, 700, 500, 200];
    const currentDelay = stepTimings[currentStepIndex] || 500;

    const timer = setTimeout(() => {
      sound.playPop();

      if (currentStepIndex === 0) {
        setShowPhoto(true);
      } else if (currentStepIndex === 1) {
        setIsIntroStarted(true);
      } else if (currentStepIndex === 2) {
        setShowVisitorBadge(true);
      } else if (currentStepIndex === 3) {
        setShowWorldMap(true);
      } else if (currentStepIndex === 4) {
        setShowInputArea(true);
      }

      if (currentStepIndex < VIDEO_THINKING_STEPS.length - 1) {
        setCurrentStepIndex((prev) => prev + 1);
      } else {
        sound.playChime();
        setIsThinkingComplete(true);
        setIsTraceOpen(false);
      }
    }, currentDelay);

    return () => clearTimeout(timer);
  }, [currentStepIndex, isThinkingComplete]);

  // Replay handler
  const handleReplay = () => {
    sound.playPop();
    setCurrentStepIndex(0);
    setIsThinkingComplete(false);
    setIsTraceOpen(true);
    setShowPhoto(false);
    setIsIntroStarted(false);
    setShowVisitorBadge(false);
    setShowWorldMap(false);
    setShowInputArea(false);
    setActiveView("home");
    setInputValue("show me your work");
  };

  const handlePromptSubmit = (
    promptText = inputValue,
    sourceEl?: HTMLElement | null
  ) => {
    const query = promptText.trim() || "show me your work";
    const originEl = sourceEl || promptFormRef.current;
    if (originEl) {
      const r = originEl.getBoundingClientRect();
      setPromptOriginRect({
        left: r.left,
        top: r.top,
        width: r.width,
        height: r.height,
      });
    } else {
      setPromptOriginRect(null);
    }

    sound.playChime();
    setUserSubmittedPrompt(query);
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setActiveView("experience");
  };

  return (
    <div className="relative min-h-screen flex flex-col justify-between pt-8 sm:pt-12 pb-10 mx-auto w-full overflow-x-hidden">
      {/* AI Live Visitor Cursors Overlay */}
      <LiveVisitorCursors
        enabled={showCursors && showVisitorBadge}
        activeView={activeView}
        onActivityUpdate={handleActivityUpdate}
      />

      {/* Floating Utilities in Top Corner */}
      <div className="fixed top-4 right-4 sm:top-6 sm:right-6 z-50 flex items-center gap-1 bg-[var(--surface)]/80 backdrop-blur-xs border border-[var(--surface-border)] rounded-full px-2 py-1 shadow-2xs">
        <button
          type="button"
          onClick={toggleCursors}
          className={cn(
            "p-1 rounded-full transition-colors focus:outline-none cursor-pointer",
            showCursors
              ? "text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300"
              : "text-[var(--ink-subtle)] hover:text-[var(--ink)]"
          )}
          title={showCursors ? "Hide live visitor cursors" : "Show live visitor cursors"}
          aria-label="Toggle live visitor cursors"
          aria-pressed={showCursors}
        >
          <MousePointer2 className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={toggleMute}
          className="p-1 rounded-full text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors focus:outline-none cursor-pointer"
          title={isMuted ? "Unmute audio" : "Mute audio"}
          aria-label="Toggle audio"
        >
          {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>

        <button
          type="button"
          onClick={toggleTheme}
          className="p-1 rounded-full text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors focus:outline-none cursor-pointer"
          title={isDark ? "Light mode" : "Dark mode"}
          aria-label="Toggle theme"
        >
          {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* DYNAMIC VIEW ROUTER (Overlapping transition so submitted text glides smoothly without disappearing) */}
      <div className="relative w-full flex-1 flex flex-col">
        <AnimatePresence mode="popLayout" initial={false}>
          {activeView === "home" ? (
            /* VIEW 1: HOME CHAT WINDOW (Compact max-w-2xl, Thought for 3s anchored at top) */
            <motion.main
              key="home-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{
                opacity: 0,
                y: -22,
                transition: { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
              }}
              transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-2xl mx-auto px-4 sm:px-6 flex-1 flex flex-col justify-start space-y-5 pointer-events-auto"
            >
            {/* 1. INITIAL THINKING SEQUENCE */}
            <ThinkingTrace
              currentStepIndex={currentStepIndex}
              isCompleted={isThinkingComplete}
              isOpen={isTraceOpen}
              onToggleOpen={() => {
                sound.playPop();
                setIsTraceOpen((p) => !p);
              }}
              onReplay={handleReplay}
              elapsedSeconds={3.0}
            />

            {/* 2. STREAMED INTRO & PHOTO WITH 11 HERE BADGE */}
            <StreamedIntro
              isStarted={isIntroStarted}
              showPhoto={showPhoto}
              showVisitorCount={showVisitorBadge}
              visitorCount={LIVE_VISITOR_PROFILES.length}
              showCursors={showCursors}
              onToggleCursors={toggleCursors}
              visitorActivities={visitorActivities}
              data={{
                avatarUrl: PORTFOLIO_CONFIG.intro.avatarUrl,
                avatarInitials: PORTFOLIO_CONFIG.intro.avatarInitials,
                avatarAlt: PORTFOLIO_CONFIG.intro.avatarAlt,
                avatarGreetings: PORTFOLIO_CONFIG.intro.avatarGreetings,
                namePlaceholder: PORTFOLIO_CONFIG.intro.name,
                rolePlaceholder: PORTFOLIO_CONFIG.intro.role,
                locationPlaceholder: PORTFOLIO_CONFIG.intro.location,
                currentPositionPlaceholder: PORTFOLIO_CONFIG.intro.currentPosition,
                companyPlaceholder: PORTFOLIO_CONFIG.intro.company,
                companyUrl: PORTFOLIO_CONFIG.intro.companyUrl,
                yearPlaceholder: PORTFOLIO_CONFIG.intro.experienceStartYear,
                audiencePlaceholder: PORTFOLIO_CONFIG.intro.targetAudience,
                problemPlaceholder: PORTFOLIO_CONFIG.intro.coreProblem,
                outcomePlaceholder: PORTFOLIO_CONFIG.intro.deliveredOutcome,
                headingText: PORTFOLIO_CONFIG.intro.headingText,
                subheadingText: PORTFOLIO_CONFIG.intro.subheadingText,
                paragraphText: PORTFOLIO_CONFIG.intro.paragraphText,
              }}
            />

            {/* 3. DOTTED WORLD MAP IN MAIN STREAM */}
            <LiveVisitorsMap isVisible={showWorldMap} totalVisitors={254} totalCountries={15} />

            {/* 4. PROMPT INPUT BAR WITH PEEKING TABS & TEAL ARROW BUTTON */}
            {showInputArea && (
              <div
                className="pt-4 space-y-2 relative"
                onMouseEnter={() => setIsInputHovered(true)}
                onMouseLeave={() => setIsInputHovered(false)}
              >
                {/* Peeking Tabs Behind Input Bar */}
                <div
                  className={cn(
                    "flex items-center gap-2 px-4 transition-all duration-300",
                    isInputHovered ? "opacity-100 -translate-y-1" : "opacity-0 translate-y-2 pointer-events-none"
                  )}
                >
                  <button
                    type="button"
                    onClick={(e) => handlePromptSubmit("Tell me about Linaraya", e.currentTarget)}
                    className="px-2.5 py-1 text-[11px] font-mono rounded-t-md border-t border-x border-[var(--surface-border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    <b className="font-semibold mr-1">2026</b>Linaraya
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handlePromptSubmit("Tell me about certificates", e.currentTarget)}
                    className="px-2.5 py-1 text-[11px] font-mono rounded-t-md border-t border-x border-[var(--surface-border)] bg-[var(--surface)] text-[var(--ink-muted)] hover:text-[var(--ink)] cursor-pointer"
                  >
                    <span className="mr-1">📜 IT Specialist</span>HTML and CSS
                  </button>
                </div>

                {/* Chat Input Field */}
                <form
                  ref={promptFormRef}
                  onSubmit={(e) => {
                    e.preventDefault();
                    handlePromptSubmit(inputValue, e.currentTarget);
                  }}
                  className="relative flex items-center w-full rounded-2xl border border-[var(--surface-border)] bg-[var(--surface)] shadow-xs px-4 py-2.5 focus-within:border-[var(--ink-muted)] transition-all"
                >
                  <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="show me your work"
                    className={cn(
                      "w-full bg-transparent text-sm text-[var(--ink)] placeholder-[var(--ink-subtle)] focus:outline-none pr-12 font-sans",
                      activeView !== "home" && "opacity-0"
                    )}
                  />

                  {/* Circular Teal Send Button */}
                  <button
                    type="submit"
                    className="absolute right-2.5 w-8 h-8 rounded-full bg-teal-700 hover:bg-teal-800 text-white flex items-center justify-center transition-all focus:outline-none cursor-pointer shadow-xs active:scale-95"
                    aria-label="Send: show me your work"
                  >
                    <ArrowUp className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </form>

                {/* Monospace Helper Hint */}
                <div className="flex justify-center pt-1">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-[var(--ink-subtle)] select-none">
                    PRESS ↵ TO SEND
                  </span>
                </div>
              </div>
            )}
            </motion.main>
          ) : (
            /* VIEW 2: EXPERIENCE / PROJECTS (Full-bleed horizontal tracks with centered max-w-2xl column) */
            <motion.main
              key="experience-view"
              exit={{
                opacity: 0,
                y: 12,
                transition: { duration: 0.26, ease: [0.16, 1, 0.3, 1] },
              }}
              className="w-full flex-1"
            >
              <WorkHistory
                onBack={() => {
                  sound.playPop();
                  setPromptOriginRect(null);
                  setActiveView("home");
                }}
                userPromptText={userSubmittedPrompt}
                userNameTag="PH Coral Kuwago"
                promptOriginRect={promptOriginRect}
              />
            </motion.main>
          )}
        </AnimatePresence>
      </div>

      {/* FOOTER STATUS BAR */}
      <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 pt-8">
        <StatusFooter />
      </div>
    </div>
  );
}
