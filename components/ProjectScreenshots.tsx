"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Images,
  ChevronLeft,
  ChevronRight,
  X,
  Maximize2,
} from "lucide-react";
import type { ProjectScreenshotConfig } from "@/data/portfolio-config";
import { sound } from "@/lib/sound";
import { cn } from "@/lib/utils";

interface ProjectScreenshotsProps {
  projectName: string;
  screenshots: ProjectScreenshotConfig[];
}

export function ProjectScreenshots({
  projectName,
  screenshots,
}: ProjectScreenshotsProps) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(screenshots.length > 1);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const updateScrollButtons = useCallback(() => {
    const el = stripRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 2);
  }, []);

  // Attach native non-passive wheel listener so vertical mouse wheel scrolls screenshots horizontally
  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;

    updateScrollButtons();

    const onWheel = (e: WheelEvent) => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;

      // Native horizontal trackpad swipe
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        const canRight = e.deltaX > 0 && el.scrollLeft < maxScroll - 1;
        const canLeft = e.deltaX < 0 && el.scrollLeft > 1;
        if (canRight || canLeft) {
          e.stopPropagation();
        }
        return;
      }

      const delta =
        e.deltaMode === 1
          ? e.deltaY * 32
          : e.deltaMode === 2
            ? e.deltaY * el.clientWidth
            : e.deltaY;

      const canRight = delta > 0 && el.scrollLeft < maxScroll - 1;
      const canLeft = delta < 0 && el.scrollLeft > 1;

      if (canRight || canLeft) {
        e.preventDefault();
        e.stopPropagation();
        el.scrollLeft += delta;
        updateScrollButtons();
      }
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("scroll", updateScrollButtons, { passive: true });
    window.addEventListener("resize", updateScrollButtons);

    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("scroll", updateScrollButtons);
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [updateScrollButtons]);

  const scrollStripBy = (direction: "left" | "right") => {
    const el = stripRef.current;
    if (!el) return;
    sound.playPop();
    const amount = Math.max(220, el.clientWidth * 0.7);
    el.scrollBy({
      left: direction === "right" ? amount : -amount,
      behavior: "smooth",
    });
  };

  // Lightbox keyboard navigation & Escape interception (capture phase so Esc closes lightbox first)
  useEffect(() => {
    if (lightboxIndex === null) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        sound.playPop();
        setLightboxIndex(null);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        sound.playPop();
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % screenshots.length
        );
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        sound.playPop();
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + screenshots.length) % screenshots.length
        );
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [lightboxIndex, screenshots.length]);

  if (!screenshots || screenshots.length === 0) return null;

  const activeShot =
    lightboxIndex !== null ? screenshots[lightboxIndex] : null;

  return (
    <div
      className="pt-3 border-t border-[var(--surface-border)]/70 space-y-2.5"
      onMouseDown={(e) => e.stopPropagation()}
    >
      {/* Gallery Header with Scroll Arrows */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--ink-subtle)]">
          <Images className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
          <span>Screenshots</span>
          <span className="px-1.5 py-0.5 rounded-full bg-[var(--background)] border border-[var(--surface-border)] text-[10px] text-[var(--ink-muted)]">
            {screenshots.length}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => scrollStripBy("left")}
            disabled={!canScrollLeft}
            className={cn(
              "p-1 rounded-full border border-[var(--surface-border)] bg-[var(--background)] text-[var(--ink-muted)] transition-colors cursor-pointer",
              canScrollLeft
                ? "hover:text-[var(--ink)] hover:border-[var(--ink-muted)]"
                : "opacity-35 cursor-not-allowed"
            )}
            aria-label="Scroll screenshots left"
            title="Scroll left"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => scrollStripBy("right")}
            disabled={!canScrollRight}
            className={cn(
              "p-1 rounded-full border border-[var(--surface-border)] bg-[var(--background)] text-[var(--ink-muted)] transition-colors cursor-pointer",
              canScrollRight
                ? "hover:text-[var(--ink)] hover:border-[var(--ink-muted)]"
                : "opacity-35 cursor-not-allowed"
            )}
            aria-label="Scroll screenshots right"
            title="Scroll right"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Horizontally Scrollable Screenshot Strip */}
      <div className="relative">
        <div
          ref={stripRef}
          className="flex gap-3 overflow-x-auto pb-2 pt-0.5 [scrollbar-width:thin]"
        >
          {screenshots.map((shot, idx) => (
            <button
              key={shot.src}
              type="button"
              onClick={() => {
                sound.playPop();
                setLightboxIndex(idx);
              }}
              className="group flex-shrink-0 w-[210px] sm:w-[235px] text-left rounded-xl border border-[var(--surface-border)] hover:border-[var(--ink-muted)] bg-[var(--background)] overflow-hidden transition-all shadow-2xs hover:shadow-sm cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ink)]"
              title={`View screenshot: ${shot.label}`}
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-100 dark:bg-stone-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={shot.src}
                  alt={`${projectName} — ${shot.label}`}
                  loading="lazy"
                  className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1 text-[10px] font-mono bg-stone-900/85 text-white px-2 py-1 rounded-full shadow-xs">
                    <Maximize2 className="w-2.5 h-2.5" />
                    <span>View</span>
                  </span>
                </div>
              </div>
              <div className="px-2.5 py-1.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-[var(--ink-muted)] group-hover:text-[var(--ink)] truncate transition-colors">
                  {shot.label}
                </span>
                <span className="text-[9px] font-mono text-[var(--ink-subtle)] flex-shrink-0">
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Full-Screen Lightbox Modal (Portal to document.body) */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {lightboxIndex !== null && activeShot && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => {
                  sound.playPop();
                  setLightboxIndex(null);
                }}
                className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-6 select-none"
                role="dialog"
                aria-modal="true"
                aria-label={`${projectName} screenshot viewer`}
              >
                {/* Top Header */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-5xl flex items-center justify-between gap-4 text-white"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono text-white/60 uppercase tracking-wider truncate">
                      {projectName} · {lightboxIndex + 1} / {screenshots.length}
                    </p>
                    <h4 className="text-sm sm:text-base font-semibold text-white truncate">
                      {activeShot.label}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      sound.playPop();
                      setLightboxIndex(null);
                    }}
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer flex-shrink-0"
                    aria-label="Close screenshot viewer"
                    title="Close (Esc)"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Main Screenshot Stage */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-5xl flex-1 flex items-center justify-center my-3 min-h-0"
                >
                  {screenshots.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playPop();
                        setLightboxIndex(
                          (lightboxIndex - 1 + screenshots.length) %
                            screenshots.length
                        );
                      }}
                      className="absolute left-0 sm:-left-2 z-10 p-2 sm:p-2.5 rounded-full bg-black/60 hover:bg-black/80 border border-white/15 text-white transition-all cursor-pointer active:scale-95"
                      aria-label="Previous screenshot"
                      title="Previous (←)"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                  )}

                  <motion.div
                    key={activeShot.src}
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="max-h-full max-w-full flex items-center justify-center px-10 sm:px-14"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeShot.src}
                      alt={`${projectName} — ${activeShot.label}`}
                      className="max-h-[68vh] max-w-full object-contain rounded-xl border border-white/15 shadow-2xl bg-stone-950"
                    />
                  </motion.div>

                  {screenshots.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        sound.playPop();
                        setLightboxIndex(
                          (lightboxIndex + 1) % screenshots.length
                        );
                      }}
                      className="absolute right-0 sm:-right-2 z-10 p-2 sm:p-2.5 rounded-full bg-black/60 hover:bg-black/80 border border-white/15 text-white transition-all cursor-pointer active:scale-95"
                      aria-label="Next screenshot"
                      title="Next (→)"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  )}
                </div>

                {/* Bottom Horizontal Thumbnail Strip */}
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-4xl flex items-center gap-2.5 overflow-x-auto no-scrollbar py-1 px-1"
                >
                  {screenshots.map((shot, idx) => {
                    const isActive = idx === lightboxIndex;
                    return (
                      <button
                        key={shot.src}
                        type="button"
                        onClick={() => {
                          sound.playPop();
                          setLightboxIndex(idx);
                        }}
                        className={cn(
                          "flex-shrink-0 w-24 sm:w-28 aspect-[16/9] rounded-lg overflow-hidden border-2 transition-all cursor-pointer",
                          isActive
                            ? "border-emerald-400 opacity-100 scale-[1.03]"
                            : "border-white/15 opacity-55 hover:opacity-90"
                        )}
                        title={shot.label}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={shot.src}
                          alt={shot.label}
                          className="w-full h-full object-cover object-top"
                        />
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
