# Agent instructions

- `packages/<framework>/src/index.ts` finds the build output of the framework. `shared/bundle-output.ts` bundles it, and `build.mjs` puts that code into each `dist`.
- `test/run.mjs` tests a packed package against `test/apps/<framework>`. CI runs it on Linux, macOS and Windows with npm, and on Linux with pnpm.
- To release: raise "version" in the package.json of each changed package and push. `.github/workflows/publish.yml` publishes the versions that npm does not have.
