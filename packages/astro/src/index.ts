import { relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroConfig, AstroIntegration } from "astro";
import type { BundleOptions } from "banderole-cli";
import { bundleOutput, describe } from "../../../shared/bundle-output.js";
import { importedPackages } from "../../../shared/imported-packages.js";

/** `output` is relative to the project. The default is `out/<name>`. */
export type BanderoleOptions = Pick<BundleOptions, "output" | "name">;

/** Makes one executable of the site at the end of `astro build`. */
export default function banderole(options: BanderoleOptions = {}): AstroIntegration {
  let config: AstroConfig | undefined;
  return {
    name: "astro-banderole",
    hooks: {
      "astro:config:done": (done) => {
        config = done.config;
      },
      "astro:build:done": async ({ logger }) => {
        if (config?.adapter?.name !== "@astrojs/node") {
          throw new Error(
            'astro-banderole needs a server. Add the adapter: `adapter: node({ mode: "standalone" })` from @astrojs/node.',
          );
        }
        const directory = fileURLToPath(config.outDir);
        const server = fileURLToPath(config.build.server);
        const result = await bundleOutput({
          ...options,
          root: fileURLToPath(config.root),
          directory,
          entry: relative(directory, fileURLToPath(new URL(config.build.serverEntry, config.build.server))),
          packages: await importedPackages(server),
          type: "module",
        });
        for (const warning of result.warnings) logger.warn(warning);
        logger.info(describe(result));
      },
    },
  };
}
