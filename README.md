<div align="center" id="top">
  <img src=".github/assets/cover.png" width="900" alt="Fragiola UI" />

  <a href="https://fragiola.com/ui/examples">Demo</a> &#xa0; | &#xa0; <a href="https://fragiola.com/ui/docs/getting-started/introduction">Docs</a>
</div>

<div align="center">
  <h1>Fragiola UI</h1>
  <h3>Copy-paste components for React, Vue and Angular that take the colour you give them.</h3>
</div>

<p align="center">
  <a href="https://github.com/fragiola/ui/fork" target="_blank">
    <img src="https://img.shields.io/github/forks/fragiola/ui?" alt="Badge showing the total of project forks"/>
  </a>

  <a href="https://github.com/fragiola/ui/stargazers" target="_blank">
    <img src="https://img.shields.io/github/stars/fragiola/ui?" alt="Badge showing the total of project stars"/>
  </a>

  <a href="https://github.com/fragiola/ui/commits/main" target="_blank">
    <img src="https://img.shields.io/github/commit-activity/m/fragiola/ui?" alt="Badge showing average commit frequency per month"/>
  </a>

  <a href="https://github.com/fragiola/ui/commits/main" target="_blank">
    <img src="https://img.shields.io/github/last-commit/fragiola/ui?" alt="Badge showing when the last commit was made"/>
  </a>

  <a href="https://github.com/fragiola/ui/issues" target="_blank">
    <img src="https://img.shields.io/github/issues/fragiola/ui?" alt="Badge showing the total of project issues"/>
  </a>

  <a href="https://github.com/fragiola/ui/pulls" target="_blank">
    <img src="https://img.shields.io/github/issues-pr/fragiola/ui?" alt="Badge showing the total of project pull-requests"/>
  </a>

  <a href="https://github.com/fragiola/ui/blob/main/LICENSE" target="_blank">
    <img src="https://img.shields.io/github/license/fragiola/ui?color=f85149" alt="Badge showing project license type"/>
  </a>
</p>

<p align="center">
  <a href="#dart-about">About</a> &#xa0; | &#xa0;
  <a href="#sparkles-features">Features</a> &#xa0; | &#xa0;
  <a href="#inbox_tray-installation">Installation</a> &#xa0; | &#xa0;
  <a href="#wrench-usage">Usage</a> &#xa0; | &#xa0;
  <a href="https://fragiola.com/ui/docs/getting-started/introduction">Docs</a> &#xa0; | &#xa0;
  <a href="#hammer_and_wrench-development">Development</a> &#xa0; | &#xa0;
  <a href="#memo-license">License</a>
</p>

## :dart: About ##

shadcn/ui made copy-paste components the norm, but its baseline stops scaling: one global token set where a theme redefines every surface at once, styles pasted into each component instead of shared, and the same wrapper written again for every menu. **You cannot tint one card while the rest of the page stays neutral, and every fix has to be applied as many times as it was pasted.** 😩

**Fragiola UI is a copy-paste component library for React, Vue and Angular, built on [Fragiola Primitives](https://fragiola.com/primitives) (in React, the default base, or [Base UI](https://base-ui.com)) and [Tailwind CSS](https://tailwindcss.com) v4.** It reuses shadcn's registry format and CLI, so there is no package to install: the source lands in your project, and it is yours. 📋

**Colour is a palette of six roles applied by a class, so a page, a card or one button can carry its own palette, and no component needs a colour variant.** Components that share a skeleton share one style family, and each idea has one component: one way to do each thing. 🎨

&#xa0;

https://github.com/user-attachments/assets/8c47c85e-3871-4f72-b690-65ac8a02ec80

## :sparkles: Features ##

- :globe_with_meridians: **React, Vue and Angular**: every component exists in the three, with the same parts, classes, `data-slot` names and palettes.

- :clipboard: **Copy-paste, yours**: a CLI copies the source into your project, and every dependency resolves inside `@fragiola`.

- :twisted_rightwards_arrows: **Two bases in React**: every component on Fragiola Primitives (the default) or Base UI, under the same names.

- :art: **Six roles, any number of palettes**: `base`, `soft`, `line`, `contrast`, `accent` and `ring`, scoped by a class to any subtree.

- :bricks: **Shared styles, one component per idea**: style families hold the CSS a visual skeleton shares, and related components come from one factory.

- :straight_ruler: **Design axes**: spacing, radius, typography, elevation, motion and the resize handle, each one `data-*` attribute on any element.

- :crescent_moon: **Dark mode and RTL**: one `data-theme` attribute switches the theme, and logical properties follow the reading direction.

- :gem: **Special components**: Fragiola's headless libraries (Dockable, Data Grid, Tree, Flow, Gantt, ...) styled and installed with one command.

- :building_construction: **Blocks**: ready-made screens (sign-in pages, app shells, dashboards) on the [Blocks page](https://fragiola.com/ui/blocks).

- :robot: **AI agents**: the Fragiola MCP server and agent skills tell your agent what exists and how to install it.

## :inbox_tray: Installation ##

There is no `@fragiola/ui` package: a CLI copies each item's source into your project. Point your framework's registry at `@fragiola`, then add items by name.

**React** (Tailwind CSS v4 and shadcn's `components.json`): add the namespace to `components.json`, then install with the shadcn CLI.

```json
{
  "registries": {
    "@fragiola": {
      "url": "https://fragiola.com/r/{name}.json"
    }
  }
}
```

```bash
$ npx shadcn@latest add @fragiola/clickable
```

For the Base UI base, use `https://fragiola.com/r/base/{name}.json` instead.

**Vue** (Vue 3, Tailwind CSS v4 and shadcn-vue's `components.json`): add `"@fragiola": "https://fragiola.com/r/vue/{name}.json"` to its `registries`, then install with shadcn-vue.

```bash
$ npx shadcn-vue@latest add @fragiola/clickable
```

**Angular** (Angular 22, standalone, Tailwind CSS v4 through PostCSS, `#/*` mapped to `./src/*` in `tsconfig.json`): `fragiola add` finds the registry by itself.

```bash
$ npx fragiola@latest add clickable
```

The CLI resolves the dependency graph. Each palette is an item too (`palette-surface`, `palette-neutral`, `palette-danger`, ...), added like a component and written as its own CSS file next to `styles/global.css`. Import them once from your CSS entry (`global.css` brings Tailwind itself):

```css
@import "../styles/global.css";
@import "../styles/palettes/surface.css";
@import "../styles/palettes/neutral.css";
@import "../styles/palettes/danger.css";
```

* The registry has no versions: whoever installs keeps a frozen copy, and adding an item again asks before it overwrites a file you edited;
* Vue and Angular items install `@fragiola/primitives-vue` or `@fragiola/primitives-angular` with the first component that needs it.

The full setup for each framework is in [Installation](https://fragiola.com/ui/docs/getting-started/installation).

## :wrench: Usage ##

Components read palette roles, never colours. The floor carries one palette, and a button can carry another: the colour is the class, there is no colour variant.

```tsx
import { Clickable } from "@/components/atoms/clickable";

export function Actions() {
  return (
    // The floor is neutral.
    <div className="palette-surface flex gap-2 bg-palette-base p-4 text-palette-contrast">
      <Clickable.Button className="palette-neutral">Save changes</Clickable.Button>
      <Clickable.Button variant="outline">Cancel</Clickable.Button>
      {/* The palette goes on the element. */}
      <Clickable.Button className="palette-danger">Delete</Clickable.Button>
    </div>
  );
}
```

Theming, palettes, every component in each framework and the special components are in the [documentation](https://fragiola.com/ui/docs/getting-started/introduction). Every example runs live on [fragiola.com](https://fragiola.com/ui/examples), and [Create](https://fragiola.com/ui/create) builds a palette from a hue.

## :hammer_and_wrench: Development ##

Requires [Node](https://nodejs.org) 24 or newer and [pnpm](https://pnpm.io) 11 or newer.

```bash
# Clone this project
$ git clone https://github.com/fragiola/ui

# Access
$ cd ui

# Install dependencies
$ pnpm install

# The playground: every component live, with hot reload
$ pnpm dev

# Lint + format, and types across every base and framework
$ pnpm check
$ pnpm typecheck

# Unit and component tests
$ pnpm test

# Build the registry of each framework into packages/registry/dist/r/
$ pnpm registry:build

# Build the registry and install every item with the real CLI into throwaway apps
$ pnpm registry:smoke

# The examples of every framework, served for fragiola.com's dev server
$ pnpm site:dev --base /ui --port 5174

# What fragiola.com builds /ui from
$ pnpm site:export --base /ui --out out
```

The playground (`apps/playground`) renders every example of the docs and every dev-only scenario against the registry sources, with a theme, direction and design-axes toolbar (density, radius, text, elevation, motion) and the source beside it. Nothing else needs to run.

The documentation site itself lives in [fragiola/www](https://github.com/fragiola/www); this repository provides its pages (`site/docs`), its examples (`examples/react`, `examples/vue`, `examples/angular`) and the registry of each framework (`packages/registry`).

Contributors and agents: read [AGENTS.md](AGENTS.md) first.

## :memo: License ##

This project is licensed under the MIT License. For more details, please refer to the [LICENSE](LICENSE) file.


Made with :heart: by <a href="https://github.com/fragiola" target="_blank">Fragiola</a>

&#xa0;

<a href="#top">Back to top</a>
