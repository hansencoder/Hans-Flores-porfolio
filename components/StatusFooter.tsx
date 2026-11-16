"use client";

import React, { useEffect, useState } from "react";
import { PORTFOLIO_CONFIG } from "@/data/portfolio-config";
import { cn } from "@/lib/utils";

export interface StatusFooterProps {
  email?: string;
  linkedIn?: string;
  locationCode?: string;
  className?: string;
}

export function StatusFooter({
  email = PORTFOLIO_CONFIG.contact.email,
  linkedIn = PORTFOLIO_CONFIG.contact.linkedIn,
  locationCode = "PH",
  className,
}: StatusFooterProps) {
  const [weatherText, setWeatherText] = useState<string>("🌙 28°");
  const [currentTime, setCurrentTime] = useState<string>("10:43 PM");

  useEffect(() => {
    // Clock
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: "numeric", minute: "2-digit", hour12: true })
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 30000);

    // Weather API
    fetch("/api/weather")
      .then((r) => r.json())
      .then((data) => {
        if (data?.temperature) {
          const isNight = new Date().getHours() >= 18 || new Date().getHours() <= 6;
          const icon = isNight ? "🌙" : "☀️";
          const tempNum = data.temperature.replace("°C", "°");
          setWeatherText(`${icon} ${tempNum}`);
        }
      })
      .catch(() => {});

    return () => clearInterval(interval);
  }, []);

  return (
    <footer aria-label="Footer" className={cn("w-full text-xs text-[var(--ink-muted)]", className)}>
      {/* Subtle dotted rule divider matching video */}
      <div className="w-full border-t border-dotted border-[var(--surface-border)] mb-4 opacity-70" />

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        {/* Left: Get in touch 👋 by email or LinkedIn. */}
        <p className="font-sans text-[var(--ink-muted)]">
          Get in touch <span className="inline-block animate-wave">👋</span> by{" "}
          <a
            href={`mailto:${email}`}
            className="text-[var(--ink)] underline underline-offset-3 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
          >
            email
          </a>{" "}
          or{" "}
          <a
            href={linkedIn}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--ink)] underline underline-offset-3 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
          >
            LinkedIn
          </a>
          .
        </p>

        {/* Right: Location, Time, Weather (e.g. PH PH 10:43 PM · 🌙 28°) */}
        <div className="flex items-center gap-1.5 font-mono text-[11px] text-[var(--ink-subtle)]">
          <span className="text-[var(--ink-muted)] font-medium">{locationCode}</span>
          <span>{locationCode}</span>
          <span>{currentTime}</span>
          <span>·</span>
          <span>{weatherText}</span>
        </div>
      </div>
    </footer>
  );
}
