/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14213d",
        canvas: "#f8f4ec",
        mist: "#e7efe8",
        tide: "#0f766e",
        ember: "#c2410c",
        sand: "#f5e7d0"
      },
      fontFamily: {
        sans: ["Space Grotesk", "system-ui", "sans-serif"]
      },
      boxShadow: {
        soft: "0 18px 50px rgba(20, 33, 61, 0.12)"
      },
      backgroundImage: {
        grid: "radial-gradient(circle at 1px 1px, rgba(20,33,61,0.08) 1px, transparent 0)"
      }
    }
  },
  plugins: []
};

