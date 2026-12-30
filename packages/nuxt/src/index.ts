import { relative } from "node:path";
import { defineNuxtModule, useLogger } from "@nuxt/kit";
import type { NuxtModule } from "@nuxt/schema";
import type { BundleOptions } from "banderole-cli";
import { bundleOutput, describe } from "../../../shared/bundle-output.js";

/** `output` is relative to the project. The default is `out/<name>`. */
export type BanderoleOptions = Pick<BundleOptions, "output" | "name">;

/** Makes one executable of the app at the end of `nuxt build`. */
const banderole: NuxtModule<BanderoleOptions> = defineNuxtModule<BanderoleOptions>({
  meta: { name: "nuxt-banderole", configKey: "banderole", compatibility: { nuxt: ">=3.0.0" } },
  setup(options, nuxt) {
    if (nuxt.options.dev || nuxt.options._prepare) return;
    const logger = useLogger("nuxt-banderole");
    nuxt.hook("nitro:init", (nitro) => {
      nitro.hooks.hook("compiled", async () => {
        const { preset = "", output } = nitro.options;
        if (!/^node[-_]server$/.test(preset)) {
          logger.warn(`No executable: the Nitro preset is "${preset}", and an executable needs "node-server".`);
          return;
        }
        const result = await bundleOutput({
          ...options,
          root: nuxt.options.rootDir,
          directory: output.dir,
          entry: relative(output.dir, `${output.serverDir}/index.mjs`),
          // Nitro copies the packages of the server into its output.
          packages: [],
          type: "module",
        });
        for (const warning of result.warnings) logger.warn(warning);
        logger.success(describe(result));
      });
    });
  },
});

export default banderole;
