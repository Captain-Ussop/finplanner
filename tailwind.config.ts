import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        cream:    { 50: '#FEFDFB', 100: '#FBF8F1', 200: '#F5F0E3', 300: '#EDE5D0' },
        forest:   { 50: '#E8F5E9', 100: '#C8E6C9', 500: '#2E7D32', 600: '#1B5E20', 700: '#155724', 800: '#0A3D0A' },
        warmgray: { 50: '#F9F8F6', 100: '#F1EFE8', 200: '#E2DFD5', 300: '#D3D1C7', 500: '#888780', 700: '#5F5E5A', 900: '#2C2C2A' },
        expense:  '#E24B4A',
        income:   '#2E7D32',
        warning:  '#BA7517',
        info:     '#185FA5',
      },
      fontFamily: {
        sans: ['var(--font-dm-sans)', 'sans-serif'],
        serif: ['var(--font-dm-serif)', 'serif'],
      },
      boxShadow: {
        card: "0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.06)",
      },
      borderRadius: {
        card: "12px",
        btn: "8px",
      }
    },
  },
  plugins: [],
};
export default config;
