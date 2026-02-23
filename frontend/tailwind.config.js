export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          900: "#1F2937",
          800: "#4B5563",
          600: "#3B82F6",
          700: "#2563EB",
          400: "#60A5FA"
        }
      },
      boxShadow: {
        soft: "0 20px 40px rgba(15, 23, 42, 0.25)"
      }
    }
  },
  plugins: []
};