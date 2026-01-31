import path from "path"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite" // [NUEVO]
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react(), tailwindcss()], // [AÑADIR tailwindcss()]
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
