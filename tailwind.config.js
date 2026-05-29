/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      boxShadow: {
        glow: "0 0 0 1px rgba(56, 189, 248, 0.35), 0 18px 45px rgba(2, 6, 23, 0.45)",
      },
    },
  },
  plugins: [],
};
