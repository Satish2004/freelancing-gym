/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#FF4500', // Example gym color (Orangered)
        dark: '#111111',
      }
    },
  },
  plugins: [],
}
