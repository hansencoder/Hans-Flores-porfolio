"use client";

import React, { useState, useEffect, useLayoutEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight,
  ChevronDown,
  ArrowLeft,
  Search,
  BookOpen,
  Briefcase,
  GraduationCap,
  Download,
  Link as LinkIcon,
  Mail,
  ExternalLink,
  Star,
  Trophy,
  Medal,
  Award,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { ProjectScreenshots } from "@/components/ProjectScreenshots";
import { PORTFOLIO_CONFIG, WorkEntryConfig, HackathonEntryConfig } from "@/data/portfolio-config";
import { sound } from "@/lib/sound";

/**
 * useDragScroll
 * Enables natural scroll-following for horizontal carousels:
 * - Direct mouse wheel vertical-to-horizontal translation (no grab needed)
 * - Native trackpad horizontal gesture scrolling
 * - Optional mouse click-and-drag fallback
 */
function useDragScroll<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    // 1. Mouse Drag Scrolling (Optional click-and-drag)
    const onMouseDown = (e: MouseEvent) => {
      // Don't intercept clicks on interactive links or buttons
      if ((e.target as HTMLElement).closest("a, button, input")) return;
      isDown = true;
      startX = e.pageX - el.offsetLeft;
      scrollLeft = el.scrollLeft;
      el.classList.add("cursor-grabbing");
    };

    const onMouseLeave = () => {
      isDown = false;
      el.classList.remove("cursor-grabbing");
    };

    const onMouseUp = () => {
      isDown = false;
      el.classList.remove("cursor-grabbing");
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - el.offsetLeft;
      const walk = (x - startX) * 1.35;
      el.scrollLeft = scrollLeft - walk;
    };

    // 2. Direct Wheel Translation: When user scrolls with wheel or touchpad, cards immediately follow!
    const onWheel = (e: WheelEvent) => {
      // If user is performing native horizontal gesture (trackpad swipe with deltaX), let browser handle it natively
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        return;
      }

      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;

      const delta = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaMode === 2 ? e.deltaY * el.clientWidth : e.deltaY;
      const isScrollingRight = delta > 0;
      const isScrollingLeft = delta < 0;

      // Check whether carousel can scroll in the wheel direction
      const canScrollRight = isScrollingRight && el.scrollLeft < maxScroll - 1;
      const canScrollLeft = isScrollingLeft && el.scrollLeft > 1;

      if (canScrollRight || canScrollLeft) {
        e.preventDefault();
        el.scrollLeft += delta;
      }
      // When at the boundary, do not preventDefault so natural vertical page scrolling takes over!
    };

    el.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    el.addEventListener("mouseleave", onMouseLeave);
    el.addEventListener("mousemove", onMouseMove);
    el.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      el.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      el.removeEventListener("mouseleave", onMouseLeave);
      el.removeEventListener("mousemove", onMouseMove);
      el.removeEventListener("wheel", onWheel);
    };
  }, []);

  return ref;
}

interface PromptOriginRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

interface WorkHistoryProps {
  onBack: () => void;
  userPromptText?: string;
  userNameTag?: string;
  promptOriginRect?: PromptOriginRect | null;
}

export function WorkHistory({
  onBack,
  userPromptText = "show me your work",
  userNameTag = "PH Coral Kuwago",
  promptOriginRect = null,
}: WorkHistoryProps) {
  // Refs for GPU-composited dual-axis FLIP glide (separate X/Y curves = silky smooth C∞ arc)
  const promptYRef = useRef<HTMLDivElement>(null);
  const promptXRef = useRef<HTMLDivElement>(null);
  const promptBgRef = useRef<HTMLSpanElement>(null);

  // Experience search thinking sequence states
  const [searchStep, setSearchStep] = useState<number>(0);
  const [searchTimer, setSearchTimer] = useState<string>("0.0s");
  const [isSearchDone, setIsSearchDone] = useState<boolean>(false);

  // Section collapse states
  const [isRolesOpen, setIsRolesOpen] = useState<boolean>(true);
  const [isHackathonsOpen, setIsHackathonsOpen] = useState<boolean>(true);
  const [isEducationOpen, setIsEducationOpen] = useState<boolean>(true);

  // Drag scroll refs for both horizontal tracks
  const rolesTrackRef = useDragScroll<HTMLDivElement>();
  const hackTrackRef = useDragScroll<HTMLDivElement>();

  const roles = PORTFOLIO_CONFIG.workHistory;
  const hackathons = PORTFOLIO_CONFIG.hackathons;
  const education = PORTFOLIO_CONFIG.education;

  // GPU-composited dual-axis FLIP flight:
  // Separate smooth bezier curves on Y and X produce a seamless, kink-free curved flow
  // off the main thread while the rose pill background fades in via pure GPU opacity
  useLayoutEffect(() => {
    const elY = promptYRef.current;
    const elX = promptXRef.current;
    const elBg = promptBgRef.current;
    if (!elY || !elX || !promptOriginRect) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const destRect = elX.getBoundingClientRect();
    const dx = promptOriginRect.left - destRect.left;
    const dy =
      promptOriginRect.top +
      promptOriginRect.height / 2 -
      (destRect.top + destRect.height / 2);

    if (Math.hypot(dx, dy) < 2) return;

    const animY = elY.animate(
      [
        { transform: `translate3d(0px, ${dy}px, 0)` },
        { transform: "translate3d(0px, 0px, 0)" },
      ],
      {
        duration: 720,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "both",
      }
    );

    const animX = elX.animate(
      [
        { transform: `translate3d(${dx}px, 0px, 0)` },
        { transform: "translate3d(0px, 0px, 0)" },
      ],
      {
        duration: 800,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "both",
      }
    );

    const animBg = elBg?.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      {
        duration: 500,
        delay: 140,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "both",
      }
    );

    return () => {
      animY.cancel();
      animX.cancel();
      animBg?.cancel();
    };
  }, [promptOriginRect]);

  // Experience reasoning ticker: 0.0s -> 0.4s -> 0.7s -> Done
  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = (Date.now() - start) / 1000;
      setSearchTimer(`${elapsed.toFixed(1)}s`);
    }, 100);

    const t1 = setTimeout(() => {
      sound.playPop();
      setSearchStep(1); // Reading each project
    }, 350);

    const t2 = setTimeout(() => {
      sound.playPop();
      setSearchStep(2); // Found projects
    }, 700);

    const t3 = setTimeout(() => {
      sound.playChime();
      setIsSearchDone(true);
      clearInterval(interval);
    }, 950);

    return () => {
      clearInterval(interval);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  // Shared gutter alignment style: aligns first card with max-w-2xl (42rem) centered column
  const carouselGutterStyle = {
    paddingLeft: "max(1rem, calc((100% - 42rem) / 2 + 1.5rem))",
    paddingRight: "max(1.5rem, calc((100% - 42rem) / 2 + 1.5rem))",
  };

  return (
    <div className="space-y-8 pt-2 pb-20 w-full">
      {/* =====================================================================
          TOP HEADER: BACK BUTTON & USER CHAT BUBBLE (Centered Column)
          ===================================================================== */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 w-full flex items-start justify-between gap-4">
        {/* Back Button */}
        <motion.button
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.45, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[var(--surface-border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs font-mono text-[var(--ink)] shadow-2xs transition-colors cursor-pointer select-none"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back</span>
          <span className="text-[10px] text-[var(--ink-subtle)] ml-1">Esc</span>
        </motion.button>

        {/* User Message Bubble — pure GPU dual-axis glide from the exact input bar position */}
        <div className="flex flex-col items-end">
          <motion.span
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.42, ease: [0.16, 1, 0.3, 1] }}
            className="text-[10px] font-mono text-rose-500 mb-1 select-none font-medium"
          >
            {userNameTag}
          </motion.span>
          <div ref={promptYRef} style={{ willChange: "transform" }}>
            <div
              ref={promptXRef}
              style={{ willChange: "transform" }}
              className="relative rounded-2xl px-4 py-2 text-xs sm:text-sm font-sans text-[var(--ink)]"
            >
              <span
                ref={promptBgRef}
                aria-hidden="true"
                style={{ willChange: "opacity" }}
                className="absolute inset-0 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200/60 dark:border-rose-900/40 shadow-2xs pointer-events-none"
              />
              <span className="relative z-10">{userPromptText}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Body — flows in gently right beneath the arriving prompt */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-8 w-full"
      >

      {/* =====================================================================
          SECTION 1: PROJECTS (Full-Bleed Horizontal Track)
          ===================================================================== */}
      <section className="space-y-3.5 pt-2 w-full">
        {/* Reasoning Header & Subtitle (Centered Column) */}
        <div className="max-w-2xl mx-auto px-4 sm:px-6 w-full space-y-2">
          {!isSearchDone ? (
            <div className="text-xs font-mono text-[var(--ink-muted)] space-y-1.5 pl-0.5">
              <div className="flex items-center gap-1.5 text-[var(--ink)]">
                <ChevronDown className="w-3.5 h-3.5" />
                <span className="font-sans font-medium">Thinking</span>{" "}
                <span className="text-[var(--ink-subtle)]">{searchTimer}</span>
              </div>

              <div className="relative pl-1 space-y-1.5 pt-1">
                <div className="flex items-center gap-2 text-xs">
                  <Search className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                  <span>Searching projects</span>
                </div>

                {searchStep >= 1 && (
                  <div className="flex items-center gap-2 text-xs">
                    <BookOpen className="w-3.5 h-3.5 text-[var(--ink-muted)]" />
                    <span>Reading each project</span>
                  </div>
                )}

                {searchStep >= 2 && (
                  <div className="flex items-center gap-2 text-xs">
                    <Briefcase className="w-3.5 h-3.5 text-[var(--ink)] font-medium" />
                    <span>Found {roles.length} {roles.length === 1 ? "project" : "projects"}</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-xs font-mono text-[var(--ink-muted)]">
              <button
                type="button"
                onClick={() => setIsRolesOpen((p) => !p)}
                className="flex items-center gap-1 hover:text-[var(--ink)] transition-colors cursor-pointer select-none"
              >
                {isRolesOpen ? (
                  <ChevronDown className="w-3.5 h-3.5" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5" />
                )}
                <span>Found {roles.length} {roles.length === 1 ? "project" : "projects"}</span>
              </button>
            </div>
          )}

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.1 }}
            className="text-sm text-[var(--ink)] leading-relaxed"
          >
            A look at what I’ve built and designed. Explore each project to see the features, architecture, and problem-solving along the way.
          </motion.p>
        </div>

        {/* Horizontal Carousel Track (Full-bleed right, aligned left) */}
        <AnimatePresence initial={false}>
          {isRolesOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
              className="w-full overflow-hidden"
            >
              <div
                ref={rolesTrackRef}
                style={carouselGutterStyle}
                className="flex gap-5 overflow-x-auto no-scrollbar pb-5 pt-1.5 select-none"
              >
                {roles.map((role) => (
                  <div
                    key={role.id}
                    className="flex-shrink-0 w-[320px] sm:w-[540px] flex flex-col justify-between"
                  >
                    {/* Role Card */}
                    <Card className="h-full border border-[var(--surface-border)] hover:border-[var(--ink-muted)] bg-[var(--surface)]/90 rounded-2xl p-6 sm:p-7 space-y-4 transition-all hover:-translate-y-1 shadow-xs hover:shadow-md">
                      {/* Date & Title */}
                      <div className="space-y-1">
                        <span className="text-[11px] font-mono tracking-wider uppercase text-[var(--ink-subtle)]">
                          {role.dateRange}
                        </span>
                        <h3 className="text-lg sm:text-xl font-bold text-[var(--ink)] leading-snug">
                          {role.company}
                        </h3>
                        <p className="text-xs sm:text-sm text-[var(--ink-muted)]">
                          {role.role}
                        </p>
                      </div>

                      {/* Continuous vertical timeline connector line */}
                      {role.bullets && role.bullets.length > 0 && (
                        <div className="relative pl-4 space-y-3.5 pt-2">
                          <div className="absolute left-[5px] top-[14px] bottom-[14px] w-[1px] bg-[var(--surface-border)]" />

                          {role.bullets.map((bullet, bIdx) => (
                            <div key={bIdx} className="relative flex items-start gap-3">
                              <span className="w-2 h-2 rounded-full border border-[var(--ink-subtle)] bg-[var(--surface)] mt-1.5 flex-shrink-0 z-10" />
                              <span className="text-xs sm:text-[13px] text-[var(--ink-muted)] leading-relaxed select-text">
                                {bullet}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Horizontally scrollable project screenshots + full-screen lightbox */}
                      {role.screenshots && role.screenshots.length > 0 && (
                        <ProjectScreenshots
                          projectName={role.shortName || role.company}
                          screenshots={role.screenshots}
                        />
                      )}
                    </Card>

                    {/* Caption text below card */}
                    <p className="text-[11px] text-[var(--ink-subtle)] font-mono mt-3 px-1 leading-normal">
                      <strong className="text-[var(--ink)] font-semibold mr-1.5">
                        {role.shortName || role.company}
                      </strong>
                      <span>{role.caption}</span>
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* =====================================================================
          SECTION 2: CERTIFICATES (Full-Bleed Horizontal Track)
          ===================================================================== */}
      <section className="space-y-3.5 pt-4 w-full">
        {/* Reasoning Header & Subtitle (Centered Column) */}
        <div className="max-w-2xl mx-auto px-4 sm:px-6 w-full space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-mono text-[var(--ink-muted)]">
            <button
              type="button"
              onClick={() => setIsHackathonsOpen((p) => !p)}
              className="flex items-center gap-1 hover:text-[var(--ink)] transition-colors cursor-pointer select-none"
            >
              {isHackathonsOpen ? (
                <ChevronDown className="w-3.5 h-3.5" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" />
              )}
              <span>Found {hackathons.length} {hackathons.length === 1 ? "certificate" : "certificates"}</span>
            </button>
          </div>

          <p className="text-sm text-[var(--ink)] leading-relaxed">
            Verified credentials, technical proficiencies, and industry certifications.
          </p>
        </div>

        {/* Horizontal Certificate Carousel Track */}
        <AnimatePresence initial={false}>
          {isHackathonsOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
              className="w-full overflow-hidden"
            >
              <div
                ref={hackTrackRef}
                style={carouselGutterStyle}
                className="flex gap-5 overflow-x-auto no-scrollbar pb-5 pt-1.5 select-none"
              >
                {hackathons.map((hack, index) => (
                  <div
                    key={hack.id}
                    className="flex-shrink-0 w-[300px] sm:w-[420px] flex flex-col justify-between"
                  >
                    {/* Certificate Card */}
                    <Card className="h-full border border-[var(--surface-border)] hover:border-[var(--ink-muted)] bg-[var(--surface)]/90 rounded-2xl p-5 sm:p-6 space-y-3.5 transition-all hover:-translate-y-1 shadow-xs hover:shadow-md">
                      {/* Top Header: Badge Icon on left, Date on right */}
                      <div className="flex items-center justify-between text-xs text-[var(--ink-subtle)] font-mono">
                        <div className="p-1 rounded-md bg-[var(--background)] border border-[var(--surface-border)] flex items-center justify-center">
                          {hack.badgeIcon === "certificate" ? (
                            <Award className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400" />
                          ) : hack.badgeIcon === "star" ? (
                            <Star className="w-3.5 h-3.5 fill-teal-500 text-teal-600 dark:text-teal-400" />
                          ) : hack.badgeIcon === "trophy" ? (
                            <Trophy className="w-3.5 h-3.5 fill-amber-500 text-amber-600" />
                          ) : (
                            <Medal className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                          )}
                        </div>
                        <span className="uppercase tracking-wider">{hack.date}</span>
                      </div>

                      {/* Certificate Title & Issuer */}
                      <div className="space-y-1">
                        <h4 className="text-base sm:text-lg font-bold text-[var(--ink)] leading-snug">
                          {hack.title}
                        </h4>

                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-xs font-semibold text-[var(--ink)]">
                            {hack.award}
                          </p>
                          {hack.badgeText && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-teal-100 dark:bg-teal-900/60 text-teal-800 dark:text-teal-200 font-bold tracking-wider">
                              {hack.badgeText}
                            </span>
                          )}
                        </div>

                        <p className="text-[11px] text-[var(--ink-subtle)] font-mono">
                          {hack.organizer}
                        </p>
                      </div>

                      {/* Certificate Picture Container */}
                      <div className="w-full h-44 sm:h-52 rounded-xl bg-white dark:bg-stone-900 border border-[var(--surface-border)] relative overflow-hidden flex items-center justify-center group shadow-2xs">
                        {hack.imageUrl ? (
                          <a
                            href={hack.imageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full h-full flex items-center justify-center p-2 relative"
                            title="Click to view full certificate"
                          >
                            <img
                              src={hack.imageUrl}
                              alt={hack.title}
                              className="w-full h-full object-contain rounded-lg transition-transform duration-300 group-hover:scale-[1.02]"
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 transition-colors flex items-center justify-center pointer-events-none">
                              <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[11px] font-mono bg-stone-900/85 text-white px-2.5 py-1 rounded-full shadow-xs">
                                View full certificate ↗
                              </span>
                            </div>
                          </a>
                        ) : (
                          <div className="relative z-10 text-center space-y-1">
                            <span className="text-xl">📜</span>
                            <p className="text-xs font-mono font-medium text-[var(--ink-muted)]">
                              Certificate Photo
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Caption & Verification Links */}
                      <div className="space-y-2 pt-1">
                        <p className="text-xs text-[var(--ink-muted)] leading-relaxed select-text">
                          {hack.caption}
                        </p>

                        <div className="flex items-center gap-3 pt-1 flex-wrap">
                          {hack.externalLinkText && (
                            <a
                              href={hack.externalUrl || "#"}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--ink)] hover:underline cursor-pointer"
                            >
                              <span>{hack.externalLinkText}</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                          {hack.verificationCode && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[var(--ink-subtle)]">
                              <span>Code:</span>
                              <code className="text-[var(--ink)] font-semibold select-all">
                                {hack.verificationCode}
                              </code>
                            </span>
                          )}
                        </div>
                      </div>
                    </Card>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* =====================================================================
          SECTION 3: EDUCATION & SOCIAL LINKS (Centered Column)
          ===================================================================== */}
      <section className="max-w-2xl mx-auto px-4 sm:px-6 w-full space-y-4 pt-4">
        {/* Reasoning Header */}
        <div className="flex items-center gap-1.5 text-xs font-mono text-[var(--ink-muted)]">
          <button
            type="button"
            onClick={() => setIsEducationOpen((p) => !p)}
            className="flex items-center gap-1 hover:text-[var(--ink)] transition-colors cursor-pointer select-none"
          >
            {isEducationOpen ? (
              <ChevronDown className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
            <span>Found education and links</span>
          </button>
        </div>

        <AnimatePresence initial={false}>
          {isEducationOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="space-y-5 overflow-hidden pl-1"
            >
              {/* Education details */}
              <div className="flex items-start gap-3">
                <GraduationCap className="w-5 h-5 text-[var(--ink-muted)] mt-0.5 flex-shrink-0" />
                <div className="space-y-0.5">
                  <h4 className="text-sm font-semibold text-[var(--ink)]">
                    {education.degree}
                  </h4>
                  <p className="text-xs text-[var(--ink-muted)] font-mono">
                    {education.school} · {education.year}
                  </p>
                </div>
              </div>

              {/* Social & Contact Links */}
              <div className="flex items-center gap-3 text-[var(--ink-muted)] pt-1">
                {/* Link Indicator */}
                <span className="p-1 text-[var(--ink-subtle)]" title="Links">
                  <LinkIcon className="w-4 h-4" />
                </span>

                {/* GitHub */}
                <a
                  href={PORTFOLIO_CONFIG.contact.github || "https://github.com/hansencoder"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 rounded-sm hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] transition-colors"
                  aria-label="GitHub"
                  title="GitHub"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                  </svg>
                </a>

                {/* LinkedIn */}
                <a
                  href={PORTFOLIO_CONFIG.contact.linkedIn}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 rounded-sm hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] transition-colors"
                  aria-label="LinkedIn"
                  title="LinkedIn"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                  </svg>
                </a>

                {/* Facebook */}
                <a
                  href={PORTFOLIO_CONFIG.contact.facebook || "https://www.facebook.com/h4n.zf/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 rounded-sm hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] transition-colors"
                  aria-label="Facebook"
                  title="Facebook"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.374 14.5 5 15.667 5H18V0h-3.808C10.597 0 9 1.583 9 4.615V8z" />
                  </svg>
                </a>

                {/* Instagram */}
                <a
                  href={PORTFOLIO_CONFIG.contact.instagram || "https://www.instagram.com/dclimuel/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1 rounded-sm hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] transition-colors"
                  aria-label="Instagram"
                  title="Instagram"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>

                {/* Email */}
                <a
                  href={`mailto:${PORTFOLIO_CONFIG.contact.email}`}
                  className="p-1 rounded-sm hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] transition-colors"
                  aria-label="Email"
                  title={PORTFOLIO_CONFIG.contact.email}
                >
                  <Mail className="w-4 h-4" />
                </a>
              </div>

              {/* Download Resume Button */}
              <div className="pt-2">
                <a
                  href={PORTFOLIO_CONFIG.contact.resumeUrl || "/resume.pdf"}
                  download
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[var(--surface-border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] text-xs font-mono text-[var(--ink)] transition-colors cursor-pointer shadow-2xs select-none"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download resume</span>
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
      </motion.div>
    </div>
  );
}
