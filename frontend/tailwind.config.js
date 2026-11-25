/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--bg) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        card: "rgb(var(--card) / <alpha-value>)",
        raised: "rgb(var(--raised) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        faint: "rgb(var(--faint) / <alpha-value>)",
        brand: {
          DEFAULT: "#7C5CFF",
          soft: "#9C86FF",
          deep: "#5B3BE0",
        },
        aqua: "#22D3EE",
        coral: "#FF5C8A",
      },
      fontFamily: {
        display: ["Outfit", "system-ui", "sans-serif"],
        sans: ["'Plus Jakarta Sans'", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 20px 60px -20px rgba(124, 92, 255, 0.55)",
        "glow-lg": "0 30px 80px -20px rgba(124, 92, 255, 0.4), 0 0 40px -10px rgba(124, 92, 255, 0.2)",
        card: "0 18px 50px -28px rgba(8, 10, 24, 0.45)",
        "card-hover": "0 24px 60px -20px rgba(8, 10, 24, 0.5), 0 8px 24px -8px rgba(124, 92, 255, 0.1)",
        tile: "0 12px 28px -14px rgba(8, 10, 24, 0.55)",
        "icon": "0 2px 4px rgba(0,0,0,0.1), 0 8px 24px -4px rgba(0,0,0,0.15), 0 16px 48px -12px rgba(0,0,0,0.1)",
        "icon-glow": "0 0 0 1px rgba(255,255,255,0.1), 0 8px 24px -4px var(--icon-glow, rgba(124,92,255,0.4)), 0 16px 48px -12px var(--icon-glow, rgba(124,92,255,0.2))",
        "premium": "0 1px 2px rgba(0,0,0,0.04), 0 4px 12px -2px rgba(0,0,0,0.08), 0 12px 32px -8px rgba(0,0,0,0.12), 0 24px 64px -16px rgba(0,0,0,0.08)",
        "premium-hover": "0 2px 4px rgba(0,0,0,0.06), 0 8px 24px -4px rgba(0,0,0,0.12), 0 20px 48px -8px rgba(0,0,0,0.16), 0 40px 80px -24px rgba(0,0,0,0.1)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      keyframes: {
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-14px) rotate(2deg)" },
        },
        drift: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "50%": { transform: "translate3d(30px,-20px,0) scale(1.08)" },
        },
        pulseRing: {
          "0%": { opacity: "0.6", transform: "scale(0.9)" },
          "100%": { opacity: "0", transform: "scale(1.6)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.8s infinite",
        float: "float 7s ease-in-out infinite",
        drift: "drift 18s ease-in-out infinite",
        pulseRing: "pulseRing 2.2s ease-out infinite",
      },
    },
  },
  plugins: [],
};
