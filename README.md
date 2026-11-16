# AI Chat Portfolio (Patrick Ofilada Wireframe Architecture)

A production-ready, minimalist portfolio built with **Next.js 16 (React 19)**, **Tailwind CSS v4 with OKLCH design tokens**, and **Framer Motion**, styled to replicate the simulated AI chat experience of [patrickofilada.dev](https://patrickofilada.dev/).

---

## ⚡ Quick Start

```bash
# Install dependencies
npm install

# Start local development server (Turbopack)
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

---

## 🛠️ How to Swap Your Data (Single Config File)

All placeholder wireframe content has been centralized into:

📁 **[`data/portfolio-config.ts`](./data/portfolio-config.ts)**

You only need to edit that single file to customize:
1. **Meta & SEO**: Title, description, author name, and theme color (`#fafaf9`).
2. **Hero Intro**: Name, role, location, current position, company, and value proposition statement.
3. **Simulated AI Thinking Trace**: Customize the 6 status lines that auto-play when the page loads.
4. **Work Experience**: Company names, roles, date ranges, 1–2 sentence impact statements, and tech stack pills.
5. **Prompt Card Tabs**: Customize the index-card tabs that stick out above the prompt box (e.g., `2023 CloudScale`, `2021 DataStream`, `🏆 OpenCore`).
6. **Live Layer Mock Data**: Live visitor counter, home coordinates, weather conditions, and timezone.
7. **Contact Links**: Email, LinkedIn, GitHub, and X/Twitter.

---

## 🎨 Design Tokens & Luminance Family

- **Surface**: Warm stone off-white `oklch(0.985 0.003 85)` matching `#fafaf9` with stone dark mode.
- **Ink**: High-contrast primary text `oklch(0.20 0.015 60)` and subtle secondary text.
- **Radii**: Pill-shaped chat bubbles (`rounded-full`) and card corners (`14px`).
- **Typography**: Clean geometric sans for content, monospace for thinking traces and system tokens.
- **Animation Timings**:
  - Thinking trace reveal: `400ms` with `120ms` stagger delay.
  - Word-by-word streaming hero: `30ms` per token with step-end cursor blink.
  - Work history reveal: `height: 0 → auto` + `opacity` in `500ms` with cubic-bezier `(0.2, 0.8, 0.2, 1)`.
  - Micro-interactions: scale on hover (`1.05`) and active press (`0.98`).
  - Accessibility: strict `prefers-reduced-motion` clamps all animations to `0.01ms`.

---

## 🧩 Architectural Highlights

- **Simulated AI Reasoning Trace**: Auto-playing monospace status progression that collapses into a "Thought for 3s" accordion with a **Replay** button.
- **On-Demand Progressive Disclosure**: Work history stays hidden until the visitor prompts the chat (via suggestion chip, index card tabs, or direct input).
- **Interactive Index Card Tabs**: Folder-style tabs peeking out above the chat input box.
- **Multiplayer Visitor Map**: Lightweight, pure HTML5 canvas drawing animated bezier arcs with light pulses connecting visitor nodes across the globe to your home node.
- **Acoustic Haptics**: Subtle, zero-dependency Web Audio API synthesizer for clicks and chimes (with toggleable mute button).
- **Resilient Degradation**: The core chat and portfolio experience function independently even if ambient/live layers are removed or offline.
