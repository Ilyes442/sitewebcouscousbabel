import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./data/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#13110f",
        abyss: "#0d0a08",
        gold: "#d7a73e",
        saffron: "#f4c66f",
        sand: "#f7edd8",
        clay: "#784415",
        cream: "#fff9ee"
      },
      fontFamily: {
        heading: ["var(--font-cinzel)"],
        body: ["var(--font-cormorant)"],
        arabic: ["var(--font-naskh)"]
      },
      boxShadow: {
        luxe: "0 20px 50px -20px rgba(18, 15, 10, 0.45)",
        card: "0 12px 30px -18px rgba(15, 12, 9, 0.35)"
      },
      backgroundImage: {
        "gold-radial":
          "radial-gradient(circle at 20% 20%, rgba(247, 205, 125, 0.45), transparent 40%), radial-gradient(circle at 80% 0%, rgba(163, 115, 63, 0.32), transparent 36%), linear-gradient(135deg, #120f0d, #1c1612)",
        "ornamental-grid":
          "linear-gradient(rgba(215,167,62,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(215,167,62,0.08) 1px, transparent 1px)"
      }
    }
  },
  plugins: []
};

export default config;
