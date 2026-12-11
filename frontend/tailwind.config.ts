import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        blackbox: {
          bg: "#090B10",
          surface: "#111521",
          border: "#1E2538",
          blue: "#3B82F6",
          violet: "#8B5CF6",
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
