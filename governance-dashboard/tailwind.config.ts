import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          900: "#12181F",
          700: "#3A4450",
          500: "#6B7480",
        },
        surface: {
          0: "#F6F7F6",
          1: "#FFFFFF",
          2: "#EEF0EE",
        },
        teal: {
          100: "#E3F0EF",
          500: "#2C8790",
          600: "#1F6F78",
          700: "#175860",
        },
        amber: {
          100: "#F6ECD9",
          500: "#B8863C",
          600: "#96692A",
        },
        brick: {
          100: "#F5E2DF",
          500: "#B4433A",
          600: "#943530",
        },
        line: "#E1E4E1",
      },
      fontFamily: {
        display: ["var(--font-display)"],
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
      },
      borderRadius: {
        DEFAULT: "8px",
        lg: "12px",
      },
    },
  },
  plugins: [],
};

export default config;
