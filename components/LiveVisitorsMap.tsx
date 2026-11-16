"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface VisitorNode {
  id: string;
  name: string;
  country: string;
  xPercent: number;
  yPercent: number;
}

const MOCK_VISITORS: VisitorNode[] = [
  { id: "v1", name: "California", country: "United States", xPercent: 78, yPercent: 34 },
  { id: "v2", name: "New York", country: "United States", xPercent: 82, yPercent: 32 },
  { id: "v3", name: "London", country: "United Kingdom", xPercent: 49, yPercent: 26 },
  { id: "v4", name: "Berlin", country: "Germany", xPercent: 53, yPercent: 25 },
  { id: "v5", name: "Tokyo", country: "Japan", xPercent: 38, yPercent: 36 },
  { id: "v6", name: "Sydney", country: "Australia", xPercent: 42, yPercent: 78 },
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);

  useEffect(() => {
    if (!isVisible) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let t = 0;

    // Home coordinate: Center/SE Asia coordinate
    const homeNormX = 0.45;
    const homeNormY = 0.52;

    const render = () => {
      const width = (canvas.width = canvas.parentElement?.clientWidth || 640);
      const height = (canvas.height = 200);

      ctx.clearRect(0, 0, width, height);

      const hX = homeNormX * width;
      const hY = homeNormY * height;

      // Draw visitor arcs
      MOCK_VISITORS.forEach((visitor, idx) => {
        const vX = (visitor.xPercent / 100) * width;
        const vY = (visitor.yPercent / 100) * height;

        const cpX = (vX + hX) / 2;
        const cpY = Math.min(vY, hY) - 24 - (idx % 3) * 6;

        // Subtle curved arc
        ctx.beginPath();
        ctx.moveTo(hX, hY);
        ctx.quadraticCurveTo(cpX, cpY, vX, vY);
        ctx.strokeStyle = idx === 0 ? "rgba(220, 38, 38, 0.4)" : "rgba(168, 162, 158, 0.35)";
        ctx.lineWidth = 1;
        ctx.stroke();

        // Traveling pulse
        const progress = (t * 0.005 + idx * 0.18) % 1;
        const oneMinusP = 1 - progress;
        const px =
          oneMinusP * oneMinusP * hX +
          2 * oneMinusP * progress * cpX +
          progress * progress * vX;
        const py =
          oneMinusP * oneMinusP * hY +
          2 * oneMinusP * progress * cpY +
          progress * progress * vY;

        ctx.beginPath();
        ctx.arc(px, py, 2, 0, Math.PI * 2);
        ctx.fillStyle = idx === 0 ? "rgb(239, 68, 68)" : "rgb(34, 197, 94)";
        ctx.fill();

        // Destination dot
        ctx.beginPath();
        ctx.arc(vX, vY, 2.5, 0, Math.PI * 2);
        ctx.fillStyle = idx === 0 ? "rgba(239, 68, 68, 0.8)" : "rgba(120, 113, 108, 0.7)";
        ctx.fill();
      });

      // Home pulse ring
      const pulseRadius = 5 + (Math.sin(t * 0.05) + 1) * 3;
      ctx.beginPath();
      ctx.arc(hX, hY, pulseRadius, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(34, 197, 94, 0.4)";
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Home dot
      ctx.beginPath();
      ctx.arc(hX, hY, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "rgb(34, 197, 94)";
      ctx.fill();

      t++;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      aria-label="Visitor Origins Map"
      className="my-6 space-y-3"
    >
      {/* World Map Canvas Container */}
      <div className="relative h-48 sm:h-56 w-full flex items-center justify-center overflow-hidden">
        {/* Dotted World Grid Silhouette */}
        <div
          className="absolute inset-0 opacity-40 pointer-events-none"
          style={{
            backgroundImage:
              "radial-gradient(var(--ink-muted) 1px, transparent 1px)",
            backgroundSize: "8px 8px",
          }}
        />

        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {/* Home label */}
        <div
          className="absolute flex items-center gap-1 -translate-x-1/2 translate-y-3 pointer-events-none"
          style={{ left: "45%", top: "52%" }}
        >
          <span className="text-[10px] font-mono font-medium text-[var(--ink-muted)]">
            PH
          </span>
        </div>
      </div>

      {/* Map Subtext (Directly matching video) */}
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
