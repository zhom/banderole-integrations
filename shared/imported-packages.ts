import { existsSync, readdirSync, readFileSync } from "node:fs";
import { isBuiltin } from "node:module";
import { dirname, join } from "node:path";
import { init, parse } from "es-module-lexer/minimal";

/** The installed packages that the JavaScript files of a directory import. */
export async function importedPackages(directory: string): Promise<Set<string>> {
  await init;
  const names = new Set<string>();
  for (const file of readdirSync(directory, { recursive: true, withFileTypes: true })) {
    if (!file.isFile() || !/\.[cm]?js$/.test(file.name)) continue;
    const source = readFileSync(join(file.parentPath, file.name), "utf8");
    const required = source.matchAll(/\brequire\(\s*["']([^"']+)["']\s*\)/g);
    const specifiers = [
      ...parse(source)[0].map((found) => found.n),
      ...Array.from(required, (match) => match[1]),
    ];
    for (const specifier of specifiers) {
      const name = specifier && packageName(specifier);
      if (name && isInstalled(name, directory)) names.add(name);
    }
  }
  return names;
}

function packageName(specifier: string): string | undefined {
  if (isBuiltin(specifier) || !/^(?:@[\w.-]+\/)?[\w][\w.-]*(?:\/|$)/.test(specifier)) return undefined;
  return specifier
    .split("/")
    .slice(0, specifier.startsWith("@") ? 2 : 1)
    .join("/");
}

function isInstalled(name: string, from: string): boolean {
  for (let directory = from; ; directory = dirname(directory)) {
    if (existsSync(join(directory, "node_modules", name, "package.json"))) return true;
    if (directory === dirname(directory)) return false;
  }
}
