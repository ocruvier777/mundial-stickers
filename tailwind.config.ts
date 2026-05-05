import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        wc: {
          lime: '#D2FF28',  // Acción principal, éxito, repetidas
          blue: '#004FFF',  // Navegación, secundario
          red: '#FF2E4D',   // Urgencia, buscadas
          teal: '#00A88D',  // Soporte
          dark: '#1A1A2E',  // Texto principal, fondos oscuros
          gold: '#C7A962',  // Premium, matches perfectos
        }
      },
      fontFamily: {
        sans: ['var(--font-poppins)', 'sans-serif'], 
      },
    },
  },
  plugins: [],
};
export default config;
