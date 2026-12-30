import { sveltekit } from "@sveltejs/kit/vite";
import banderole from "svelte-adapter-banderole";
import { defineConfig } from "vite";
export default defineConfig({ plugins: [sveltekit({ adapter: banderole() })] });
