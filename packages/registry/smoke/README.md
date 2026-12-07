# Registry smoke test

Installs every registry item of every base with the real shadcn CLI (the
exact version in `package.json`) into four throwaway projects — Next and Vite,
each with and without `src/` — and fails if:

- any request leaves for a host other than the local registry (for example
  `ui.shadcn.com`, which is where a bare `registryDependencies` name goes);
- the registry answers 404 for something the CLI asked for;
- a file lands outside the place its imports expect, or an expected file is
  missing;
- an installed import does not resolve, or differs from the one the registry
  emitted (the CLI re-resolves alias imports after writing and can pick
  another file with the same basename);
- the CLI installs anything but exactly the packages items pin to a range.

```bash
pnpm registry:smoke               # from the repo root; builds dist/r first
pnpm registry:smoke --base base   # one base only (CI runs one job per base)
pnpm registry:smoke -- --keep     # keep the projects to inspect them
```

## How it works

- One base at a time, its four projects installed at once. Each project has
  its own local registry server, proxy and npm log, so whatever one of them
  records is reported under its own label, and each report prints whole when
  its install ends (the order of the four lines varies).
- The base's output (`dist/r`, or `dist/r/<base>`) is served on `127.0.0.1`,
  and `components.json` points `@fragiola` at it.
- `HTTP_PROXY`/`HTTPS_PROXY` point at a local proxy that records and refuses
  every request, so nothing external is reachable and every attempt is
  reported. `NO_PROXY` exempts only the local registry.
- The projects are minimal scaffolds the CLI detects as Next (App Router) or
  Vite: config file, `tsconfig.json` with `@/*`, a CSS entry importing
  Tailwind v4, `components.json` with the default aliases. They are not
  `create-next-app`/`create-vite` output.
- Every npm package the registry declares is already in the scaffold's
  `package.json` (a pinned one with its range), so the CLI skips installing
  every package an item names bare. The test needs no network.
- A package an item pins (`@fragiola/dockable-react@^0.4.0`, see
  `scripts/dependencies.ts`) is always installed by the CLI, whatever the
  project declares — that is how a user gets the range. A stub `npm` on
  `PATH` records the install instead of running it, and the test fails on
  any install other than exactly the pinned ranges, or a pinned range the
  CLI did not ask for.
- `tailwind.baseColor` is empty: with a base colour, every `add` fetches
  `ui.shadcn.com/r/colors/<name>.json` regardless of the registry, which
  would hide a real leak.
- Expected locations follow the import rewrite in
  `scripts/build-registry.ts`: `registry/ui/` → `components/ui/`,
  `registry/atoms/` → `components/atoms/`, `registry/families/` →
  `components/families/`, `registry/lib/` → `lib/`, `registry/hooks/` →
  `hooks/`, `registry/styles/` → `styles/` — all under `src/` when it exists.

## Vue

`pnpm registry:smoke --framework vue` (smoke/vue.ts) installs every Vue item
(`r/vue/`, built from `registry/frameworks/vue/registry.json`) with the real
shadcn-vue CLI, offline, into a Vite + Vue project with `src/`, under
`~/.cache` (the project links a whole toolchain). It checks the same things —
no external request, no registry 404, every file at `src/<target>` and nowhere
else, the emitted `@/` imports unchanged, only the pinned ranges installed —
and then builds the project: every installed module imported once, `vue-tsc`
and `vite build`, with the toolchain of examples/vue linked in.

## Angular

Angular has no shadcn CLI: `fragiola add` (fragiola/cli) installs it, the
command fragiola.com shows. `pnpm registry:smoke --framework angular`
(smoke/angular.ts) installs every Angular item (`r/angular/`, built from
`registry/frameworks/angular/registry.json`) with the released `fragiola`
(the exact version in `package.json`, bumped by hand like the shadcn CLIs),
offline, into a fresh Angular 22 project under `~/.cache`: what `ng new`
writes for a standalone, zoneless app (its strict compiler options included),
Tailwind v4 through `@tailwindcss/postcss`, and the one path mapping the
installation page asks for (`"#/*": ["./src/*"]`). `FRAGIOLA_URL` points the
CLI at a local site serving a minimal agent index and `r/angular/`; Node's
fetch goes through the refusing proxy (`NODE_USE_ENV_PROXY`). It checks the
same things — no external request, no registry 404, every file at
`src/<target>` (or the root for `~/`) and nowhere else, the emitted `#/`
imports unchanged, no install beyond the pinned ranges — and then imports the
stylesheets into `src/styles.css` and runs `ng build` with the toolchain of
examples/angular linked in (the Angular CLI and builder, the compiler on
TypeScript 6.0): every installed file compiles with strict templates.
