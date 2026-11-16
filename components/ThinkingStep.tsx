"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Image as ImageIcon,
  PenLine,
  Users,
  Globe,
  Sparkles,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface ThinkingStepItem {
  id: string;
  icon: React.ElementType;
  label: string;
  placeholderTag: string;
}

export const VIDEO_THINKING_STEPS: ThinkingStepItem[] = [
  {
    id: "step-1",
    icon: FileText,
    label: "Reading the résumé",
    placeholderTag: "[PLACEHOLDER: reading the résumé]",
  },
  {
    id: "step-2",
    icon: ImageIcon,
    label: "Placing the photo",
    placeholderTag: "[PLACEHOLDER: placing the photo]",
  },
  {
    id: "step-3",
    icon: PenLine,
    label: "Writing the intro",
    placeholderTag: "[PLACEHOLDER: writing the intro]",
  },
  {
    id: "step-4",
    icon: Users,
    label: "Checking who’s here",
    placeholderTag: "[PLACEHOLDER: checking who’s here]",
  },
  {
    id: "step-5",
    icon: Globe,
    label: "Mapping where visitors came from",
    placeholderTag: "[PLACEHOLDER: mapping visitors]",
  },
  {
    id: "step-6",
    icon: Sparkles,
    label: "Adding the finishing touches",
    placeholderTag: "[PLACEHOLDER: finishing touches]",
  },
];

interface ThinkingTraceProps {
  currentStepIndex: number;
  isCompleted: boolean;
  isOpen: boolean;
  onToggleOpen: () => void;
  onReplay: () => void;
  elapsedSeconds?: number;
}

export function ThinkingTrace({
  currentStepIndex,
  isCompleted,
  isOpen,
  onToggleOpen,
  onReplay,
  elapsedSeconds = 3.0,
}: ThinkingTraceProps) {
  // Real-time ticking counter (e.g. 0.0s -> 0.5s -> 1.3s -> 3.0s)
  const [timerDisplay, setTimerDisplay] = useState<string>("0.0s");

  useEffect(() => {
    if (isCompleted) {
      setTimerDisplay(`${elapsedSeconds.toFixed(1)}s`);
      return;
    }

    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = (Date.now() - start) / 1000;
      if (elapsed >= elapsedSeconds) {
        setTimerDisplay(`${elapsedSeconds.toFixed(1)}s`);
        clearInterval(interval);
      } else {
        setTimerDisplay(`${elapsed.toFixed(1)}s`);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isCompleted, elapsedSeconds]);

  return (
    <div className="w-full text-xs font-mono text-[var(--ink-muted)] mb-6 select-none">
      {/* Top Header Line: Borderless, minimal header matching video */}
      <div className="flex items-center justify-between py-1">
        <button
          type="button"
          onClick={onToggleOpen}
          className="flex items-center gap-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] transition-colors focus:outline-none cursor-pointer"
          aria-expanded={isOpen}
        >
          {isOpen ? (
            <ChevronDown className="w-3.5 h-3.5" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5" />
          )}
          <span>
            {isCompleted ? (
              <>
                <span className="font-sans font-medium text-[var(--ink)]">
                  Thought for {elapsedSeconds}s
                </span>
              </>
            ) : (
              <>
                <span className="font-sans font-medium text-[var(--ink)]">
                  Thinking
                </span>{" "}
                <span className="text-[var(--ink-subtle)]">{timerDisplay}</span>
              </>
            )}
          </span>
        </button>

        {isCompleted && (
          <button
            type="button"
            onClick={onReplay}
            className="text-[10px] tracking-wider font-mono uppercase text-[var(--ink-subtle)] hover:text-[var(--ink)] transition-colors py-0.5 px-1.5 rounded hover:bg-[var(--surface-hover)] focus:outline-none cursor-pointer"
            title="Replay sequence"
          >
            REPLAY
          </button>
        )}
      </div>

      {/* Expanded Timeline Tree */}
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{
              height: "auto",
              opacity: 1,
              transition: {
                height: { duration: 0.35, ease: [0.2, 0.8, 0.2, 1] },
                opacity: { duration: 0.2 },
              },
            }}
            exit={{
              height: 0,
              opacity: 0,
              transition: {
                height: { duration: 0.25, ease: [0.2, 0.8, 0.2, 1] },
                opacity: { duration: 0.15 },
              },
            }}
            className="overflow-hidden pt-2 pl-1"
          >
            <div className="space-y-0 relative">
              {VIDEO_THINKING_STEPS.map((step, idx) => {
                const IconComponent = step.icon;
                const isPast = idx < currentStepIndex;
                const isCurrent = idx === currentStepIndex && !isCompleted;
                const isVisible = idx <= currentStepIndex;

                if (!isVisible) return null;

                const isLast = idx === VIDEO_THINKING_STEPS.length - 1;

                return (
                  <motion.div
                    key={step.id}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className="relative flex items-start gap-2.5"
                  >
                    {/* Vertical connecting line */}
                    {!isLast && (
                      <div className="absolute left-[7px] top-[18px] bottom-[-2px] w-[1px] bg-[var(--surface-border)]" />
                    )}

                    {/* Step Icon */}
                    <div className="relative z-10 flex-shrink-0 w-4 h-4 flex items-center justify-center text-[var(--ink-muted)] pt-0.5">
                      <IconComponent className="w-3.5 h-3.5" />
                    </div>

                    {/* Step Label & Chips */}
                    <div className="pb-2.5 min-w-0">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "text-xs transition-colors",
                            isCurrent
                              ? "text-[var(--ink)] font-medium"
                              : isPast || isCompleted
                              ? "text-[var(--ink-muted)]"
                              : "text-[var(--ink-subtle)]"
                          )}
                        >
                          {step.label}
                        </span>
                        <span className="text-[10px] text-[var(--ink-subtle)] font-mono opacity-60">
                          {step.placeholderTag}
                        </span>
                      </div>

                      {/* Step 4: Visitor Chips (as seen in video) */}
                      {step.id === "step-4" && (
                        <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--surface-border)] text-[var(--ink)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                            <span>PH Coral Kuwago</span>
                            <span className="text-[var(--ink-subtle)]">you</span>
                          </span>

                          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--surface-border)] text-[var(--ink)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                            <span>PH Moss Tarsier</span>
                          </span>

                          <span className="inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-[var(--surface)] border border-[var(--surface-border)] text-[var(--ink)]">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                            <span>US Coral Lawin</span>
                          </span>

                          <span className="text-[10px] text-[var(--ink-subtle)] font-mono">
                            +8 more
                          </span>
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
