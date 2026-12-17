import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        basic: "#10b981",
        ops: "#f59e0b",
        control: "#f97316",
        collect: "#3b82f6",
        io: "#ef4444",
        // Dark mode palette
        "d-bg": "#0f172a",
        "d-panel": "#1e293b",
        "d-border": "#334155",
        "d-text": "#e2e8f0",
        "d-muted": "#94a3b8",
      },
      fontFamily: {
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(-4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.2s ease-out",
      },
    },
  },
  plugins: [],
};
export default config;