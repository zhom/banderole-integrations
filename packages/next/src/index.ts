import { cpSync, existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { Bundle, BundleOptions } from "banderole-cli";
import { bundleOutput } from "../../../shared/bundle-output.js";

export interface NextOptions extends Pick<BundleOptions, "output" | "name"> {
  /** The directory of the Next.js app. Default: the current directory. */
  project?: string;
  /** `distDir` in the Next.js configuration. Default: `.next` */
  distDir?: string;
}

/** The part of `required-server-files.json` that names where the app is. */
interface ServerFiles {
  /** Not empty when the app is in a monorepo. */
  relativeAppDir?: string;
}

/** Make one executable of a Next.js app that `next build` built with `output: "standalone"`. */
export async function bundleNext(options: NextOptions = {}): Promise<Bundle> {
  const root = resolve(options.project ?? ".");
  const distDir = options.distDir ?? ".next";
  const dist = join(root, distDir);
  const standalone = join(dist, "standalone");
  if (!existsSync(standalone)) {
    throw new Error(
      `${standalone} does not exist. Set \`output: "standalone"\` in the Next.js configuration, then run \`next build\`.`,
    );
  }
  const serverFiles = JSON.parse(
    readFileSync(join(dist, "required-server-files.json"), "utf8"),
  ) as ServerFiles;
  const directory = join(standalone, serverFiles.relativeAppDir ?? "");

  // Next.js leaves these two out of the standalone server, because a CDN can serve them.
  cpSync(join(dist, "static"), join(directory, distDir, "static"), { recursive: true });
  if (existsSync(join(root, "public"))) {
    cpSync(join(root, "public"), join(directory, "public"), { recursive: true });
  }

  return bundleOutput({
    ...options,
    root,
    directory,
    entry: "server.js",
    packages: [...packagesIn(directory), ...packagesIn(standalone)],
  });
}

/** Next.js copies only the packages that the server loads. */
function packagesIn(directory: string): string[] {
  const modules = join(directory, "node_modules");
  if (!existsSync(modules)) return [];
  return readdirSync(modules)
    .filter((name) => !name.startsWith("."))
    .flatMap((name) =>
      name.startsWith("@")
        ? readdirSync(join(modules, name)).map((scoped) => `${name}/${scoped}`)
        : [name],
    );
}
