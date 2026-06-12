/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        paper: {
          cream: "#F5F0E8",
          brown: "#8B6914",
          butter: "#FFF8DC",
          sage: "#A8C5A0",
          dark: "#2A2A2E",
          charcoal: "#1E1E22",
          warmGray: "#3A3A40",
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', "serif"],
        body: ['"Noto Sans SC"', "sans-serif"],
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
