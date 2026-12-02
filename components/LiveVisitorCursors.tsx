"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export interface VisitorAgentProfile {
  id: string;
  name: string;
  countryCode: string;
  city: string;
  color: string;
  activeCursor: boolean;
  defaultActivity: string;
}

export const LIVE_VISITOR_PROFILES: VisitorAgentProfile[] = [
  {
    id: "v-coral",
    name: "Coral Kuwago",
    countryCode: "PH",
    city: "Manila",
    color: "#f43f5e", // rose-500
    activeCursor: true,
    defaultActivity: "Exploring intro",
  },
  {
    id: "v-jade",
    name: "Jade Fox",
    countryCode: "US",
    city: "California",
    color: "#10b981", // emerald-500
    activeCursor: true,
    defaultActivity: "Checking visitor map",
  },
  {
    id: "v-indigo",
    name: "Indigo Crane",
    countryCode: "JP",
    city: "Tokyo",
    color: "#6366f1", // indigo-500
    activeCursor: true,
    defaultActivity: "Reading bio",
  },
  {
    id: "v-amber",
    name: "Amber Otter",
    countryCode: "SG",
    city: "Singapore",
    color: "#f59e0b", // amber-500
    activeCursor: true,
    defaultActivity: "Viewing projects",
  },
  {
    id: "v-sky",
    name: "Sky Owl",
    countryCode: "GB",
    city: "London",
    color: "#0ea5e9", // sky-500
    activeCursor: true,
    defaultActivity: "Browsing portfolio",
  },
  {
    id: "v-violet",
    name: "Violet Koala",
    countryCode: "AU",
    city: "Sydney",
    color: "#8b5cf6", // violet-500
    activeCursor: true,
    defaultActivity: "Looking around",
  },
  {
    id: "v-teal",
    name: "Teal Lynx",
    countryCode: "DE",
    city: "Berlin",
    color: "#14b8a6", // teal-500
    activeCursor: false,
    defaultActivity: "Reading quietly",
  },
  {
    id: "v-pink",
    name: "Berry Panda",
    countryCode: "CA",
    city: "Toronto",
    color: "#ec4899", // pink-500
    activeCursor: false,
    defaultActivity: "Checking certificates",
  },
  {
    id: "v-orange",
    name: "Sunbeam Fin",
    countryCode: "KR",
    city: "Seoul",
    color: "#f97316", // orange-500
    activeCursor: false,
    defaultActivity: "Viewing map",
  },
  {
    id: "v-cyan",
    name: "Mist Dolphin",
    countryCode: "NL",
    city: "Amsterdam",
    color: "#06b6d4", // cyan-500
    activeCursor: false,
    defaultActivity: "Reading Linaraya",
  },
  {
    id: "v-lime",
    name: "Moss Sparrow",
    countryCode: "PH",
    city: "Cebu",
    color: "#84cc16", // lime-500
    activeCursor: false,
    defaultActivity: "Just arrived",
  },
];

const ACTIVE_VISITOR_AGENTS = LIVE_VISITOR_PROFILES.filter((p) => p.activeCursor);

const GENERAL_REACTIONS = [
  "clean UI ✨",
  "nice portfolio!",
  "👋 hi!",
  "love the vibe",
  "smooth!",
  "cool details",
];

const CONTEXT_REACTIONS: Record<string, string[]> = {
  map: ["cool map! 🗺️", "global reach 🌍", "love this map"],
  avatar: ["kumusta! 👋", "nice portrait!", "hi Hans!"],
  project: ["checking Linaraya", "awesome capstone!", "nice project 👀"],
  input: ["asking a question...", "show me your work 👀"],
  theme: ["trying dark mode 🌙", "love the transition!"],
};

interface ClickRipple {
  id: string;
  x: number; // document X
  y: number; // document Y
  color: string;
}

interface CursorMotionState {
  id: string;
  /** Document coordinates (anchored to page content, not sticky to viewport) */
  x: number;
  y: number;
  startX: number;
  startY: number;
  ctrlX: number;
  ctrlY: number;
  targetX: number;
  targetY: number;
  startTime: number;
  duration: number;
  phase: "moving" | "hovering";
  hoverUntil: number;
  hasClickedThisStop: boolean;
  clickAt: number;
  /** True ONLY when targeting a real clickable UI element (never whitespace) */
  isClickableTarget: boolean;
  contextHint: string;
  swaySeed: number;
  /** Presence lifecycle so visitors appear and disappear 1 by 1 */
  isPresent: boolean;
  leaveAt: number;
  rejoinAt: number;
}

export interface LiveVisitorCursorsProps {
  enabled: boolean;
  activeView: "home" | "experience";
  onActivityUpdate?: (activities: Record<string, string>) => void;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isInteractiveElement(el: HTMLElement): boolean {
  const tag = el.tagName.toLowerCase();
  if (tag === "button" || tag === "a" || tag === "input") return true;
  if (el.getAttribute("role") === "button") return true;
  if (el.classList.contains("cursor-pointer")) return true;
  return Boolean(el.closest("button, a, [role='button']"));
}

export function LiveVisitorCursors({
  enabled,
  activeView,
  onActivityUpdate,
}: LiveVisitorCursorsProps) {
  const activeAgents = ACTIVE_VISITOR_AGENTS;

  const worldLayerRef = useRef<HTMLDivElement | null>(null);
  const cursorElRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const statesRef = useRef<CursorMotionState[]>([]);
  const userPointerDocRef = useRef<{ x: number; y: number }>({ x: -9999, y: -9999 });
  const lastBubbleTimeRef = useRef<number>(0);
  const lastPresenceChangeRef = useRef<number>(0);

  const [presentIds, setPresentIds] = useState<Record<string, boolean>>({});
  const [movingIds, setMovingIds] = useState<Record<string, boolean>>({});
  const [pressingIds, setPressingIds] = useState<Record<string, boolean>>({});
  const [bubbles, setBubbles] = useState<Record<string, string | null>>({});
  const [ripples, setRipples] = useState<ClickRipple[]>([]);
  const [isReducedMotion, setIsReducedMotion] = useState<boolean>(false);

  // Detect prefers-reduced-motion
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setIsReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Track user's real pointer in document coordinates
  useEffect(() => {
    if (!enabled || isReducedMotion) return;

    const onPointerMove = (e: PointerEvent) => {
      userPointerDocRef.current = {
        x: e.clientX + window.scrollX,
        y: e.clientY + window.scrollY,
      };
    };

    const onPointerDown = (e: PointerEvent) => {
      const clickDocX = e.clientX + window.scrollX;
      const clickDocY = e.clientY + window.scrollY;
      const now = performance.now();
      if (now - lastBubbleTimeRef.current < 4500) return;

      // If a visible, hovering AI cursor is nearby when the user clicks, it waves
      const nearby = statesRef.current.find((st) => {
        if (!st.isPresent || st.phase === "moving") return false;
        const dist = Math.hypot(st.x - clickDocX, st.y - clickDocY);
        return dist < 210 && dist > 30;
      });

      if (nearby && Math.random() < 0.45) {
        lastBubbleTimeRef.current = now;
        const waveText = pickRandom(["👋", "hey!", "👀"]);
        setBubbles((prev) => ({ ...prev, [nearby.id]: waveText }));
        setTimeout(() => {
          setBubbles((prev) =>
            prev[nearby.id] === waveText ? { ...prev, [nearby.id]: null } : prev
          );
        }, 2000);
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [enabled, isReducedMotion]);

  // Core 60fps AI cursor simulation engine (anchored to document coordinates)
  useEffect(() => {
    if (!enabled || isReducedMotion) {
      setRipples([]);
      setBubbles({});
      setPressingIds({});
      setPresentIds({});
      setMovingIds({});
      return;
    }

    const syncWorldLayer = () => {
      const layer = worldLayerRef.current;
      if (layer) {
        layer.style.transform = `translate3d(${-window.scrollX}px, ${-window.scrollY}px, 0)`;
      }
    };
    syncWorldLayer();
    window.addEventListener("scroll", syncWorldLayer, { passive: true });

    const getDocumentBounds = () => {
      const docW = Math.max(document.documentElement.scrollWidth, window.innerWidth);
      const docH = Math.max(document.documentElement.scrollHeight, window.innerHeight);
      return { docW, docH };
    };

    const getElementCandidates = (interactiveOnly: boolean) => {
      const selector = interactiveOnly
        ? "button, a, input, [role='button']"
        : "h1, h2, h3, h4, p, button, a, canvas, form, input, [data-cursor-target]";

      const { docW, docH } = getDocumentBounds();
      return Array.from(document.querySelectorAll<HTMLElement>(selector)).filter((el) => {
        if (el.closest("[data-ai-cursors]")) return false;
        // Skip tiny hidden or fixed utility buttons from being spammed
        if (el.closest(".fixed")) return false;
        const rect = el.getBoundingClientRect();
        if (rect.width < 18 || rect.height < 14) return false;
        const docTop = rect.top + window.scrollY;
        const docLeft = rect.left + window.scrollX;
        return (
          docTop >= 36 &&
          docTop + rect.height <= docH - 24 &&
          docLeft >= 12 &&
          docLeft + rect.width <= docW - 12
        );
      });
    };

    const pickRandomSpawnPoint = (): { x: number; y: number } => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const { docW, docH } = getDocumentBounds();

      // 50% chance: start right near a random page element (feels like a visitor already reading)
      if (Math.random() < 0.5) {
        const els = getElementCandidates(false);
        if (els.length > 0) {
          const el = pickRandom(els);
          const rect = el.getBoundingClientRect();
          return {
            x: clamp(
              rect.left + window.scrollX + rect.width * (0.15 + Math.random() * 0.7),
              28,
              docW - 48
            ),
            y: clamp(
              rect.top + window.scrollY + rect.height * (0.15 + Math.random() * 0.7),
              36,
              docH - 48
            ),
          };
        }
      }

      // 50% chance: completely random spot within the current visible document window
      return {
        x: clamp(
          window.scrollX + vw * (0.08 + Math.random() * 0.84),
          28,
          docW - 48
        ),
        y: clamp(
          window.scrollY + vh * (0.08 + Math.random() * 0.84),
          36,
          docH - 48
        ),
      };
    };

    const pickTarget = (
      currentX: number,
      currentY: number
    ): {
      x: number;
      y: number;
      isClickableTarget: boolean;
      contextHint: string;
      activityLabel: string;
    } => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const { docW, docH } = getDocumentBounds();
      const padX = Math.min(72, vw * 0.06);

      const roll = Math.random();

      // 45% chance: pick a real clickable/interactive UI element (the ONLY targets cursors click!)
      if (roll < 0.45) {
        const interactive = getElementCandidates(true);
        if (interactive.length > 0) {
          const el = pickRandom(interactive);
          const rect = el.getBoundingClientRect();
          const tx = clamp(
            rect.left + window.scrollX + rect.width * (0.25 + Math.random() * 0.5),
            padX,
            docW - padX
          );
          const ty = clamp(
            rect.top + window.scrollY + rect.height * (0.25 + Math.random() * 0.5),
            36,
            docH - 36
          );

          const aria = (el.getAttribute("aria-label") || el.title || el.textContent || "").toLowerCase();
          let contextHint = "general";
          let activityLabel = activeView === "experience" ? "Exploring projects" : "Exploring page";

          if (aria.includes("portrait")) {
            contextHint = "avatar";
            activityLabel = "Clicking portrait";
          } else if (aria.includes("send") || aria.includes("work") || el.tagName.toLowerCase() === "input") {
            contextHint = "input";
            activityLabel = "Hovering chat bar";
          } else if (aria.includes("linaraya") || aria.includes("certificate") || aria.includes("verify")) {
            contextHint = "project";
            activityLabel = "Checking details";
          } else if (aria.includes("neust")) {
            contextHint = "general";
            activityLabel = "Reading bio";
          }

          return {
            x: tx,
            y: ty,
            isClickableTarget: isInteractiveElement(el),
            contextHint,
            activityLabel,
          };
        }
      }

      // 35% chance: pick a readable/visual content element (hover & read only, NO click)
      if (roll < 0.8) {
        const contentEls = getElementCandidates(false).filter((el) => !isInteractiveElement(el));
        if (contentEls.length > 0) {
          const el = pickRandom(contentEls);
          const rect = el.getBoundingClientRect();
          const tx = clamp(
            rect.left + window.scrollX + rect.width * (0.2 + Math.random() * 0.6),
            padX,
            docW - padX
          );
          const ty = clamp(
            rect.top + window.scrollY + rect.height * (0.2 + Math.random() * 0.6),
            36,
            docH - 36
          );

          const tag = el.tagName.toLowerCase();
          let contextHint = "general";
          let activityLabel = activeView === "experience" ? "Reading projects" : "Reading bio";

          if (tag === "canvas") {
            contextHint = "map";
            activityLabel = "Viewing visitor map";
          } else if (tag === "h3" || tag === "h4" || activeView === "experience") {
            contextHint = "project";
            activityLabel = "Exploring projects";
          }

          return {
            x: tx,
            y: ty,
            isClickableTarget: false,
            contextHint,
            activityLabel,
          };
        }
      }

      // 20% chance: natural roam across the document (NEVER clicks in white space)
      let rx = clamp(
        window.scrollX + vw * (0.1 + Math.random() * 0.8),
        padX,
        docW - padX
      );
      let ry = clamp(
        window.scrollY + vh * (0.1 + Math.random() * 0.8),
        48,
        docH - 48
      );

      if (Math.hypot(rx - currentX, ry - currentY) < 90) {
        rx = clamp(window.scrollX + vw - (rx - window.scrollX), padX, docW - padX);
        ry = clamp(window.scrollY + vh - (ry - window.scrollY), 48, docH - 48);
      }

      return {
        x: rx,
        y: ry,
        isClickableTarget: false,
        contextHint: "general",
        activityLabel: "Browsing page",
      };
    };

    const scheduleMove = (
      state: CursorMotionState,
      now: number,
      activitiesAccum?: Record<string, string>,
      movingAccum?: Record<string, boolean>
    ) => {
      const target = pickTarget(state.x, state.y);
      const dx = target.x - state.x;
      const dy = target.y - state.y;
      const dist = Math.hypot(dx, dy);
      const { docW, docH } = getDocumentBounds();

      // Smooth organic quadratic Bezier arc
      const midX = (state.x + target.x) / 2;
      const midY = (state.y + target.y) / 2;
      const curveSign = Math.random() < 0.5 ? 1 : -1;
      const curveMag = dist * (0.14 + Math.random() * 0.22) * curveSign;
      const nx = dist > 1 ? -dy / dist : 0;
      const ny = dist > 1 ? dx / dist : 0;

      state.startX = state.x;
      state.startY = state.y;
      state.targetX = target.x;
      state.targetY = target.y;
      state.ctrlX = clamp(midX + nx * curveMag, 20, docW - 20);
      state.ctrlY = clamp(midY + ny * curveMag, 20, docH - 20);
      state.startTime = now;
      state.duration = clamp(dist * 2.0 + 380 + Math.random() * 480, 750, 2300);
      state.phase = "moving";
      state.hasClickedThisStop = false;
      state.isClickableTarget = target.isClickableTarget;
      state.contextHint = target.contextHint;

      if (activitiesAccum) {
        activitiesAccum[state.id] = target.activityLabel;
      }
      if (movingAccum) {
        movingAccum[state.id] = true;
      }
    };

    // Start with 1 random cursor on load; pop up another random visitor every 30 seconds
    const SPAWN_INTERVAL_MS = 30000;
    const nowInit = performance.now();
    const shuffledIds = shuffle(activeAgents.map((a) => a.id));
    const initialVisitorId = shuffledIds[0];
    let nextSpawnAt = nowInit + SPAWN_INTERVAL_MS;

    const initialActivities: Record<string, string> = {};
    const initialPresentMap: Record<string, boolean> = {};
    const initialMovingMap: Record<string, boolean> = {};

    statesRef.current = activeAgents.map((agent) => {
      const startsPresent = agent.id === initialVisitorId;
      const spawn = pickRandomSpawnPoint();

      const st: CursorMotionState = {
        id: agent.id,
        x: spawn.x,
        y: spawn.y,
        startX: spawn.x,
        startY: spawn.y,
        ctrlX: spawn.x,
        ctrlY: spawn.y,
        targetX: spawn.x,
        targetY: spawn.y,
        startTime: nowInit,
        duration: 1200,
        phase: "hovering",
        hoverUntil: nowInit + 700 + Math.random() * 1400,
        hasClickedThisStop: true,
        clickAt: Number.POSITIVE_INFINITY,
        isClickableTarget: false,
        contextHint: "general",
        swaySeed: Math.random() * Math.PI * 2,
        isPresent: startsPresent,
        // Stays until after the 30s visitor pops up, then gently fades out 1 by 1
        leaveAt: startsPresent ? nowInit + 42000 + Math.random() * 12000 : Number.POSITIVE_INFINITY,
        rejoinAt: Number.POSITIVE_INFINITY,
      };

      initialActivities[agent.id] = startsPresent ? agent.defaultActivity : "Reading quietly";
      initialPresentMap[agent.id] = startsPresent;
      initialMovingMap[agent.id] = false;

      const el = cursorElRefs.current[agent.id];
      if (el) {
        el.style.transform = `translate3d(${spawn.x.toFixed(1)}px, ${spawn.y.toFixed(1)}px, 0)`;
      }

      return st;
    });

    setPresentIds(initialPresentMap);
    setMovingIds(initialMovingMap);
    onActivityUpdate?.(initialActivities);

    let rafId = 0;
    const activeTimeouts: number[] = [];

    const triggerSimulatedClick = (state: CursorMotionState, color: string) => {
      // Press scale feedback
      setPressingIds((prev) => ({ ...prev, [state.id]: true }));
      const tPress = window.setTimeout(() => {
        setPressingIds((prev) => ({ ...prev, [state.id]: false }));
      }, 150);
      activeTimeouts.push(tPress);

      // Colored ripple ring anchored in document coordinates at exact cursor tip
      const rippleId = `${state.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setRipples((prev) => [
        ...prev.slice(-10),
        { id: rippleId, x: state.x, y: state.y, color },
      ]);
      const tRipple = window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== rippleId));
      }, 700);
      activeTimeouts.push(tRipple);

      // Occasional contextual reaction bubble
      const now = performance.now();
      if (now - lastBubbleTimeRef.current > 5500 && Math.random() < 0.36) {
        lastBubbleTimeRef.current = now;
        const pool = CONTEXT_REACTIONS[state.contextHint] || GENERAL_REACTIONS;
        const message = pickRandom(pool);

        setBubbles((prev) => ({ ...prev, [state.id]: message }));
        const tBubble = window.setTimeout(() => {
          setBubbles((prev) =>
            prev[state.id] === message ? { ...prev, [state.id]: null } : prev
          );
        }, 2300);
        activeTimeouts.push(tBubble);
      }
    };

    const tick = (now: number) => {
      syncWorldLayer();

      const updatedActivities: Record<string, string> = {};
      const updatedMoving: Record<string, boolean> = {};
      const updatedPresent: Record<string, boolean> = {};
      let hasActivityChange = false;
      let hasMovingChange = false;
      let hasPresentChange = false;

      // Pop up 1 new random visitor every 30 seconds at a random place on the page
      if (now >= nextSpawnAt) {
        const absentPool = statesRef.current.filter((item) => !item.isPresent);
        if (absentPool.length > 0) {
          const newcomer = pickRandom(absentPool);
          const spawn = pickRandomSpawnPoint();
          newcomer.x = spawn.x;
          newcomer.y = spawn.y;
          newcomer.startX = spawn.x;
          newcomer.startY = spawn.y;
          newcomer.targetX = spawn.x;
          newcomer.targetY = spawn.y;
          newcomer.phase = "hovering";
          newcomer.hoverUntil = now + 800 + Math.random() * 1400;
          newcomer.hasClickedThisStop = true;
          newcomer.isClickableTarget = false;
          newcomer.isPresent = true;
          newcomer.leaveAt = now + 42000 + Math.random() * 14000;
          newcomer.rejoinAt = Number.POSITIVE_INFINITY;

          lastPresenceChangeRef.current = now;
          updatedPresent[newcomer.id] = true;
          updatedMoving[newcomer.id] = false;
          updatedActivities[newcomer.id] = "Just arrived";
          hasPresentChange = true;
          hasMovingChange = true;
          hasActivityChange = true;

          const el = cursorElRefs.current[newcomer.id];
          if (el) {
            el.style.transform = `translate3d(${newcomer.x.toFixed(1)}px, ${newcomer.y.toFixed(1)}px, 0)`;
          }
        }
        nextSpawnAt = now + SPAWN_INTERVAL_MS;
      }

      const currentPresentCount = statesRef.current.reduce(
        (acc, item) => acc + (item.isPresent ? 1 : 0),
        0
      );

      for (let i = 0; i < statesRef.current.length; i++) {
        const st = statesRef.current[i];
        const agent = activeAgents[i];
        if (!agent || !st.isPresent) continue;

        // Handle present visitor disappearing 1 by 1 (only while paused, keeping at least 1 active)
        if (
          st.phase === "hovering" &&
          now >= st.leaveAt &&
          currentPresentCount > 1 &&
          now - lastPresenceChangeRef.current > 3200
        ) {
          st.isPresent = false;
          st.leaveAt = Number.POSITIVE_INFINITY;
          lastPresenceChangeRef.current = now;

          updatedPresent[st.id] = false;
          updatedMoving[st.id] = false;
          updatedActivities[st.id] = "Reading quietly";
          hasPresentChange = true;
          hasMovingChange = true;
          hasActivityChange = true;

          setBubbles((prev) => (prev[st.id] ? { ...prev, [st.id]: null } : prev));
          continue;
        }

        // 3. Motion & hover state machine
        if (st.phase === "moving") {
          const rawT = (now - st.startTime) / st.duration;
          if (rawT >= 1) {
            st.x = st.targetX;
            st.y = st.targetY;
            st.phase = "hovering";
            const hoverDuration = 1200 + Math.random() * 2300;
            st.hoverUntil = now + hoverDuration;
            st.hasClickedThisStop = false;

            // ONLY schedule a simulated click if we landed on an interactive element (never whitespace!)
            st.clickAt =
              st.isClickableTarget && Math.random() < 0.72
                ? now + 200 + Math.random() * 340
                : Number.POSITIVE_INFINITY;

            updatedMoving[st.id] = false;
            hasMovingChange = true;
          } else if (rawT > 0) {
            const t = easeInOutCubic(rawT);
            const inv = 1 - t;
            st.x = inv * inv * st.startX + 2 * inv * t * st.ctrlX + t * t * st.targetX;
            st.y = inv * inv * st.startY + 2 * inv * t * st.ctrlY + t * t * st.targetY;
          }
        } else {
          // Hovering phase: subtle human hand micro-sway
          const driftX = Math.sin(now * 0.0022 + st.swaySeed) * 1.5;
          const driftY = Math.cos(now * 0.0018 + st.swaySeed) * 1.5;
          st.x = st.targetX + driftX;
          st.y = st.targetY + driftY;

          // Trigger click ONLY on real clickable targets
          if (!st.hasClickedThisStop && st.isClickableTarget && now >= st.clickAt) {
            st.hasClickedThisStop = true;
            triggerSimulatedClick(st, agent.color);
          }

          // Politely move out of the way if real user's pointer hovers directly over this AI cursor
          const distToUser = Math.hypot(
            st.x - userPointerDocRef.current.x,
            st.y - userPointerDocRef.current.y
          );
          if (distToUser < 52 || now >= st.hoverUntil) {
            // Clear any bubble when cursor begins moving
            setBubbles((prev) => (prev[st.id] ? { ...prev, [st.id]: null } : prev));
            scheduleMove(st, now, updatedActivities, updatedMoving);
            hasActivityChange = true;
            hasMovingChange = true;
          }
        }

        const el = cursorElRefs.current[st.id];
        if (el) {
          el.style.transform = `translate3d(${st.x.toFixed(1)}px, ${st.y.toFixed(1)}px, 0)`;
        }
      }

      if (hasPresentChange) {
        setPresentIds((prev) => ({ ...prev, ...updatedPresent }));
      }
      if (hasMovingChange) {
        setMovingIds((prev) => ({ ...prev, ...updatedMoving }));
      }
      if (hasActivityChange && onActivityUpdate) {
        onActivityUpdate(updatedActivities);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", syncWorldLayer);
      activeTimeouts.forEach((id) => clearTimeout(id));
    };
    // Re-target cleanly when toggling enabled state or switching pages
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, isReducedMotion, activeView]);

  if (!enabled || isReducedMotion) return null;

  return (
    <div
      data-ai-cursors="true"
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-40 overflow-hidden select-none"
    >
      {/* Document-anchored world layer: scrolls naturally with page content (NOT sticky) */}
      <div
        ref={worldLayerRef}
        style={{ willChange: "transform" }}
        className="absolute top-0 left-0 w-0 h-0 pointer-events-none"
      >
        {/* Click Ripple Rings (only on clickable elements) */}
        <AnimatePresence>
          {ripples.map((ripple) => (
            <motion.span
              key={ripple.id}
              initial={{ scale: 0.25, opacity: 0.85 }}
              animate={{ scale: 2.3, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              style={{
                left: ripple.x,
                top: ripple.y,
                borderColor: ripple.color,
                backgroundColor: `${ripple.color}22`,
              }}
              className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-2 pointer-events-none"
            />
          ))}
        </AnimatePresence>

        {/* AI Visitor Cursors */}
        {activeAgents.map((agent) => {
          const isPresent = Boolean(presentIds[agent.id]);
          const isMoving = Boolean(movingIds[agent.id]);
          const isPressing = Boolean(pressingIds[agent.id]);
          const bubbleText = bubbles[agent.id];

          return (
            <div
              key={agent.id}
              ref={(el) => {
                cursorElRefs.current[agent.id] = el;
              }}
              style={{
                transform: "translate3d(-200px, -200px, 0)",
                willChange: "transform",
              }}
              className="absolute top-0 left-0 pointer-events-none"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.7 }}
                animate={{
                  opacity: isPresent ? 0.92 : 0,
                  scale: !isPresent ? 0.65 : isPressing ? 0.82 : 1,
                }}
                transition={{
                  opacity: { duration: 0.45, ease: "easeInOut" },
                  scale: { duration: isPresent ? 0.14 : 0.4, ease: "easeOut" },
                }}
                className="relative"
              >
                {/* Crisp Multiplayer Cursor Arrow */}
                <svg
                  width="17"
                  height="19"
                  viewBox="0 0 18 20"
                  fill="none"
                  className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.22)]"
                >
                  <path
                    d="M2.2 1.8L15.6 10.6L9.4 11.7L6.5 17.6L2.2 1.8Z"
                    fill={agent.color}
                    stroke="#ffffff"
                    strokeWidth="1.5"
                    strokeLinejoin="round"
                  />
                </svg>

                {/* Colored Persona Name Tag — smoothly hides while moving, reappears on pause */}
                <motion.div
                  initial={false}
                  animate={{
                    opacity: isPresent && !isMoving ? 1 : 0,
                    scale: isPresent && !isMoving ? 1 : 0.86,
                    y: isPresent && !isMoving ? 0 : -2,
                  }}
                  transition={{ duration: 0.18, ease: "easeOut" }}
                  style={{ backgroundColor: agent.color }}
                  className="absolute left-3.5 top-3.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium text-white tracking-tight whitespace-nowrap shadow-xs flex items-center gap-1 origin-top-left"
                >
                  <span className="opacity-80">{agent.countryCode}</span>
                  <span>{agent.name}</span>
                </motion.div>

                {/* Optional Transient Reaction Bubble */}
                <AnimatePresence>
                  {isPresent && !isMoving && bubbleText && (
                    <motion.div
                      initial={{ opacity: 0, y: 4, scale: 0.88 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -3, scale: 0.9 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      style={{
                        borderColor: `${agent.color}66`,
                      }}
                      className="absolute left-3.5 top-9 px-2.5 py-1 rounded-xl rounded-tl-xs bg-white/95 dark:bg-stone-900/95 text-stone-800 dark:text-stone-100 border text-[11px] font-sans font-medium whitespace-nowrap shadow-md backdrop-blur-xs"
                    >
                      {bubbleText}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
