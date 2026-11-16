"use client";

import { useEffect } from "react";

/**
 * DevToolsGuard
 * Disables inspection shortcuts, right-click context menu,
 * and React DevTools hooks to create a protected, app-like experience.
 */
export function DevToolsGuard() {
  useEffect(() => {
    // 1. Disable React DevTools hook
    if (typeof window !== "undefined") {
      const win = window as unknown as {
        __REACT_DEVTOOLS_GLOBAL_HOOK__?: Record<string, unknown>;
      };
      if (typeof win.__REACT_DEVTOOLS_GLOBAL_HOOK__ === "object") {
        for (const [key, value] of Object.entries(win.__REACT_DEVTOOLS_GLOBAL_HOOK__)) {
          win.__REACT_DEVTOOLS_GLOBAL_HOOK__[key] = typeof value === "function" ? () => {} : null;
        }
      }
    }

    // 2. Disable Right Click Context Menu
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    // 3. Block Developer Key Combinations
    const handleKeyDown = (e: KeyboardEvent) => {
      // F12
      if (e.key === "F12") {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      const isCtrlOrMeta = e.ctrlKey || e.metaKey;
      const isShift = e.shiftKey;
      const isAlt = e.altKey;

      // Ctrl+Shift+I / Cmd+Option+I (Inspect)
      if (isCtrlOrMeta && (isShift || isAlt) && (e.key === "I" || e.key === "i")) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // Ctrl+Shift+J / Cmd+Option+J (Console)
      if (isCtrlOrMeta && (isShift || isAlt) && (e.key === "J" || e.key === "j")) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // Ctrl+Shift+C / Cmd+Option+C (Inspect Element)
      if (isCtrlOrMeta && (isShift || isAlt) && (e.key === "C" || e.key === "c")) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // Ctrl+U / Cmd+U (View Source)
      if (isCtrlOrMeta && (e.key === "U" || e.key === "u")) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }

      // Ctrl+S / Cmd+S (Save Page)
      if (isCtrlOrMeta && (e.key === "S" || e.key === "s")) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
    };

    window.addEventListener("contextmenu", handleContextMenu);
    window.addEventListener("keydown", handleKeyDown);

    // 4. Hide / remove Next.js dev indicator ("N" badge)
    const hideNextIndicator = () => {
      const selectors = [
        "script[data-nextjs-dev-overlay]",
        "nextjs-portal",
        "next-dev-overlay",
        "next-route-announcer",
        "[data-nextjs-dev-overlay]",
        "[data-nextjs-toast]",
        "#nextjs-dev-overlay",
      ];
      selectors.forEach((sel) => {
        document.querySelectorAll(sel).forEach((el) => {
          const htmlEl = el as HTMLElement;
          htmlEl.style.setProperty("display", "none", "important");
          htmlEl.style.setProperty("opacity", "0", "important");
          htmlEl.style.setProperty("visibility", "hidden", "important");
          htmlEl.style.setProperty("pointer-events", "none", "important");
          htmlEl.setAttribute("hidden", "true");
        });
      });

      // Also check elements with shadowRoot
      document.querySelectorAll("*").forEach((el) => {
        if (el.shadowRoot || el.tagName.toLowerCase().includes("next")) {
          const tag = el.tagName.toLowerCase();
          if (tag.includes("next") || tag.includes("portal") || tag.includes("dev")) {
            const htmlEl = el as HTMLElement;
            htmlEl.style.setProperty("display", "none", "important");
            htmlEl.style.setProperty("opacity", "0", "important");
            htmlEl.style.setProperty("visibility", "hidden", "important");
            htmlEl.style.setProperty("pointer-events", "none", "important");
          }
        }
      });
    };

    hideNextIndicator();
    const interval = setInterval(hideNextIndicator, 500);

    const observer = new MutationObserver(() => {
      hideNextIndicator();
    });
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });

    return () => {
      window.removeEventListener("contextmenu", handleContextMenu);
      window.removeEventListener("keydown", handleKeyDown);
      clearInterval(interval);
      observer.disconnect();
    };
  }, []);

  return null;
}
