import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite is the dev server + build tool. Much faster than webpack.
// `react()` plugin enables JSX and React Fast Refresh (instant hot reload).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173, // default Vite port
  },
});
