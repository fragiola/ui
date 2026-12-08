https://github.com/user-attachments/assets/8c47c85e-3871-4f72-b690-65ac8a02ec80

# Fragiola UI

A copy-paste component library for React, Vue and Angular, built on [Fragiola Primitives](https://fragiola.com/primitives) (in React, the default base, or [Base UI](https://base-ui.com)) and [Tailwind CSS](https://tailwindcss.com). Composable color palettes you can scope to any subtree, shared style families, and one way to do each thing. No package to install — the source lands in your project, and it is yours: `npx shadcn@latest add @fragiola/<name>` in React, `npx shadcn-vue@latest add @fragiola/<name>` in Vue, `npx fragiola@latest add <name>` in Angular.

## Documentation

Visit https://fragiola.com/ui to view the documentation.

## Development

```bash
pnpm install
pnpm dev                                # the playground: every component live, with hot reload
```

The playground (`apps/playground`) renders every example of the docs and every
dev-only scenario against the registry sources, with a theme, direction and
design-axes toolbar (density, radius, text, elevation, motion) and the source
beside it. Nothing else needs to run.

What fragiola.com consumes:

```bash
pnpm site:dev --base /ui --port 5174    # the examples of every framework, served for fragiola.com's dev server
pnpm site:export --base /ui --out out   # what fragiola.com builds /ui from
```

The documentation site itself lives in [fragiola/www](https://github.com/fragiola/www);
this repository provides its pages (`site/docs`), its examples (`examples/react`,
`examples/vue`, `examples/angular`) and the registry of each framework (`packages/registry`).

Requires Node.js ≥ 24 and pnpm ≥ 11.

## License

Licensed under the [MIT license](./LICENSE).
