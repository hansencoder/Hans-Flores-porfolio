"use client";

import React from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

// REPLACE_WITH_YOUR_DATA: Label for suggestion prompt chip
export interface SuggestionChipProps {
  label?: string;
  placeholderTag?: string;
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
  className?: string;
}

export function SuggestionChip({
  label = "Show me your work",
  placeholderTag = "[PLACEHOLDER: “Show me your work”]",
  onClick,
  isActive = false,
  disabled = false,
  className,
}: SuggestionChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "chip-interactive inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all shadow-xs cursor-pointer select-none",
        "border border-[var(--surface-border)] bg-[var(--surface)] text-[var(--ink)]",
        "hover:border-[var(--ink-muted)] hover:bg-[var(--surface-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)]",
        isActive && "border-[var(--ink)] bg-[var(--ink)] text-[var(--background)]",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      title="Click to prompt chat for work history"
    >
      <Sparkles className="w-3.5 h-3.5 text-[var(--accent)]" />
      <span className="font-sans">{label}</span>
      <span className="text-[10px] text-[var(--ink-subtle)] font-mono ml-1">
        {placeholderTag}
      </span>
      <ArrowRight className="w-3 h-3 text-[var(--ink-muted)] ml-0.5" />
    </button>
  );
}
