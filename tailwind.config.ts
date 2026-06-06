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
        sans: ["DM Sans", "sans-serif"],
        display: ["Syne", "sans-serif"],
      },
      colors: {
        bg: {
          primary: "#080b14",
          secondary: "#0d1120",
          card: "rgba(15, 20, 35, 0.8)",
        },
        brand: {
          blue: "#3b82f6",
          cyan: "#06b6d4",
          green: "#10b981",
          amber: "#f59e0b",
          red: "#ef4444",
        },
        border: {
          DEFAULT: "rgba(99, 179, 237, 0.12)",
          hover: "rgba(99, 179, 237, 0.3)",
        },
      },
      backgroundImage: {
        "hero-gradient": "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(59, 130, 246, 0.15) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 30%, rgba(6, 182, 212, 0.08) 0%, transparent 50%)",
        "card-gradient": "linear-gradient(135deg, rgba(15, 20, 40, 0.8) 0%, rgba(10, 14, 30, 0.9) 100%)",
        "blue-glow": "radial-gradient(circle at center, rgba(59, 130, 246, 0.2) 0%, transparent 70%)",
      },
      animation: {
        "spin-slow": "spin 8s linear infinite",
        "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "float": "float 6s ease-in-out infinite",
        "glow": "glow 3s ease-in-out infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        glow: {
          "0%, 100%": { opacity: "0.5" },
          "50%": { opacity: "1" },
        },
      },
      boxShadow: {
        "glow-blue": "0 0 40px rgba(59, 130, 246, 0.3), 0 0 80px rgba(59, 130, 246, 0.1)",
        "glow-cyan": "0 0 40px rgba(6, 182, 212, 0.2)",
        "card": "0 4px 40px rgba(0, 0, 0, 0.4)",
      },
    },
  },
  plugins: [],
};
export default config;
