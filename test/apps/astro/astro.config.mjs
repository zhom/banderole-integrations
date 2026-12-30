import node from "@astrojs/node";
import { defineConfig } from "astro/config";
import banderole from "astro-banderole";
export default defineConfig({ output: "server", adapter: node({ mode: "standalone" }), integrations: [banderole()] });
