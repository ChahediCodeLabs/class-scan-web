import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks
          "vendor-react": ["react", "react-dom", "react-router-dom"],
          "vendor-ui": ["framer-motion", "@tanstack/react-query"],
          "vendor-firebase": ["firebase/app", "firebase/database", "firebase/auth"],
          
          // Component chunks
          "landing-components": [
            "./src/components/landing/Navbar",
            "./src/components/landing/Hero",
            "./src/components/landing/Footer",
            "./src/components/landing/GridBackground",
            "./src/components/landing/ParticleOverlay",
            "./src/components/landing/StatsCounter",
          ],
          
          "page-components": [
            "./src/pages/Dashboard",
            "./src/pages/ClassDetail",
            "./src/pages/Attendance",
            "./src/pages/Login",
          ],
          
          "ui-components": [
            "./src/components/ui/button",
            "./src/components/ui/card",
            "./src/components/ui/dialog",
            "./src/components/ui/form",
            "./src/components/ui/input",
            "./src/components/ui/table",
          ],
        },
      },
    },
    chunkSizeWarningLimit: 1000, // Increase warning threshold since we're splitting
  },
}));
