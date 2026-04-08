/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#a8d8ea", // Pastel blue
          light: "#e0f7fa"
        },
        secondary: {
          DEFAULT: "#82c4c3", // Pastel green
          light: "#d1ede1"
        },
        accent: {
          DEFAULT: "#ffb6b9" // Soft pink for highlights (like VITON)
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
