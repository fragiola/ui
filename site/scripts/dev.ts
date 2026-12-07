import { type ChildProcess, spawn } from "node:child_process";
import { createServer, request } from "node:http";
import { connect } from "node:net";
import path from "node:path";
import { parseArgs } from "node:util";
import { BASES, baseOutputDir } from "../../packages/registry/bases.ts";
import { OTHER_FRAMEWORKS } from "../../packages/registry/frameworks.ts";

// `pnpm site:dev --base /<slug> --port <n>` — serves the embed apps with hot
// reload under `<base>/embed/<framework>/`, so fragiola.com's dev server can
// proxy `/<slug>/embed/**` to them (contract §1). The pages are read by the
// site from an export; only the examples need a live server.
//
// Every base of the registry gets its React embed app where a v1.8 export
// puts it (§5.6): the default base at `<base>/embed/react/`, another at
// `<base>/embed/react/<name>/`; Vue and Angular get theirs at
// `<base>/embed/vue/` and `<base>/embed/angular/` (v1.10: the bases are
// React's). One Vite server resolves `#/` against one base and one
// framework, so each app runs its own on a port of its own (`--port` + 1,
// + 2, …), and the port given is a proxy in front of them that sends a
// request, and its websocket (hot reload), to the server of the app its path
// names.

const ROOT = path.resolve(import.meta.dirname, "../..");

const { values } = parseArgs({
    options: {
        base: { type: "string", default: "/ui" },
        port: { type: "string", default: "5174" },
    },
});
const base = `/${values.base.replace(/^\/+|\/+$/g, "")}`.replace(/^\/$/, "");
const port = Number(values.port);

// React's default base first: it is the fallback; the longest prefix wins
const servers = [
    ...[
        ...BASES.filter((entry) => entry.default),
        ...BASES.filter((entry) => !entry.default),
    ].map((entry) => {
        const dir = baseOutputDir(entry);
        return {
            name: `react${dir ? `/${entry.name}` : ""}`,
            app: "examples-react",
            env: { FRAGIOLA_BASE: entry.name },
            prefix: `${base}/embed/react/${dir ? `${dir}/` : ""}`,
        };
    }),
    ...OTHER_FRAMEWORKS.map((framework) => ({
        name: framework.name,
        app: `examples-${framework.name}`,
        env: {} as Record<string, string>,
        prefix: `${base}/embed/${framework.name}/`,
    })),
].map((server, index) => ({ ...server, port: port + 1 + index }));

const children: ChildProcess[] = servers.map((server) =>
    spawn(
        "pnpm",
        [
            "--filter",
            server.app,
            "exec",
            "vite",
            "--port",
            String(server.port),
            "--strictPort",
        ],
        {
            cwd: ROOT,
            stdio: "inherit",
            env: {
                ...process.env,
                ...server.env,
                EMBED_BASE: server.prefix,
            },
        },
    ),
);

/** The server of the app a path names: the longest matching prefix. */
function serverFor(url = "/") {
    return (
        [...servers]
            .sort((a, b) => b.prefix.length - a.prefix.length)
            .find((server) => url.startsWith(server.prefix)) ?? servers[0]
    );
}

const proxy = createServer((req, res) => {
    const target = serverFor(req.url);
    const upstream = request(
        {
            host: "127.0.0.1",
            port: target?.port,
            path: req.url,
            method: req.method,
            headers: req.headers,
        },
        (response) => {
            res.writeHead(response.statusCode ?? 502, response.headers);
            response.pipe(res);
        },
    );
    upstream.on("error", () => {
        res.writeHead(502).end(`site:dev: ${target?.name} is not up yet`);
    });
    req.pipe(upstream);
});

// hot reload: a websocket goes to the same server, byte for byte
proxy.on("upgrade", (req, socket, head) => {
    const target = serverFor(req.url);
    const upstream = connect(target?.port ?? port + 1, "127.0.0.1", () => {
        const headers = Object.entries(req.headers)
            .map(([key, value]) => `${key}: ${value}`)
            .join("\r\n");
        upstream.write(
            `${req.method} ${req.url} HTTP/${req.httpVersion}\r\n${headers}\r\n\r\n`,
        );
        upstream.write(head);
        socket.pipe(upstream).pipe(socket);
    });
    upstream.on("error", () => socket.destroy());
    socket.on("error", () => upstream.destroy());
});

proxy.listen(port, () => {
    for (const server of servers) {
        console.log(
            `site:dev — ${server.name}: http://localhost:${port}${server.prefix}`,
        );
    }
});

function stop(signal: NodeJS.Signals) {
    for (const child of children) child.kill(signal);
    proxy.close();
}
for (const child of children) {
    child.on("exit", (code) => {
        stop("SIGTERM");
        process.exit(code ?? 1);
    });
}
for (const signal of ["SIGINT", "SIGTERM"] as const) {
    process.on(signal, () => stop(signal));
}
