// Bundles each package to its `dist`, with the code of `shared` in it, and writes its types.
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";

rmSync("types", { recursive: true, force: true });
execFileSync(process.execPath, ["node_modules/typescript/bin/tsc", "--noEmit", "false", "--declaration", "--emitDeclarationOnly", "--outDir", "types"], { stdio: "inherit" });

for (const name of readdirSync("packages")) {
  const directory = join("packages", name);
  const dist = join(directory, "dist");
  rmSync(dist, { recursive: true, force: true });
  mkdirSync(dist);
  await build({
    entryPoints: readdirSync(join(directory, "src")).map((file) => join(directory, "src", file)),
    outdir: dist,
    bundle: true,
    splitting: true,
    format: "esm",
    platform: "node",
    target: "node20",
    external: ["banderole-cli", "es-module-lexer/minimal", "@nuxt/kit", "@sveltejs/adapter-node"],
    logLevel: "warning",
  });
  copyFileSync(join("types", directory, "src", "index.d.ts"), join(dist, "index.d.ts"));
  copyFileSync("LICENSE", join(directory, "LICENSE"));
}
rmSync("types", { recursive: true, force: true });
