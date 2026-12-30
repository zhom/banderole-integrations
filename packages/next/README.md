# banderole-next

Makes one executable of a Next.js app, so you can run it on a server or a desktop without Node.js and `node_modules`.

```sh
npm install --save-dev banderole-next
```

Set the standalone output in `next.config.mjs`:

```js
export default {
  output: "standalone",
};
```

Then add the command to the build script in `package.json`:

```json
{
  "scripts": {
    "build": "next build && banderole-next"
  }
}
```

```sh
npm run build
PORT=3000 ./out/my-app
```

`PORT` and `HOSTNAME` work as with the standalone server of Next.js. The command also copies `public` and `.next/static`, which Next.js leaves out of the standalone output.

## Options

| Option | Default | |
| --- | --- | --- |
| `--output` | `out/<name>` | the path of the executable |
| `--name` | the name in package.json | the name of the executable |
| `--project` | `.` | the directory of the app |
| `--dist-dir` | `.next` | "distDir" of the Next.js configuration |
| `--json` | | prints the result as JSON |

From JavaScript: `import { bundleNext } from "banderole-next"`.

The incremental cache and optimized images go to the cache directory of the user, beside the unpacked app. A new version of the executable starts with an empty cache.

The executable contains the server, the client files, the installed packages that the server uses, and Node.js. It runs on the system you build on. To build for Linux, macOS and Windows, use the [GitHub Action](https://github.com/zhom/banderole-action).

The Node.js version comes from `.nvmrc` or `.node-version`. Without one of them it is Node.js 22.

Requires Node.js 20 or later to build. Free and open source (MIT), with no account. It uses [Banderole](https://github.com/zhom/banderole), and its README says how the executable works and how to sign it.
