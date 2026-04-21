/** @type {import('tailwindcss').Config} */
// Tells Tailwind which files to scan for class names so it can generate the CSS.
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
};
