import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: "#FFFFFF",
          soft: "#F6F7F9",
          dark: "#0F1115",
          "dark-soft": "#171A21",
        },
        border: {
          DEFAULT: "#E7E9EC",
          dark: "#262B33",
        },
        primary: {
          50: "#EEF3FF",
          100: "#DCE7FF",
          400: "#5B8DEF",
          500: "#2F6FED",
          600: "#1E56C9",
          700: "#17439C",
        },
        success: { DEFAULT: "#1FA971", soft: "#E6F7EF" },
        danger: { DEFAULT: "#E5484D", soft: "#FBEAEA" },
        warning: { DEFAULT: "#F5A623", soft: "#FEF3E0" },
        ink: {
          DEFAULT: "#12141A",
          muted: "#5B6270",
          faint: "#9AA1AC",
        },
      },
      borderRadius: {
        xl: "14px",
        "2xl": "18px",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(16,24,40,0.04), 0 2px 8px rgba(16,24,40,0.06)",
        card: "0 2px 4px rgba(16,24,40,0.04), 0 8px 24px rgba(16,24,40,0.06)",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.4, 0, 0.2, 1)",
      },
    },
  },
  plugins: [],
};
export default config;
