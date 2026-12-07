# Fragiola UI

A copy-paste component library (shadcn-style distribution: the CLI ships source
files, there is no `@fragiola/ui` package to install) for **React, Vue and
Angular** (architecture §5, "Frameworks"). Built on headless primitives and
Tailwind v4; in React on two **bases** as shadcn/ui offers several: Fragiola
Primitives (`@fragiola/primitives-react`, the default) and Base UI (architecture
§5, "Bases"); Vue and Angular on Fragiola Primitives only. Installed with
`npx shadcn@latest add @fragiola/<x>` (React), `npx shadcn-vue@latest add
@fragiola/<x>` (Vue) and `npx fragiola@latest add <x>` (Angular).

Fragiola exists because of three specific problems with shadcn/ui, each measured:

| problem | shadcn | Fragiola |
|---|---|---|
| Rigid theming | 41 fixed global tokens; `.theme-*` swaps ~20 at once | 6 roles × N composable palettes, scoped to any subtree |
| Duplicated styles | 422 `cn-*` classes; `destructive` appears 132× | shared style families; `palette-danger` appears 10× |
| Duplicated components | ~250 identical wrapper lines between dropdown/context menu | one factory; 3 ways to write an input reduced to 1 |

Distribution reuses shadcn's registry format and CLI — see architecture §8.

## Read before working

**`docs/architecture.md`** — the three problems this project answers and the three
decisions that answer them, plus what is still unsettled. Short; read it once in full.

**`docs/visual-language.md`** — how every component looks: the control box, focus,
the states, type, icons and motion. Before styling anything, compose the
`foundation` family's member for the idea instead of writing its classes
(`tests/foundation.test.ts` enforces it).

## Non-negotiable rules

These are deliberately tight. Do not "fix" them.

1. **The palette contract is 6 roles.** `base`, `soft`, `line`, `contrast`,
   `accent`, `ring`. If something doesn't fit, **create another palette** — the
   number of palettes is free, the number of roles is not. A token that is always
   derived and never overridden is a *derivation*, not a role.
2. **Every palette declares all 6 roles**, no exceptions. Custom properties inherit:
   a palette that omits a role inherits it from the ancestor and leaks across
   scopes. "Optional token" does not exist in an inheritance-based system.
3. **A control never carries its own body.** Border, background, height and focus
   ring live on the field frame, never on the input. This is what allows a single
   input instead of three.
4. **Style families have zero variants.** Variation becomes a named member, not a
   variant. If two components of a family need different values and both are right,
   that is a variant — otherwise unify.
5. **`render`, never `asChild`.** One polymorphism mechanism, matching both bases.
6. **Logical properties on the inline axis** (`ps`/`pe`, `border-s`/`border-e`,
   `start`/`end`). RTL is an MVP goal. The block axis stays physical.
7. **No `!important`.** If you need it, there is an architectural problem — report
   it instead of working around it.
8. **Verify by compiling, not by reading.** A class that does not exist fails
   silently: no build error, no type error, no visible crash — it simply does
   nothing. This was the dominant failure mode in the POC.
9. **A design axis only sets tokens, and its tokens reach utilities as `var()`.**
   Spacing, radius, typography, elevation, motion and the resize handle's mark are `data-*` attributes
   (architecture §4). No component gets a variant or a prop for one. A token
   an axis changes must compile to `var()` or to an expression over an axis
   variable, never to an inlined value. `tests/design-axes.test.ts` pins it.

## Bases

`packages/registry/bases.ts` lists the bases; the default one is served at `r/`,
the others at `r/<base>/`. Do not "fix" these:

- **Only a file that imports a primitive library is per base** (except a
  primitives-backed file, below), at
  `registry/bases/<base>/<its path>`, and it exists on **every** base. Everything
  else stays shared. Code reaches a base file through `#/` (never a relative
  import across the boundary), which resolves to the selected base's copy, else
  the shared file.
- **A component Base UI lacks is primitives-backed**: one shared file that imports
  `@fragiola/primitives-react` on every base (as shadcn's Calendar uses
  react-day-picker on every base), on the explicit `PRIMITIVES_BACKED` list in
  `bases.ts` with its reason and its Fragiola Primitives entry. Its item gets
  `@fragiola/primitives-react@0.3.0` on every base (the build) and registry-depends on
  `@fragiola/primitives-backed` (`lib/primitives-backed.tsx`: the base's direction,
  `PrimitivesProps`, `renderMarked`). A component Base UI also has is a per-base pair. Every base
  offers the same catalog; the guard refuses any other shared or Base UI file that
  imports Fragiola Primitives, and a listed file whose entry Base UI ships.
- **The UI adapts; a base library is never changed** to match another. A base file
  differs from its twins only in primitive wiring. Its exports, namespace and
  factory members, classes and `data-slot` names are identical
  (`tests/bases.test.ts`). The base's adapter is `lib/base.ts` (`PrimitiveProps`,
  `controlText`, `POSITIONER_DEFAULTS`, ...).
- **A behaviour a base decided differently is kept** and written under "Bases" on
  the component's docs page. A type or a missing part is adapted in the wrapper.
- `registry.json` never lists a base's package: the build adds it per base.
- `FRAGIOLA_BASE=<base>` selects the base for `pnpm dev`, the examples build,
  `check:embeds` (which hosts the app where a v1.8+ host does:
  `/ui/embed/react/` for the default base, `/ui/embed/react/<base>/` for
  another) and `check:create`. The playground also switches it from its
  toolbar. `pnpm typecheck` checks every base.
- **The export declares the bases** (fragiola/www `CONTRACT.md` v1.8+ §2,
  §5.6, §7): `project.json` `bases` comes from `bases.ts`; `site:export` builds
  the examples app once per base (`embed/react/`, `embed/react/<base>/`) and
  the registry once per base (`r/`, `r/<base>/`), and `validateBases` checks
  that every base has the same items and examples. `site:dev` runs one Vite
  server per base behind a proxy on its port, each at its base's path, so
  fragiola.com's dev server switches base too.

## Frameworks

`packages/registry/frameworks.ts` lists the frameworks: React (the default, at `r/`,
with its bases), Vue (`r/vue/`) and Angular (`r/angular/`), on Fragiola Primitives
only (architecture §5, "Frameworks"). Do not "fix" these:

- A framework's own file lives at `registry/frameworks/<framework>/<logical path>`;
  a file with no framework in it stays shared. The framework's manifest
  (`registry/frameworks/<framework>/registry.json`) lists its items with React's names
  and `registryDependencies`, every file with a relative target (`components/ui/…`,
  never `@ui/…`). A ported item leaves `frameworks-pending.ts` in the same change; a
  new React item is ported or joins every framework's pending list.
- Vue: SFC parts reached through the item's `index.ts`, `class` declared and merged
  with `cn(…, props.class)`, `as` and the `#render` slot for React's `render`, no
  `.vue` basename equal to a module another file imports (shadcn-vue re-resolves
  imports by basename). A Vue wrapper that declares a model prop (`value`, `checked`,
  `open`) declares and re-emits its `update:` event (Vue keeps the listener off the
  root); one that leaves it undeclared lets `v-model:<prop>` fall through. A part
  around a virtual list renders through `h()` with the consumer's slots as they are
  (a template `<slot>` hands the primitive a fragment it cannot mark), and a root
  wrapped in `PrimitivesDirection` (a fragment) binds `$attrs` on the primitive.
  A special item (over `@fragiola/<library>-vue`, its range pinned and excluded like
  React's) keeps React's module layout: `ui/<item>/index.ts` holds the one namespace,
  `parts.ts`, `templates/index.ts`, `layout.ts`, `features/*.ts`… re-export its SFCs
  (`<item>-<part>.vue`) under React's names, and a framework-free module (`labels.ts`)
  stays shared. The adapters take no function `class`: a part merges a static class,
  and a class that follows state goes on the element of the part's `#render` slot
  (or comes from `data-*`). A block is `blocks/<name>/<name>.vue` (its one prop
  `class`), a `.vue` per React component file (the parity guard reads it as React's
  PascalCase export), plain values a React component file also exports in a `.ts` of
  the block, and React's `data.ts` shared when it holds no framework. The Vue embed
  app dedupes every adapter (`examples/vue/vite.config.ts`: the registry's and the
  app's TypeScript give pnpm two instances, and an example's composable must reach
  the registry's parts' context).
  Angular: directives on the consumer's element with
  `[fui<ClassName>]` selectors, a SCREAMING_SNAKE array per namespace,
  `input(…, { alias: "class" })` merged with `cn()` on the host, primitives composed
  through `hostDirectives`. Classes, families and `data-slot` names are React's; a
  public name that differs on purpose is an `IDIOMS` entry with its reason. Angular
  compiles ahead of time, so:
  - A React `createXParts(P)` factory is abstract part classes
    (`families/menu/parts.ts`) that each item's directives extend, and a template that
    depends on the namespace comes from a plain `function xTemplates(prefix)` (no
    arrow function, no call inside: ngc evaluates it statically).
  - An overlay's Content (Portal → Positioner → Popup in React) and a `X.Portal` part
    are directives on the consumer's `<ng-template>` extending `TemplatePart`
    (`lib/base.ts`); a non-exported frame component renders the primitive's markup
    around it, so the children exist only while it is open. An `<ng-template>` takes
    no static attribute: its class is bound (`[class]="'w-56'"`).
  - A part whose primitive is structural (`*checkboxIndicator`) and that renders its
    own markup is a component with `host: { class: "contents" }`. A class string in
    a component's template is a bound field (`[class]="glass"`), so the class guards
    read the source's literal classes only.
  - Two-way values are the primitive's input/output pair forwarded through
    `hostDirectives` (`[(value)]`), or `model()` on a component that holds the value.
    Fragiola Primitives (Angular) has no `ControlValueAccessor`, so there is no
    `ngModel`/forms integration.
  - A behaviour that differs because Fragiola Primitives is wrong is fixed there; the
    item stays pending until the fixed release is pinned here.
  - A special item (over `@fragiola/<library>-angular`, pinned and excluded like
    React's) keeps React's module layout in `.ts`: `ui/<item>.ts` exports only the
    namespace array (`SPLITTER`), `ui/<item>/parts.ts`, `templates/{index,simple}.ts`,
    `features/*.ts`… beside it, imported through `#/ui/<item>/…` (ngc refuses a class
    reached through a module that does not export it, NG3004). Its parts are named
    after the namespace member (`SplitterGroup`, `[fuiSplitterGroup]`: specials share
    member names in one selector scope, `angularSpecial()` in `frameworks.ts`), over
    the adapter's directives aliased `…Primitive` in `hostDirectives` (feature
    directives on the Root). Where React maps its children (a separator between
    panels, a row per item) the consumer gives `<ng-template>`s, read with
    `contentChild(ren)(TemplateRef)` and drawn with `ngTemplateOutlet`.
  - A block is `blocks/<name>/<name>.ts` exporting one component `<PascalName>`
    (`[fui<PascalName>]`, one `class` input), a `.ts` per React component file with
    React's export names, plain values in a `.ts` of the block, React's `data.ts`
    shared unless it imports a framework (lucide icons, an adapter's types). A
    callback is an output (an awaited one a function input), a `key` remount
    `@for (k of [key()]; track k)`, focus after an overlay closes an
    `afterRenderEffect` with a `setTimeout`. Zoneless Angular renders an event a frame
    later than React: the `check:embeds` drivers wait for it; registry code never
    calls `ApplicationRef.tick()`. A class string in a component template is a bound
    field, and no field is named after a family (the parity guard reads `menu.set` as
    a member).
  - A Steps Back/Next trigger takes `disabled` (React's button prop): Fragiola
    Primitives' Angular trigger has no input for it, so the wrapper adds the look and
    writes `disabled`/`data-disabled` in an `afterRenderEffect`, after the primitive's
    own bindings.
  - Every pending list is empty (Epic #290, on Fragiola Primitives 0.3.2, which keeps
    a picker trigger's consumer id and lets a consumer's `role`, `type` and ARIA name
    win over a part's host bindings): Vue and Angular have strict parity with React,
    and `tests/frameworks.test.ts` pins it.
- Each framework's examples are `examples/<framework>/src/examples/<id>.<ext>`, at
  React's ids; they render pixel-identical to React's (light, dark, RTL, every
  design axis level). `examples/shared` holds the gallery metadata, the host
  messages, the theme, overlay promotion and the manifest and `check:embeds`
  scripts, which take the framework from the app they run in.
- **The export declares the three frameworks** (fragiola/www `CONTRACT.md` v1.10, Epic
  #283): `project.json` `frameworks` and `adapters` come from `frameworks.ts`, and
  `registry.frameworks` maps each to its `command` (a `Framework`'s `command`); the bases
  carry `framework: "react"`. `site:export` builds the three embed apps at once
  (`embed/react/` and its bases one after the other, `embed/vue/`, `embed/angular/`) and
  `validateFrameworks` checks that every framework's `r/<framework>/` lists `r/`'s items,
  each once, every block's item, and that every framework's manifest has React's example
  ids. `site:dev` runs a Vite server for each base and each framework behind its proxy.
- **The docs switch per framework** with `<Framework name="…">` blocks: getting started
  (each framework's set-up and command; `site/tests/validate.test.ts` checks the
  commands), the components' usage snippets (React's `tsx`, Vue's `vue`, Angular's `html`
  or `ts`), and every page's `## Bases` section, which is React's (wrapped whole in a
  React block). A new usage snippet gets its three versions; a new Bases note goes in a
  React block.
- **The Angular smoke** (`pnpm registry:smoke --framework angular`) installs every
  Angular item with the released `fragiola add`, pinned exactly in
  `packages/registry/package.json` (bump it by hand, with its `minimumReleaseAgeExclude`
  entry), into a fresh Angular 22 app (`ng new`'s strict options, so
  `noPropertyAccessFromIndexSignature`: read an index signature with brackets) and builds
  it with `ng build`.

## Secondary text

The most-used token in the shadcn baseline (`muted-foreground`, 44 occurrences)
maps to a role Fragiola deliberately lacks. The settled value is
**`text-palette-accent/85`**.

The architecture proposed `accent/70`, but OKLCH→WCAG measurement showed 70%
fails AA (4.5:1) even on neutral surfaces (surface/light/base = 2.85:1). At 85%,
`accent` clears AA on every neutral surface (surface + raised, base + soft) in
both themes. Secondary text realistically appears only on neutral backgrounds;
chromatic palettes use `contrast` for their text, not a muted variant. The
contrast guard in `packages/registry/tests/palette-contract.test.ts` asserts accent@85% ≥ 4.5:1
over base and soft for every surface-tier palette, in both themes.

Apply this value uniformly, including to placeholders.

## Playground

`pnpm dev` serves `apps/playground`: the registry read in place, with hot reload,
a theme / direction / design-axes toolbar and the source beside the stage. It shows
two things, which are not interchangeable:

- **Examples** live in `examples/react/src/examples` (`<id>.tsx`) and are listed,
  for every framework, in `examples/shared/src/meta/examples.ts`. They are public: the docs embed them (fragiola/www `CONTRACT.md`
  §5; a block's is on the Blocks page instead), `site:export` ships them, and
  readers copy them verbatim.
- **Scenarios** live in `apps/playground/src/scenarios/<level>/<id>.tsx`. They
  are dev-only (edge cases, full variant matrices, animation comparisons) and
  never shipped. A file is all it takes: `<level>` is a level of
  `examples/shared/src/meta/gallery.ts`, `<id>` is kebab-case, and the module has **only a
  default export** (anything else costs Fast Refresh);
  `tests/scenarios.test.ts` enforces it.

**The Create page** (`examples/react/create.html`, served full-page at
fragiola.com/ui/create, contract v1.6) is the theme builder. It is not an
example: two pages of the embed app, code in `examples/react/src/create/`
(folders by responsibility). `create.html` is the docs-style shell and the
customizer; `create-preview.html` is the sample, in an iframe inside the inset
panel. The customizer posts the design (`design/design.ts`) and only the
preview applies it to its own `<html>` (`design/apply-design.ts`), so an axis
never reaches the customizer. The shell has no header: the panel on the frame holds the links, Randomize and
Reset, the controls and Get code, and the inset keeps the docs' 0.5rem margin
and 0.75rem radius. The frame is `palette-raised`; the inset, the preview's canvas
and its cards share `palette-surface`, the cards bordered: two tones. A sample card goes in `preview/cards/<group>.tsx`
and in `CARDS` (`preview/canvas.tsx`), which deals cards into the shortest
column by measured height; it reads `useTone()` for the design's classes and
draws charts with `PreviewChart`. The special components lead the canvas: all eleven, in
`preview/band/special.tsx` (one file per panel beside it, with its sample data), in rows
that span the masonry's ten columns, each panel two to four columns wide, shown bare:
each panel is the component edge to edge (or on the panel's inset, for one that sits
in a surface), with no title or description. The preview's stage (`[data-stage]`) is its
scroller, and a modal opened in it covers the whole page: the preview speaks
the embed half of overlay promotion, `shell/preview-promotion.ts` the host
half. `pnpm --filter examples-react
check:create` hosts it as fragiola.com does and checks the scroll, the overflow,
the isolation, the two tones, the band (every special present by its root's `data-slot`,
each at its panel's width, the rows on the grid, nothing clipped at the default design
and again at the largest density and type scale, the data grid's pager in view), the inset and the panel's order. `scenarios/atoms/theme-builder-edges.tsx` shows the palette
generator on the hues where it is hardest.

When a scenario becomes something readers should see, it becomes an example,
with its entry in `examples/shared/src/meta/examples.ts`. A scenario is never
linked from the docs.

**Blocks** are whole screens made of registry items (a sign-in page, an app
shell), in `packages/registry/registry/blocks/<name>/` as `registry:block`
items installed to `components/blocks/<name>/` (architecture §5, "Blocks",
rules B1–B6). Each has one example of level `blocks`,
`examples/react/src/examples/<name>.tsx`, that only mounts it: the manifest
shows the block's files after it, and `check:embeds` renders it at 375, 768
and 1280px and uses its controls. Readers see blocks on fragiola.com's Blocks
page (`/ui/blocks/`, contract v1.9), not in the gallery: `examples/shared/src/meta/blocks.ts`
declares its categories (in chip order) and featured blocks, `site:export`
writes it to `project.json` `blocks`, and the manifest gives each block
example `block: { category, item }` from its id (`<category>-<nn>`). The docs
keep one page, `site/docs/blocks/overview.mdx`, linking `/blocks` and each
`/blocks/<category>`. A new block joins `scenarios/blocks/blocks-axes.tsx`
and the overview's table; a new category is declared in `examples/shared/src/meta/blocks.ts`.

**Two examples are fragiola.com's home page.** `component-showcase` is the
landing's showcase (`site/docs/index.mdx`, right after the Hero), and www's
home slide for Fragiola UI is derived from it: real components in Create's
first design, in three columns of cards that are taller than the live
preview's stage on purpose: the stage is as tall as the tallest slide's
manifest `height` (about 720px) and scrolls, so a shorter showcase ends above
an empty band (`check:embeds` holds its content at 900px or more at 1152px,
nothing wider than the frame). Its manifest `height` stays 556 and does not
follow the content: a larger one would grow the stage for every project's
slide. `palettes` is the landing's palette section
and www embeds it by id: six preset colours on the "Invite your team" card,
plus a hue that becomes `my-palette-1`, `my-palette-2`, … (and their surface
twins) with the registry's generator (`lib/colour/palette`, the one Create
uses, never a copy). The code beside the card is only the class swap: the
card's components in render order, each with its palette class, never the
palette's CSS; at 1152px card and panel stand side by side at the same height,
neither scrolling (`check:embeds` holds it). Keep both ids.

**A modal example covers the site's page.** On fragiola.com a Dialog, an
AlertDialog or a Drawer opened in an example (the Sidebar's mobile Drawer too)
is promoted over the whole page, not kept inside the example's frame
(fragiola/www `CONTRACT.md` v1.3 §5.4). `examples/shared/src/host/overlay-promotion.ts`
holds the trigger's click until the frame covers the site's viewport, pins the
stage where it was, and lets the frame go back once the exit animation has
ended. It keys off the registry's `data-slot` names, so neither the components
nor the examples know about it. Popups that are not modal (menus, popovers,
selects, tooltips) still open inside the frame: their example's `height` floor
gives them room. `check:embeds` checks both.

## CI

`.github/workflows/ci.yml` (its comment header describes every job) runs on pull requests and on
a manual run: Checks (Biome, `typecheck`, `test`, `build`), Bases, Frameworks, Registry smoke
(one per base, and Vue's and Angular's) and Site export.
A push to `main` runs no tests, only the Trigger www build job (main is what its PR tested;
`guidelines/repository.md#ci`). Until Epic #255 a run took ~16 min, almost all of it
`check:embeds` (~16 min per base, one example at a time) and the smoke test (~5 min in Checks);
both are now spread over jobs:

- **Bases** is a matrix of base × shard: `check:embeds --shard n/5` checks a round-robin fifth
  of the examples (`examples/shared/scripts/shard.ts`). Run one shard locally with
  `FRAGIOLA_BASE=base pnpm --filter examples-react check:embeds --shard 2/5`. Changing the
  count changes the `shard:` list and the `/5` together; raise it when the slowest shard passes
  about 4 min (a shard costs ~30–45 s of container start and install). Never run several pages
  at once in one shard: the checks measure timing and layout.
- **Frameworks** is a matrix of framework × shard the same way (`check:embeds --shard n/4`, Epic
  #280: one job per framework took ~15 min once the specials and blocks were ported).
- **Registry smoke** is one job per base (`pnpm registry:smoke --base <base>`), the four
  scaffolds installed at once, and one per other framework (`--framework vue`, `--framework
  angular`).
- The Playwright jobs run in `mcr.microsoft.com/playwright:v<version>-noble` (`--user 1001`),
  its tag the `playwright` version of `examples/react`; no job runs `playwright install`.
- `site/tests/ci-workflow.test.ts` pins all of it: the image tag, every base in both matrices,
  every other framework in the Frameworks and framework smoke matrices, the exact `fragiola`
  version the Angular smoke runs, the shard list against the count, no test job on a push.
- Pushing a change under `.github/workflows/` needs a token with the `workflow` scope, or a
  push over SSH.

## Verification commands

| command | does |
|---|---|
| `pnpm install` | install dependencies |
| `pnpm dev` | the playground (`apps/playground`): every example and scenario, live |
| `pnpm check` | Biome lint + format + assist (non-mutating) |
| `pnpm check:fix` | Biome check with auto-fix |
| `pnpm typecheck` | `pnpm -r typecheck` (TypeScript, no emit, once per base) |
| `pnpm test` | `pnpm -r test` (guard tests) |
| `pnpm build` | `pnpm -r build` (production build) |
| `pnpm registry:build` | build the registry JSON files of every base (`packages/registry/dist/r`, `dist/r/<base>`) |
| `pnpm registry:smoke [--base <base>]` | install every registry item of every base (or of one) with the real shadcn CLI |
| `pnpm site:export --base /ui --out <dir>` | the export fragiola.com builds from, every base and framework included, validated against its contract (v1.10, fragiola/www `CONTRACT.md`) |
| `pnpm site:dev --base /ui --port <n>` | the examples app of every base with hot reload, for fragiola.com's dev server (a proxy on `<n>`, one Vite server per base on the next ports) |
| `pnpm --filter examples-vue typecheck` / `examples-angular typecheck` | the framework's registry sources and examples with its own checker (vue-tsc; ngc, strict templates) |
| `pnpm --filter examples-vue build && pnpm --filter examples-vue check:embeds` | the Vue embed app and its examples in a real iframe (the same for `examples-angular`) |
| `pnpm registry:smoke --framework vue` | install every Vue item with the real shadcn-vue CLI into a Vite + Vue project, then vue-tsc and vite build it |
| `pnpm registry:smoke --framework angular` | install every Angular item with the pinned `fragiola add` into a fresh Angular 22 app, then `ng build` it |
| `pnpm --filter examples-react check:embeds [--shard n/N]` | every example (or a shard of them) in a real iframe, as a v1.2 host shows it, and every modal example promoted by a v1.3 host (needs `playwright install chromium` locally; CI runs it in Playwright's image, see `.github/workflows/ci.yml`) |
