import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: "#145C45",
          deep: "#103F32",
          soft: "#F0F6F3",
        },
        champagne: {
          DEFAULT: "#C6A15B",
          soft: "#F7F2E8",
        },
        surface: {
          white: "#FFFFFF",
          secondary: "#F7F9F8",
          sidebar: "#F9FAF9",
          hover: "#F0F6F3",
        },
        ink: {
          primary: "#202B27",
          secondary: "#65736D",
          muted: "#89958F",
        },
        border: {
          DEFAULT: "#E5EAE7",
        },
        status: {
          success: "#23845B",
          warning: "#D99A32",
          error: "#C84D4D",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "-apple-system", "sans-serif"],
        serif: [
          "var(--font-playfair)",
          "Georgia",
          "Times New Roman",
          "serif",
        ],
      },
      boxShadow: {
        subtle: "0 1px 2px rgba(16, 63, 50, 0.04), 0 4px 12px rgba(16, 63, 50, 0.04)",
        card: "0 1px 3px rgba(16, 63, 50, 0.05), 0 10px 28px rgba(16, 63, 50, 0.05)",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
      },
    },
  },
  plugins: [],
};

export default config;
