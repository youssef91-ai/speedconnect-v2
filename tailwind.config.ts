import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        bg: {
          base:     "#06080f",
          surface:  "#0b0e1a",
          elevated: "#0f1321",
          overlay:  "#131727",
        },
        brand: {
          indigo: "#6366f1",
          "indigo-light": "#818cf8",
          cyan:   "#22d3ee",
          violet: "#a78bfa",
          emerald:"#34d399",
          rose:   "#fb7185",
          amber:  "#fbbf24",
        },
      },
      boxShadow: {
        "glow-indigo": "0 0 40px rgba(99,102,241,0.3), 0 0 80px rgba(99,102,241,0.1)",
        "glow-cyan":   "0 0 40px rgba(34,211,238,0.2)",
        "glow-sm":     "0 0 20px rgba(99,102,241,0.2)",
        "card":        "0 8px 40px rgba(0,0,0,0.4), 0 1px 0 rgba(255,255,255,0.04) inset",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
      },
      animation: {
        "spin-slow":     "spin 8s linear infinite",
        "spin-slow-rev": "spin 12s linear infinite reverse",
        "pulse-slow":    "pulse 3s ease-in-out infinite",
        "float":         "float 6s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%":     { transform: "translateY(-12px)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
