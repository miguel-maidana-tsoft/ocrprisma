/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        prisma: {
          primary: "#0057B8",
          secondary: "#00A3E0", 
          accent: "#FF6B35",
          success: "#00C851",
          warning: "#FFB000",
          error: "#FF3547",
          dark: "#1A1A1A",
          gray: "#6C757D",
          light: "#F8FAFC",
          white: "#FFFFFF",
        },
        primary: {
          50: "#eff6ff",
          500: "#0057B8",
          600: "#2563eb",
          700: "#1d4ed8",
        },
        success: {
          50: "#f0fdf4",
          500: "#00C851",
          600: "#16a34a",
        },
        warning: {
          50: "#fffbeb",
          500: "#FFB000",
          600: "#d97706",
        },
        error: {
          50: "#fef2f2",
          500: "#ef4444",
          600: "#dc2626",
        },
      },
      animation: {
        "pulse-slow": "pulse 3s infinite",
        "bounce-slow": "bounce 2s infinite",
      },
    },
  },
  plugins: [],
};
