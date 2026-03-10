/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f4f0fb",
          100: "#ebe3f8",
          200: "#d7c7f1",
          300: "#c2a9ea",
          400: "#a77ddf",
          500: "#8c51d4",
          600: "#7b3fc2",
          700: "#6c37a9",
          800: "#592f8c",
          900: "#4a2773"
        }
      },
      borderRadius: {
        xl: "1rem"
      }
    }
  },
  plugins: []
};
