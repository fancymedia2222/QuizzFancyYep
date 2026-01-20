/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: {} },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        quizz: {
          primary: "#FBBF24", // vàng
          "primary-content": "#0B0B0B",

          secondary: "#111111",
          "secondary-content": "#FBBF24",

          accent: "#F59E0B", // amber-500
          "accent-content": "#0B0B0B",

          neutral: "#0B0B0B",
          "neutral-content": "#FBBF24",

          "base-100": "#0B0B0B",
          "base-200": "#111111",
          "base-300": "#1F1F1F",
          "base-content": "#FDE68A", // vàng nhạt cho text

          info: "#38BDF8",
          success: "#22C55E",
          warning: "#FBBF24",
          error: "#EF4444",

          "rounded-box": "1.5rem",
          "rounded-btn": "1.5rem",
          "rounded-badge": "1.0rem",
        },
      },
      "night",
      "business",
      "dracula",
      "cupcake",
    ],
  },
};
