import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { type Bundle, bundle, type BundleOptions } from "banderole-cli";

/** The options that each integration has. */
export type OutputOptions = Pick<BundleOptions, "output" | "name">;

interface FrameworkOutput extends OutputOptions {
  /** The directory with the package.json of the app. */
  root: string;
  /** The directory that the framework wrote. All of it goes into the executable. */
  directory: string;
  /** The file that starts the server, relative to `directory`. */
  entry: string;
  /** The installed packages that the server loads. */
  packages: Iterable<string>;
  /** The module type of the files, if the framework does not write its own package.json. */
  type?: "module" | "commonjs";
}

interface Manifest {
  name?: string;
  version?: string;
  type?: string;
}

/** Bundle the output of a framework, without the source files of the project. */
export async function bundleOutput(options: FrameworkOutput): Promise<Bundle> {
  const { root, directory } = options;
  const project = readManifest(root);
  const name = options.name ?? project.name?.split("/").pop() ?? "app";
  const manifest = {
    ...readManifest(directory),
    name,
    version: project.version ?? "0.0.0",
    private: true,
    ...(options.type && { type: options.type }),
    dependencies: Object.fromEntries([...options.packages].sort().map((found) => [found, "*"])),
  };
  writeFileSync(join(directory, "package.json"), `${JSON.stringify(manifest, null, 2)}\n`);

  return bundle({
    project: directory,
    entry: options.entry,
    output: resolve(root, options.output ?? join("out", name)),
  });
}

/** For the log of the framework. */
export function describe({ output, bytes }: Bundle): string {
  const path = relative(process.cwd(), output);
  return `${path.startsWith("..") ? output : path} (${(bytes / 1e6).toFixed(1)} MB)`;
}

function readManifest(directory: string): Manifest {
  const path = join(directory, "package.json");
  return existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as Manifest) : {};
}
