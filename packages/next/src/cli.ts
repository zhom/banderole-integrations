#!/usr/bin/env node
import { parseArgs } from "node:util";
import { describe } from "../../../shared/bundle-output.js";
import { bundleNext } from "./index.js";

const HELP = `Make one executable of a Next.js app.

Usage: next build && banderole-next [options]

The Next.js configuration needs \`output: "standalone"\`.

Options:
  --output <path>    The path of the executable [default: out/<name>]
  --name <name>      The name of the executable [default: the name in package.json]
  --project <path>   The directory of the app [default: the current directory]
  --dist-dir <path>  "distDir" in the Next.js configuration [default: .next]
  --json             Print the result as one line of JSON
  --help             Print this help

https://github.com/zhom/banderole-integrations/tree/main/packages/next`;

try {
  const { values } = parseArgs({
    options: {
      output: { type: "string" },
      name: { type: "string" },
      project: { type: "string" },
      "dist-dir": { type: "string" },
      json: { type: "boolean" },
      help: { type: "boolean", short: "h" },
    },
  });
  if (values.help) {
    console.log(HELP);
  } else {
    const result = await bundleNext({
      output: values.output,
      name: values.name,
      project: values.project,
      distDir: values["dist-dir"],
    });
    for (const warning of result.warnings) console.error(`Warning: ${warning}`);
    console.log(values.json ? JSON.stringify(result) : describe(result));
  }
} catch (error) {
  console.error(`Error: ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
}
