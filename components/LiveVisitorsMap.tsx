"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  WORLD_MAP_COLS,
  WORLD_MAP_ROWS,
  WORLD_MAP_RUNS,
} from "@/data/world-map-dots";

interface VisitorNode {
  id: string;
  name: string;
  country: string;
  col: number;
  row: number;
  accent?: "rose" | "emerald";
}

// Home hub: Philippines (exact dot location on the 145x71 world grid)
const HOME_NODE = {
  label: "PH",
  name: "Nueva Ecija, Philippines",
  col: 118,
  row: 41,
};

// Visitor origins mapped directly onto their real continents on the dotted world grid
const VISITOR_NODES: VisitorNode[] = [
  { id: "v-ca", name: "California", country: "United States", col: 19, row: 29, accent: "rose" },
  { id: "v-ny", name: "New York", country: "United States", col: 35, row: 28, accent: "emerald" },
  { id: "v-ldn", name: "London", country: "United Kingdom", col: 66, row: 23, accent: "emerald" },
  { id: "v-ber", name: "Berlin", country: "Germany", col: 74, row: 22, accent: "emerald" },
  { id: "v-sg", name: "Singapore", country: "Singapore", col: 110, row: 45, accent: "emerald" },
  { id: "v-tyo", name: "Tokyo", country: "Japan", col: 124, row: 30, accent: "emerald" },
  { id: "v-syd", name: "Sydney", country: "Australia", col: 129, row: 59, accent: "emerald" },
];

export interface LiveVisitorsMapProps {
  isVisible?: boolean;
  totalVisitors?: number;
  totalCountries?: number;
}

export function LiveVisitorsMap({
  isVisible = true,
  totalVisitors = 254,
  totalCountries = 15,
}: LiveVisitorsMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredNode, setHoveredNode] = useState<{
    label: string;
    x: number;
    y: number;
  } | null>(null);

  // Store latest computed layout metrics for accurate hover hit-testing & PH label placement
  const layoutRef = useRef<{
    offsetX: number;
    offsetY: number;
    step: number;
    width: number;
    height: number;
  }>({ offsetX: 0, offsetY: 0, step: 4, width: 640, height: 280 });

  const [phPos, setPhPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!isVisible) return;

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Cached offscreen canvas for the 3,583 world silhouette dots (0.2ms/frame blit)
    const offscreen = document.createElement("canvas");
    const offCtx = offscreen.getContext("2d");

    let width = 0;
    let height = 0;
    let dpr = 1;
    let offsetX = 0;
    let offsetY = 0;
    let step = 4;
    let isDark = document.documentElement.classList.contains("dark");

    const gridToPx = (col: number, row: number) => ({
      x: offsetX + col * step,
      y: offsetY + row * step,
    });

    const rebuildMapCache = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(280, Math.round(rect.width));
      height = Math.max(180, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      isDark = document.documentElement.classList.contains("dark");

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      offscreen.width = canvas.width;
      offscreen.height = canvas.height;

      const padX = 8;
      const padY = 10;
      step = Math.min(
        (width - padX * 2) / (WORLD_MAP_COLS - 1),
        (height - padY * 2) / (WORLD_MAP_ROWS - 1)
      );

      const mapW = (WORLD_MAP_COLS - 1) * step;
      const mapH = (WORLD_MAP_ROWS - 1) * step;
      offsetX = (width - mapW) / 2;
      offsetY = (height - mapH) / 2;

      layoutRef.current = { offsetX, offsetY, step, width, height };
      const ph = gridToPx(HOME_NODE.col, HOME_NODE.row);
      setPhPos({ x: ph.x, y: ph.y });

      if (offCtx) {
        offCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        offCtx.clearRect(0, 0, width, height);

        const dotRadius = Math.max(0.95, Math.min(1.65, step * 0.31));
        offCtx.fillStyle = isDark
          ? "rgba(245, 245, 244, 0.72)"
          : "rgba(68, 64, 60, 0.42)";

        offCtx.beginPath();
        for (let i = 0; i < WORLD_MAP_RUNS.length; i++) {
          const [row, startCol, endCol] = WORLD_MAP_RUNS[i];
          const py = offsetY + row * step;
          for (let col = startCol; col <= endCol; col++) {
            const px = offsetX + col * step;
            offCtx.moveTo(px + dotRadius, py);
            offCtx.arc(px, py, dotRadius, 0, Math.PI * 2);
          }
        }
        offCtx.fill();
      }
    };

    rebuildMapCache();

    // Watch container resize
    const resizeObserver = new ResizeObserver(() => {
      rebuildMapCache();
    });
    resizeObserver.observe(container);

    // Watch dark/light mode changes so dot colors update immediately
    const themeObserver = new MutationObserver(() => {
      const nextDark = document.documentElement.classList.contains("dark");
      if (nextDark !== isDark) {
        rebuildMapCache();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    let animationFrameId = 0;
    let t = 0;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Blit pre-rendered crisp dotted world silhouette
      ctx.drawImage(offscreen, 0, 0, width, height);

      const home = gridToPx(HOME_NODE.col, HOME_NODE.row);

      // 2. Draw curved visitor arcs & traveling live pulses
      VISITOR_NODES.forEach((visitor, idx) => {
        const dest = gridToPx(visitor.col, visitor.row);
        const dist = Math.hypot(dest.x - home.x, dest.y - home.y);

        const cpX = (dest.x + home.x) / 2;
        const arcLift = Math.min(68, Math.max(18, dist * 0.26)) + (idx % 3) * 4;
        const cpY = Math.max(10, Math.min(dest.y, home.y) - arcLift);

        const isRose = visitor.accent === "rose";

        // Subtle curved arc
        ctx.beginPath();
        ctx.moveTo(home.x, home.y);
        ctx.quadraticCurveTo(cpX, cpY, dest.x, dest.y);
        ctx.strokeStyle = isRose
          ? isDark
            ? "rgba(244, 63, 94, 0.55)"
            : "rgba(225, 29, 72, 0.42)"
          : isDark
            ? "rgba(168, 162, 158, 0.32)"
            : "rgba(120, 113, 108, 0.34)";
        ctx.lineWidth = 1;
        ctx.stroke();

        // Traveling pulse dot along curve
        const progress = (t * 0.0048 + idx * 0.17) % 1;
        const inv = 1 - progress;
        const px =
          inv * inv * home.x + 2 * inv * progress * cpX + progress * progress * dest.x;
        const py =
          inv * inv * home.y + 2 * inv * progress * cpY + progress * progress * dest.y;

        ctx.beginPath();
        ctx.arc(px, py, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = isRose ? "rgb(244, 63, 94)" : "rgb(34, 197, 94)";
        ctx.fill();

        // Destination visitor beacon
        ctx.beginPath();
        ctx.arc(dest.x, dest.y, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = isRose
          ? "rgba(244, 63, 94, 0.9)"
          : isDark
            ? "rgba(214, 211, 209, 0.85)"
            : "rgba(87, 83, 78, 0.8)";
        ctx.fill();
      });

      // 3. Home (PH) animated radar pulse ring
      const pulseRadius = 5 + ((t * 0.06) % 1) * 10;
      const pulseAlpha = Math.max(0, 0.65 * (1 - ((t * 0.06) % 1)));
      ctx.beginPath();
      ctx.arc(home.x, home.y, pulseRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(34, 197, 94, ${pulseAlpha.toFixed(2)})`;
      ctx.lineWidth = 1.3;
      ctx.stroke();

      // Home (PH) core dot
      ctx.beginPath();
      ctx.arc(home.x, home.y, 4, 0, Math.PI * 2);
      ctx.fillStyle = "rgb(34, 197, 94)";
      ctx.fill();

      t++;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
    };
  }, [isVisible]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const { offsetX, offsetY, step } = layoutRef.current;

    // Check PH hub first
    const phX = offsetX + HOME_NODE.col * step;
    const phY = offsetY + HOME_NODE.row * step;
    if (Math.hypot(mx - phX, my - phY) < 16) {
      setHoveredNode({ label: HOME_NODE.name, x: phX, y: phY });
      return;
    }

    // Check visitor nodes
    for (const node of VISITOR_NODES) {
      const nx = offsetX + node.col * step;
      const ny = offsetY + node.row * step;
      if (Math.hypot(mx - nx, my - ny) < 16) {
        setHoveredNode({
          label: `${node.name}, ${node.country}`,
          x: nx,
          y: ny,
        });
        return;
      }
    }

    if (hoveredNode) setHoveredNode(null);
  };

  if (!isVisible) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      aria-label="Visitor Origins Map"
      className="my-6 space-y-3"
    >
      {/* Dotted World Silhouette Map Container */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoveredNode(null)}
        className="relative w-full aspect-[2/1] min-h-[200px] max-h-[320px] flex items-center justify-center overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Home label anchored directly beneath the Philippines hub */}
        {phPos && (
          <div
            className="absolute -translate-x-1/2 translate-y-2.5 pointer-events-none"
            style={{ left: phPos.x, top: phPos.y }}
          >
            <span className="text-[10px] font-mono font-semibold text-emerald-600 dark:text-emerald-400 drop-shadow-2xs">
              {HOME_NODE.label}
            </span>
          </div>
        )}

        {/* Interactive Node Hover Tooltip */}
        {hoveredNode && (
          <div
            style={{ left: hoveredNode.x, top: Math.max(14, hoveredNode.y - 26) }}
            className="absolute -translate-x-1/2 px-2 py-0.5 rounded-md bg-[var(--card)] border border-[var(--surface-border)] text-[10px] font-mono text-[var(--ink)] shadow-sm whitespace-nowrap pointer-events-none z-10"
          >
            {hoveredNode.label}
          </div>
        )}
      </div>

      {/* Map Subtext */}
      <div className="space-y-1">
        <h2 className="text-base sm:text-lg font-bold text-[var(--ink)]">
          From all over the map
        </h2>
        <p className="text-xs sm:text-sm text-[var(--ink-muted)]">
          {totalVisitors} people from {totalCountries} countries have visited so far.
        </p>
      </div>
    </motion.section>
  );
}
