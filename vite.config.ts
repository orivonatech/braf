import { existsSync } from 'node:fs';
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
  build: {manifest:true,rollupOptions:{output:{manualChunks(id){
    if(!id.includes("/node_modules/"))return;
    if(/\/node_modules\/(react|react-dom|scheduler|react-router|react-router-dom)\//.test(id))return "react-runtime";
    if(id.includes("/node_modules/@supabase/"))return "supabase-client";
    if(id.includes("/node_modules/@tanstack/"))return "query-client";
    if(id.includes("/node_modules/framer-motion/"))return "motion";
  }}}},
  resolve: {
    alias: [
      ...["braf-logo.png","hero-bg.jpg","photo-classroom.jpg","photo-presentation.jpg","photo-students.jpg","photo-award.jpg"].flatMap(name=>{
        const replacement=path.resolve(__dirname,"src/assets/.generated",name+".webp");
        return existsSync(replacement)?[{find:"@/assets/"+name,replacement}]:[];
      }),
      {find:"@",replacement:path.resolve(__dirname,"./src")},
    ],
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime", "@tanstack/react-query", "@tanstack/query-core", "framer-motion"],
  },
}));
