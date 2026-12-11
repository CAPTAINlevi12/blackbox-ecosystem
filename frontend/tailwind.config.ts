import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        blackbox: {
          bg: "#07090E",
          surface: "#0F131D",
          elevated: "#161B29",
          border: "#1F273B",
          blue: "#3B82F6",
          violet: "#8B5CF6",
        },
      },
      boxShadow: {
        "glow-blue": "0 0 30px -8px rgba(59, 130, 246, 0.35)",
        "glow-violet": "0 0 30px -8px rgba(139, 92, 246, 0.35)",
      },
      backgroundImage: {
        "grid-pattern":
          "linear-gradient(to right, rgba(148, 163, 184, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.05) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid-sm": "32px 32px",
      },
    },
  },
  plugins: [],
} satisfies Config;
