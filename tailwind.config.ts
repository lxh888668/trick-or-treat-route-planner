import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        midnight: {
          950: "#07050e",
          900: "#0c0818",
          800: "#130d24",
          700: "#1b1233",
          600: "#261a47",
        },
        pumpkin: {
          300: "#ffbe7a",
          400: "#ff9f43",
          500: "#ff7a1a",
          600: "#e85d04",
        },
        tox: {
          300: "#c4b5fd",
          400: "#a78bfa",
          500: "#8b5cf6",
          600: "#7c3aed",
        },
        slime: {
          400: "#b8ff5c",
          500: "#9ee837",
        },
        blood: {
          500: "#ff3b5c",
        },
      },
      fontFamily: {
        display: [
          "ui-serif",
          "Iowan Old Style",
          "Palatino Linotype",
          "Georgia",
          "serif",
        ],
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo", "Consolas", "monospace"],
      },
      boxShadow: {
        glow: "0 0 40px -12px rgba(255,122,26,0.55)",
        card: "0 24px 60px -30px rgba(0,0,0,0.9)",
      },
      opacity: {
        2: "0.02",
        3: "0.03",
        4: "0.04",
        6: "0.06",
        8: "0.08",
        12: "0.12",
        14: "0.14",
        15: "0.15",
        18: "0.18",
        22: "0.22",
        35: "0.35",
        45: "0.45",
        55: "0.55",
        65: "0.65",
        85: "0.85",
      },
      keyframes: {
        floaty: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        flicker: {
          "0%, 100%": { opacity: "1" },
          "45%": { opacity: "0.85" },
          "50%": { opacity: "0.6" },
          "55%": { opacity: "0.9" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.7)", opacity: "0.8" },
          "70%": { transform: "scale(1.6)", opacity: "0" },
          "100%": { opacity: "0" },
        },
        dash: {
          to: { strokeDashoffset: "-24" },
        },
      },
      animation: {
        floaty: "floaty 6s ease-in-out infinite",
        flicker: "flicker 4s ease-in-out infinite",
        pulseRing: "pulseRing 2.6s ease-out infinite",
        dash: "dash 1.2s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;