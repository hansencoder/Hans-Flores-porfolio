"use client";

import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, MousePointer2 } from "lucide-react";
import { LIVE_VISITOR_PROFILES } from "@/components/LiveVisitorCursors";
import { sound } from "@/lib/sound";
import { cn } from "@/lib/utils";

export interface IntroData {
  avatarUrl?: string;
  avatarInitials?: string;
  avatarAlt?: string;
  avatarGreetings?: string[];
  namePlaceholder?: string;
  rolePlaceholder?: string;
  locationPlaceholder?: string;
  currentPositionPlaceholder?: string;
  companyPlaceholder?: string;
  companyUrl?: string;
  yearPlaceholder?: string;
  audiencePlaceholder?: string;
  problemPlaceholder?: string;
  outcomePlaceholder?: string;
  headingText?: string;
  subheadingText?: string;
  paragraphText?: string;
}

export const DEFAULT_GREETINGS = [
  "Thanks for stopping by",
  "Scroll down, there’s a map",
  "Salamat sa pagbisita!",
  "Kumusta! 👋",
];

export const DEFAULT_INTRO_DATA: IntroData = {
  avatarUrl: "/avatar.jpg?v=2",
  avatarInitials: "HF",
  avatarAlt: "Hans Flores portrait",
  avatarGreetings: DEFAULT_GREETINGS,
  namePlaceholder: "Hans Flores",
  rolePlaceholder: "an aspiring Web Developer and UI/UX Designer",
  locationPlaceholder: "the Philippines",
  currentPositionPlaceholder: "4th-year BSIT student",
  companyPlaceholder: "Nueva Ecija University of Science and Technology (NEUST)",
  companyUrl: "https://neust.edu.ph",
  yearPlaceholder: "2021",
  audiencePlaceholder: "brands and individuals",
  problemPlaceholder: "their raw ideas",
  outcomePlaceholder: "engaging websites and visual content",
  headingText: "Hi, I'm Hans Flores",
  subheadingText: "an aspiring Web Developer and UI/UX Designer based in the Philippines.",
  paragraphText:
    "Currently, I'm a 4th-year BSIT student at Nueva Ecija University of Science and Technology (NEUST). I've been helping brands and individuals turn their raw ideas into engaging websites and visual content.",
};

interface StreamedIntroProps {
  isStarted: boolean;
  showPhoto?: boolean;
  showVisitorCount?: boolean;
  visitorCount?: number;
  showCursors?: boolean;
  onToggleCursors?: () => void;
  visitorActivities?: Record<string, string>;
  onComplete?: () => void;
  data?: IntroData;
  speedMs?: number;
}

export function StreamedIntro({
  isStarted,
  showPhoto = true,
  showVisitorCount = true,
  visitorCount = 11,
  showCursors = true,
  onToggleCursors,
  visitorActivities = {},
  onComplete,
  data = DEFAULT_INTRO_DATA,
  speedMs = 30,
}: StreamedIntroProps) {
  // Speech bubble popup states (matching video click interaction)
  const [showGreeting, setShowGreeting] = useState<boolean>(false);
  const [greetingIndex, setGreetingIndex] = useState<number>(0);
  const [clickCount, setClickCount] = useState<number>(0);
  const [imgError, setImgError] = useState<boolean>(false);
  const [isVisitorListOpen, setIsVisitorListOpen] = useState<boolean>(false);
  const dismissTimerRef = useRef<NodeJS.Timeout | null>(null);
  const visitorPopoverRef = useRef<HTMLDivElement | null>(null);

  const greetings = data.avatarGreetings && data.avatarGreetings.length > 0
    ? data.avatarGreetings
    : DEFAULT_GREETINGS;

  const headingStr = data.headingText || `Hi, I'm ${data.namePlaceholder || "Hans Flores"}`;
  const subStr =
    data.subheadingText ||
    `an aspiring ${data.rolePlaceholder || "Web Developer and UI/UX Designer"} based in ${data.locationPlaceholder || "the Philippines."}`;
  const p1Str =
    data.paragraphText ||
    `Currently, I'm a ${data.currentPositionPlaceholder || "4th-year BSIT student"} at ${data.companyPlaceholder || "Nueva Ecija University of Science and Technology (NEUST)"}. I've been helping ${data.audiencePlaceholder || "brands and individuals"} turn ${data.problemPlaceholder || "their raw ideas"} into ${data.outcomePlaceholder || "engaging websites and visual content."}`;

  const headingTokens = headingStr.split(" ");
  const subTokens = subStr.split(" ");
  const p1Tokens = p1Str.split(" ");

  const totalTokens = headingTokens.length + subTokens.length + p1Tokens.length;

  const [visibleCount, setVisibleCount] = useState<number>(0);
  const [isDone, setIsDone] = useState<boolean>(false);

  useEffect(() => {
    if (!isStarted) {
      setVisibleCount(0);
      setIsDone(false);
      return;
    }

    if (visibleCount >= totalTokens) {
      setIsDone(true);
      onComplete?.();
      return;
    }

    const timer = setTimeout(() => {
      setVisibleCount((prev) => prev + 1);
    }, speedMs);

    return () => clearTimeout(timer);
  }, [isStarted, visibleCount, totalTokens, speedMs, onComplete]);

  // Clean up auto-dismiss timer on unmount
  useEffect(() => {
    return () => {
      if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    };
  }, []);

  // Close live visitors popover on outside click
  useEffect(() => {
    if (!isVisitorListOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        visitorPopoverRef.current &&
        !visitorPopoverRef.current.contains(e.target as Node)
      ) {
        setIsVisitorListOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isVisitorListOpen]);

  let remaining = visibleCount;

  const headingWords: string[] = [];
  const subWords: string[] = [];
  const p1Words: string[] = [];

  for (const token of headingTokens) {
    if (remaining > 0) {
      headingWords.push(token);
      remaining--;
    }
  }

  for (const token of subTokens) {
    if (remaining > 0) {
      subWords.push(token);
      remaining--;
    }
  }

  for (const token of p1Tokens) {
    if (remaining > 0) {
      p1Words.push(token);
      remaining--;
    }
  }

  const isHeadingActive = headingWords.length < headingTokens.length && headingWords.length > 0;
  const isSubActive =
    headingWords.length === headingTokens.length && subWords.length < subTokens.length;
  const isP1Active =
    subWords.length === subTokens.length && p1Words.length < p1Tokens.length;

  // Click on avatar: advances to next greeting with spring bounce and resets auto-dismiss
  const handleAvatarClick = () => {
    sound.playPop();
    setClickCount((prev) => prev + 1);

    if (!showGreeting) {
      setShowGreeting(true);
      setGreetingIndex(0);
    } else {
      setGreetingIndex((prev) => (prev + 1) % greetings.length);
    }

    // Reset auto-dismiss timer (fades out after 3.5 seconds of inactivity)
    if (dismissTimerRef.current) clearTimeout(dismissTimerRef.current);
    dismissTimerRef.current = setTimeout(() => {
      setShowGreeting(false);
    }, 3500);
  };

  return (
    <div className="space-y-5 my-2">
      {/* Photo and Live Visitor Count Header Row */}
      {showPhoto && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="flex items-center justify-between"
        >
          {/* Avatar button and pop-up speech bubble */}
          <div className="flex items-center gap-3 relative">
            <div className="relative">
              <button
                type="button"
                onClick={handleAvatarClick}
                className="w-11 h-11 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-100 dark:bg-stone-800 hover:border-stone-400 dark:hover:border-stone-500 flex items-center justify-center text-stone-700 dark:text-stone-200 shadow-2xs overflow-hidden transition-all focus:outline-none cursor-pointer active:scale-95 select-none"
                title="Click portrait to say hi"
                aria-label="Portrait, click to say hi"
              >
                {data.avatarUrl && !imgError ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={data.avatarUrl}
                    alt={data.avatarAlt || "Portrait"}
                    className="w-full h-full object-cover select-none pointer-events-none"
                    onError={() => setImgError(true)}
                  />
                ) : (
                  <User className="w-5 h-5 stroke-[1.5]" />
                )}
              </button>

              {/* Click ripple wave */}
              {clickCount > 0 && (
                <motion.span
                  key={`ripple-${clickCount}`}
                  initial={{ scale: 0.95, opacity: 0.6 }}
                  animate={{ scale: 1.35, opacity: 0 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="absolute inset-0 rounded-xl border-2 border-emerald-400/50 pointer-events-none"
                />
              )}
            </div>

            {/* Speech bubble pop-up micro-interaction (Matches reference video) */}
            <AnimatePresence mode="wait">
              {showGreeting && (
                <motion.div
                  key={`bubble-${greetingIndex}`}
                  initial={{ opacity: 0, scale: 0.88, x: -6 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9, x: 4 }}
                  transition={{
                    duration: 0.2,
                    ease: [0.16, 1, 0.3, 1], // snappy spring-like curve
                  }}
                  className="px-4 py-1.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-900 dark:text-stone-100 border border-stone-300 dark:border-stone-600 shadow-sm text-xs sm:text-sm font-sans font-medium select-none whitespace-nowrap"
                >
                  {greetings[greetingIndex]}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Interactive Green visitor counter pill on the right */}
          {showVisitorCount && (
            <div ref={visitorPopoverRef} className="relative">
              <motion.button
                type="button"
                initial={{ opacity: 0, x: 6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
                onClick={() => {
                  sound.playPop();
                  setIsVisitorListOpen((p) => !p);
                }}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono text-[var(--ink-muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] border border-transparent hover:border-[var(--surface-border)] transition-all cursor-pointer select-none"
                title="See who is here & toggle live cursors"
                aria-expanded={isVisitorListOpen}
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span>{visitorCount} HERE</span>
              </motion.button>

              {/* Live Visitors Roster Popover */}
              <AnimatePresence>
                {isVisitorListOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute right-0 top-9 z-50 w-64 rounded-2xl border border-[var(--surface-border)] bg-[var(--card)] shadow-lg p-3 space-y-2.5"
                  >
                    <div className="flex items-center justify-between pb-2 border-b border-[var(--surface-border)]">
                      <span className="text-[11px] font-mono font-semibold text-[var(--ink)]">
                        Online now ({visitorCount})
                      </span>
                      {onToggleCursors && (
                        <button
                          type="button"
                          onClick={onToggleCursors}
                          className={cn(
                            "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono border transition-colors cursor-pointer",
                            showCursors
                              ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                              : "bg-[var(--surface)] border-[var(--surface-border)] text-[var(--ink-muted)]"
                          )}
                        >
                          <MousePointer2 className="w-2.5 h-2.5" />
                          <span>{showCursors ? "Cursors ON" : "Cursors OFF"}</span>
                        </button>
                      )}
                    </div>

                    <div className="max-h-52 overflow-y-auto no-scrollbar space-y-1.5">
                      {LIVE_VISITOR_PROFILES.map((visitor) => (
                        <div
                          key={visitor.id}
                          className="flex items-center justify-between gap-2 px-1.5 py-1 rounded-lg hover:bg-[var(--surface)] transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              style={{ backgroundColor: visitor.color }}
                              className="w-2 h-2 rounded-full flex-shrink-0"
                            />
                            <span className="text-[11px] font-mono text-[var(--ink)] truncate">
                              <span className="text-[var(--ink-subtle)] mr-1">
                                {visitor.countryCode}
                              </span>
                              {visitor.name}
                            </span>
                          </div>
                          <span className="text-[10px] font-sans text-[var(--ink-subtle)] truncate max-w-[92px]">
                            {visitorActivities[visitor.id] || visitor.defaultActivity}
                          </span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      )}

      {/* Streamed Intro Content */}
      {isStarted && (
        <section aria-label="Introduction" className="space-y-4 pt-1">
          {/* Main Name Heading */}
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[var(--ink)] leading-snug">
            {headingWords.map((word, i) => (
              <span
                key={`h-${i}`}
                className={cn(
                  "inline-block mr-1.5",
                  word.startsWith("[") && word.endsWith("]")
                    ? "bg-[var(--badge-bg)] text-[var(--ink)] px-1.5 py-0.5 rounded text-sm sm:text-xl font-mono"
                    : ""
                )}
              >
                {word}
              </span>
            ))}
            {isHeadingActive && <span className="chat-cursor" aria-hidden="true" />}
          </h1>

          {/* Subtitle: Role based in Location */}
          {subWords.length > 0 && (
            <p className="text-sm sm:text-base text-[var(--ink-muted)] font-normal leading-relaxed">
              {subWords.map((word, i) => (
                <span
                  key={`sub-${i}`}
                  className={cn(
                    "inline-block mr-1",
                    word.includes("[") && word.includes("]")
                      ? "bg-[var(--badge-bg)] text-[var(--ink)] px-1 rounded font-mono text-xs"
                      : ""
                  )}
                >
                  {word}
                </span>
              ))}
              {isSubActive && <span className="chat-cursor" aria-hidden="true" />}
            </p>
          )}

          {/* Body Paragraph: Position, Company, and Helping statement */}
          {p1Words.length > 0 && (
            <p className="text-sm sm:text-base text-[var(--ink)] leading-relaxed pt-1">
              {p1Words.map((word, i) => {
                const isCompany =
                  word.includes("NEUST") ||
                  (Boolean(data.companyPlaceholder) && word === data.companyPlaceholder);
                return isCompany ? (
                  <a
                    key={`p1-${i}`}
                    href={data.companyUrl || "https://neust.edu.ph"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mr-1 text-emerald-700 dark:text-emerald-400 font-medium hover:underline cursor-pointer"
                  >
                    {word}
                  </a>
                ) : (
                  <span
                    key={`p1-${i}`}
                    className={cn(
                      "inline-block mr-1",
                      word.includes("[") && word.includes("]")
                        ? "bg-[var(--badge-bg)] text-[var(--ink)] px-1 rounded font-mono text-xs"
                        : ""
                    )}
                  >
                    {word}
                  </span>
                );
              })}
              {(isP1Active || isDone) && <span className="chat-cursor" aria-hidden="true" />}
            </p>
          )}
        </section>
      )}
    </div>
  );
}
