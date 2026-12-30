import { resolve } from "node:path";
import node, { type AdapterOptions } from "@sveltejs/adapter-node";
import type { Adapter } from "@sveltejs/kit";
import type { BundleOptions } from "banderole-cli";
import { bundleOutput, describe } from "../../../shared/bundle-output.js";
import { importedPackages } from "../../../shared/imported-packages.js";

/**
 * The options of @sveltejs/adapter-node, and `output` and `name` of the executable. `output` is
 * relative to the project. The default is `out/<name>`.
 */
export type BanderoleOptions = AdapterOptions & Pick<BundleOptions, "output" | "name">;

/** Builds with @sveltejs/adapter-node, and makes one executable of the result. */
export default function banderole({ output, name, ...options }: BanderoleOptions = {}): Adapter {
  const adapter = node(options);
  return {
    ...adapter,
    name: "svelte-adapter-banderole",
    async adapt(builder) {
      await adapter.adapt(builder);
      // SvelteKit 2 has no `root` and builds in the current directory.
      const root = (builder as { root?: string }).root ?? process.cwd();
      const directory = resolve(root, options.out ?? "build");
      const result = await bundleOutput({
        output,
        name,
        root,
        directory,
        entry: "index.js",
        packages: await importedPackages(directory),
        type: "module",
      });
      for (const warning of result.warnings) builder.log.warn(warning);
      builder.log.success(describe(result));
    },
  };
}
