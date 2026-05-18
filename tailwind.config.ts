import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#0b0908",
          900: "#14110f",
          800: "#1c1815",
          700: "#2a2520",
          600: "#3a342e",
        },
        parchment: {
          DEFAULT: "#f0e6d2",
          muted: "#a89e8c",
          dim: "#6b6358",
        },
        ember: {
          DEFAULT: "#ff5e1a",
          bright: "#ff8a3d",
          deep: "#c43f0a",
        },
        rune: {
          DEFAULT: "#6a8aa3",
          dim: "#3e5063",
        },
        rarity: {
          common: "#9c9285",
          rare: "#5a8eb8",
          epic: "#a45ec9",
          legendary: "#d4923a",
        },
        sage: "#7fc18a",
        blood: "#c45a47",
      },
      fontFamily: {
        display: ["Cinzel", "Georgia", "serif"],
        mono: ["JetBrains Mono", "Menlo", "monospace"],
      },
      boxShadow: {
        ember: "0 0 0 1px #ff5e1a, 0 0 24px -8px #ff5e1a",
        rune: "0 0 0 1px #6a8aa3, 0 0 20px -10px #6a8aa3",
      },
      backgroundImage: {
        grain: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.18 0'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>\")",
      },
    },
  },
  plugins: [],
};
export default config;
