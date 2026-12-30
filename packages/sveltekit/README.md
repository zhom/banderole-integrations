# svelte-adapter-banderole

A [SvelteKit](https://svelte.dev/docs/kit) adapter that makes one executable of the app, so you can run it without Node.js and `node_modules`.

```sh
npm install --save-dev svelte-adapter-banderole @sveltejs/adapter-node
```

In SvelteKit 3, set the adapter in `vite.config.js`:

```js
import { sveltekit } from "@sveltejs/kit/vite";
import banderole from "svelte-adapter-banderole";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [sveltekit({ adapter: banderole() })],
});
```

In SvelteKit 2, set it in `svelte.config.js`: `kit: { adapter: banderole() }`.

```sh
npx vite build
PORT=3000 ./out/my-app
```

The app is built with [@sveltejs/adapter-node](https://svelte.dev/docs/kit/adapter-node), so `HOST`, `PORT` and `ORIGIN` work the same way.

## Options

| Option | Default | |
| --- | --- | --- |
| `output` | `out/<name>` | the path of the executable |
| `name` | the name in package.json | the name of the executable |

The options of adapter-node, such as `out`, `precompress` and `envPrefix`, also work.

The executable contains the server, the client files, the installed packages that the server uses, and Node.js. It runs on the system you build on. To build for Linux, macOS and Windows, use the [GitHub Action](https://github.com/zhom/banderole-action).

The Node.js version comes from `.nvmrc` or `.node-version`. Without one of them it is Node.js 22.

Requires Node.js 20 or later to build. Free and open source (MIT), with no account. It uses [Banderole](https://github.com/zhom/banderole), and its README says how the executable works and how to sign it.
