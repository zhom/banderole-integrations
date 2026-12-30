# astro-banderole

An [Astro](https://astro.build) integration that makes one executable of a site with server rendering, so you can run it without Node.js and `node_modules`.

```sh
npx astro add node
npm install --save-dev astro-banderole
```

In `astro.config.mjs`:

```js
import node from "@astrojs/node";
import { defineConfig } from "astro/config";
import banderole from "astro-banderole";

export default defineConfig({
  output: "server",
  adapter: node({ mode: "standalone" }),
  integrations: [banderole()],
});
```

```sh
npx astro build
PORT=4321 ./out/my-site
```

`HOST` and `PORT` work as with the Node adapter of Astro. The integration needs its `standalone` mode, which has a server that starts by itself.

## Options

| Option | Default | |
| --- | --- | --- |
| `output` | `out/<name>` | the path of the executable |
| `name` | the name in package.json | the name of the executable |

The executable contains the server, the client files, the installed packages that the server uses, and Node.js. It runs on the system you build on. To build for Linux, macOS and Windows, use the [GitHub Action](https://github.com/zhom/banderole-action).

The Node.js version comes from `.nvmrc` or `.node-version`. Without one of them it is Node.js 22.

Requires Node.js 20 or later to build. Free and open source (MIT), with no account. It uses [Banderole](https://github.com/zhom/banderole), and its README says how the executable works and how to sign it.
