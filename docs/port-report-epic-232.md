# Port Report — Epic #232: The Older Special Components on Their Packages' Newest Versions

## Summary

Two issues, one Epic, no new dependency: the three special items whose package had a newer
release move to it, and the layer uses what the releases add. Grid Layout and Data Grid
(0.1.0) and the six specials of Epics #201–#219 were already on their newest version.

| item | before | after | the package's change | what the layer did |
|---|---|---|---|---|
| `dockable` | `^0.3.0` | `^0.4.0` | `data-tabset-active` on a tab and its panel; one `renderSplitter` on `Root`; `PopoutTrigger` inside a `Border`; F2 calls a tab's `onRenameRequest`; an editor inside a tab button keeps its keys and pointer | below (Issue #230) |
| `splitter` | `^0.1.0` | `^0.2.0` | Enter on a separator toggles the panel after it when the panel before is not collapsible | nothing to change: no part, template, example or scenario handles Enter; examples and docs say it, `check:embeds` drives it (Issue #231) |
| `tree` | `^0.1.0` | `^0.1.1` | a cascade check leaves disabled descendants (and what is under them) as they are | nothing to change: no example or scenario has a disabled descendant under a cascade (the checkboxes scenario's disabled item is a root); the docs say it (Issue #231) |

Every range moved in one change per package: the registry's, the examples' and the
playground's manifests, the items' `dependencies` (and the blocks that name a package:
`builder-03` Dockable and Tree, `application-shell-04` and `data-02` Tree), the S8 exclusions to the new exact versions (core and React), the lockfile
and the docs pages' ranges. `tests/special.test.ts` reads each range from the registry's
manifest, so it held them without an edit.

## Dockable 0.4 (Issue #230)

- **The active tabset's marker.** `dock.tabMarker` read the TabSet's `data-active` through
  an ancestor (`in-data-active:group-data-selected/tab:block`). It now reads the tab's own
  state through its named group: `group-data-tabset-active/tab:group-data-selected/tab:block`.
  Same look; `check:embeds` asserts the marker shows under the selected tab of the tabset
  last pressed and nowhere else, and `tests/dock.test.ts` refuses `in-data-active` in the
  family.
- **One splitter renderer.** `Row` defaulted `renderSplitter` per row; `Root` now passes one
  for every row (root, nested, a popout's), and `Row` forwards nothing of its own. A row's
  own `renderSplitter` still wins. `BorderContent` keeps its own default: a border's splitter
  is not a row's (0.4's root renderer covers rows only).
- **The border's popout.** `Template.Simple`'s border strip gets `PopoutTrigger` after its
  overflow menu: it pops the open border tab out, and renders nothing while the border is
  closed or the tab may not pop out. Not a prop (the template stays at three). The
  `dockable` example's "Activity" border shows it; `check:embeds` opens the border, presses
  the button, waits for the window and docks the tab back from it.
- **F2 rename.** `Dockable.TabRename`, a new part: the registry's `Input` in a `Field.Root` /
  `Field.Row` frame, as Tree's `Rename`, with three new `dock` members (`tabRename`,
  `tabRenameFrame`, `tabRenameInput`). The frame and the control share Tree's values
  (`tests/special.test.ts` pins them); the root is `w-36` instead of Tree's `flex-1`, since a
  tab sizes to its content. It opens focused with the label selected; Enter runs
  `tab.rename`, Escape cancels, both give focus back to the tab; leaving it commits; an empty
  or refused name marks it invalid and keeps it open. The rename state stays the app's: the
  `dockable-custom-template` example (the workbench) opens it from `onRenameRequest` and a
  double click, after `model.can("tab.rename")`. `check:embeds` drives F2, the selection,
  Enter, Escape and the focus.
- **Registry.** The item now depends on `@fragiola/field` and `@fragiola/input` (the bases
  guard asks for every `#/` import).

## Additions, nothing removed

The public API of the three items lost nothing. Added: `Dockable.TabRename`; `Root`'s
`renderSplitter` (the package's prop, now defaulted to the styled splitter); the border's
popout button in `Dockable.Template.Simple`; the `dock` members `tabRename`,
`tabRenameFrame`, `tabRenameInput`. `Row` no longer defaults `renderSplitter` itself: the
same splitter reaches it from `Root`, and a `renderSplitter` given to `Row` still wins.

## Decisions

- **The border's popout lives in Template.Simple**, not only in an example. Template.Simple
  already promised "popout windows with their trigger, each shown only while the model allows
  it"; 0.4 makes the trigger work in a border, so leaving it out would keep a gap the package
  closed. It adds no prop and renders nothing where it cannot act (a closed border, a tab
  that is not poppable, popouts unsupported), so the Create band and the blocks look the
  same. Discarded: a scenario-only button (not shown to readers, not driven by
  `check:embeds`).
- **Docking back goes to the main layout's tabsets**, not to the border the tab came from:
  that is the package's dock-back target, and the layer does not change it. The driver
  asserts the tab is back in the layout and the window closed.
- **The rename editor is a part, the rename state an example.** As Tree, the styled field
  ships; whether a tab renames on F2 or a double click is the app's, so `Template.Simple`
  gets no rename prop.
- **The workbench example shows the rename**, rather than a new example: renaming a file is
  what a workbench does, and it already composes its own tab.
- **The Splitter and Tree layers are unchanged.** Splitter 0.2 needs no code (nothing handles
  Enter); `splitter` and `splitter-ide` already had a collapsible panel after a
  non-collapsible one, which Enter now reaches. Tree 0.1.1 is a fix inside the package.

## Verification

- `pnpm check` (13 warnings, all present on `main`), `pnpm typecheck` (both bases),
  `pnpm test`, `pnpm build`.
- `pnpm registry:build`: `dockable.json`, `splitter.json` and `tree.json` depend on
  `@fragiola/dockable-react@^0.4.0`, `@fragiola/splitter-react@^0.2.0` and
  `@fragiola/tree-react@^0.1.1` on both bases.
- `pnpm registry:smoke`, `check:embeds` and `check:create` on both bases
  (`FRAGIOLA_BASE=base` for Base UI), and `pnpm site:export --base /ui --out <dir>`.
