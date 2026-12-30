# nuxt-banderole

A [Nuxt](https://nuxt.com) module that makes one executable of the app, so you can run it without Node.js and `node_modules`.

```sh
npm install --save-dev nuxt-banderole
```

In `nuxt.config.ts`:

```ts
export default defineNuxtConfig({
  modules: ["nuxt-banderole"],
});
```

```sh
npx nuxt build
PORT=3000 ./out/my-app
```

`HOST`, `PORT` and the `NUXT_` variables of the runtime config work as with the Node.js server of Nuxt. The module needs the `node-server` preset of Nitro, which is the default.

## Options

```ts
export default defineNuxtConfig({
  modules: ["nuxt-banderole"],
  banderole: { output: "out/shop" },
});
```

| Option | Default | |
| --- | --- | --- |
| `output` | `out/<name>` | the path of the executable |
| `name` | the name in package.json | the name of the executable |

The executable contains the server, the client files, the installed packages that the server uses, and Node.js. It runs on the system you build on. To build for Linux, macOS and Windows, use the [GitHub Action](https://github.com/zhom/banderole-action).

The Node.js version comes from `.nvmrc` or `.node-version`. Without one of them it is Node.js 22.

Requires Node.js 20 or later to build. Free and open source (MIT), with no account. It uses [Banderole](https://github.com/zhom/banderole), and its README says how the executable works and how to sign it.
