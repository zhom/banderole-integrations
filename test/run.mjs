// Builds a test app with the packed integration, starts the executable and reads from it:
//   node test/run.mjs <next|astro|nuxt|sveltekit> [npm|pnpm]
// An app with a number, such as `astro-5`, has the files that an older major version needs, and
// takes the other files from the app without the number.
import assert from "node:assert/strict";
import { execSync, spawn } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, realpathSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const [variant, manager = "npm"] = process.argv.slice(2);
const source = resolve("test", "apps", variant ?? "");
assert(variant && existsSync(source), `There is no test app for "${variant}"`);
const framework = variant.replace(/-\d+$/, "");

const run = (command, cwd) => execSync(command, { cwd, stdio: "inherit" });
// The temp directory of Windows can have a short name such as RUNNER~1.
const work = mkdtempSync(join(realpathSync.native(tmpdir()), "banderole-test-"));
const app = join(work, "app");
cpSync(resolve("test", "apps", framework), app, { recursive: true });
cpSync(source, app, { recursive: true });

// npm 11 prints a list of packages, and npm 12 an object with the package names as keys.
const [{ filename, name }] = Object.values(
  JSON.parse(execSync(`npm pack --json --pack-destination "${work}"`, { cwd: join("packages", framework), encoding: "utf8" })),
);
const manifestPath = join(app, "package.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
manifest.dependencies[name] = `file:../${filename}`;
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

run(manager === "pnpm" ? "pnpm install --dangerously-allow-all-builds" : "npm install --no-audit --no-fund", app);
run(`${manager} run build`, app);

// The executable must not use the project.
const suffix = process.platform === "win32" ? ".exe" : "";
const executable = join(work, `server${suffix}`);
renameSync(join(app, "out", `${framework}-app${suffix}`), executable);
rmSync(app, { recursive: true, force: true, maxRetries: 5 });

const port = await new Promise((done) => {
  const probe = createServer().listen(0, "127.0.0.1", () => {
    const { port } = probe.address();
    probe.close(() => done(port));
  });
});
const server = spawn(executable, {
  cwd: work,
  env: { ...process.env, PORT: port, HOST: "127.0.0.1", HOSTNAME: "127.0.0.1" },
  stdio: "inherit",
});
try {
  const read = async (path) => {
    const response = await fetch(`http://127.0.0.1:${port}${path}`);
    assert.equal(response.status, 200, path);
    return response.text();
  };
  for (let attempt = 0; ; attempt++) {
    assert.equal(server.exitCode, null, "The server stopped");
    if (await fetch(`http://127.0.0.1:${port}/hello.txt`).catch(() => undefined)) break;
    assert(attempt < 120, "The server did not start in 60 seconds");
    await sleep(500);
  }
  assert.equal((await read("/hello.txt")).trim(), "public file");
  const page = await read("/");
  assert.match(page.replaceAll("<!-- -->", ""), new RegExp(`Hello from ${framework}`));
  // `src="/a.js"`, `href="./a.js"` and `import("./a.js")`
  const scripts = [...page.matchAll(/["']\.?(\/[^"'\s]+\.js)\b/g)].map(([, path]) => path);
  for (const script of scripts) await read(script);
  if (framework !== "astro") assert(scripts.length > 0, "The page has no client scripts");
  const { hash, node } = JSON.parse(await read("/api/hash"));
  assert.equal(hash, 3904355907);
  assert.match(node, /^v26\./);
  console.log(`${variant} with ${manager}: ${scripts.length} client scripts, Node.js ${node}`);
} finally {
  server.kill();
}
await new Promise((done) => (server.exitCode === null && server.signalCode === null ? server.on("exit", done) : done()));
rmSync(work, { recursive: true, force: true, maxRetries: 10 });
