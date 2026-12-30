# Banderole integrations

Packages that make one executable of an app with [Banderole](https://github.com/zhom/banderole). The executable contains the app, the packages that it uses and Node.js, so it runs without an install on Linux, macOS and Windows, on x64 and arm64.

| Framework | Package | How |
| --- | --- | --- |
| [Next.js](packages/next) | [`banderole-next`](https://www.npmjs.com/package/banderole-next) | `next build && banderole-next` |
| [Astro](packages/astro) | [`astro-banderole`](https://www.npmjs.com/package/astro-banderole) | `integrations: [banderole()]` |
| [Nuxt](packages/nuxt) | [`nuxt-banderole`](https://www.npmjs.com/package/nuxt-banderole) | `modules: ["nuxt-banderole"]` |
| [SvelteKit](packages/sveltekit) | [`svelte-adapter-banderole`](https://www.npmjs.com/package/svelte-adapter-banderole) | `adapter: banderole()` |

Express, Fastify, NestJS and command-line tools need no package: run `npx banderole-cli bundle .` in the project.

To release executables for six systems from a tag, use the [GitHub Action](https://github.com/zhom/banderole-action).

## Develop

```sh
npm ci
npm run check
npm run build
npm test -- next        # or astro, nuxt, sveltekit
npm test -- next pnpm
```

The test builds a small app with the packed package, deletes the project, starts the executable and reads a page, a public file, the client scripts and a route that uses a native module.

## License

MIT
