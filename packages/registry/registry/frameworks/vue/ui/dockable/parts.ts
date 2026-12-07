import { Dockable as DockablePrimitive } from "@fragiola/dockable-vue";

// Dockable's parts, styled, in Vue (React's: ui/dockable/parts.tsx, which
// says what each one adds). Behaviour, accessibility, measurement and drag
// and drop come from @fragiola/dockable-vue; appearance comes from the
// `dock` family. Each part wraps the primitive of the same name and only
// adds its member's classes — `as`, the `#render` slot, listeners and the
// rest pass through, and each part is generic over the registry type
// (`<script setup generic>`), inferred from its node.
//
// The adapter's own idioms replace React's: a scoped default slot for a
// children function (`v-slot="{ node }"`, `v-slot="{ tab }"`), the
// `#splitter`, `#bar` and `#content` slots for `renderSplitter`, `renderBar`
// and `renderContent`, listeners for handlers. A class is a value (a
// string, an array, an object), never a function of the state: the
// adapter's parts style their state through their `data-*` attributes.
//
// The pieces the package leaves to the app — a tab's close button, the
// tabset's maximize button, the overflow menu, a tab's rename field — are
// parts here too, built on Clickable, DropdownMenu, Field and Input. Each
// asks the model before it renders (`model.can`) and acts through a command
// (`model.run`), reading the model with `useModelState`. Their accessible
// names are English defaults; a consumer's `aria-label` wins.
//
// The model API (createModel, commands, types) is not re-exported: it is
// imported from the package, the single source for it.

export { default as Border } from "./dockable-border.vue";
export { default as BorderContent } from "./dockable-border-content.vue";
export { default as Borders } from "./dockable-borders.vue";
export { default as DropIndicator } from "./dockable-drop-indicator.vue";
export { default as EdgeIndicator } from "./dockable-edge-indicator.vue";
export { default as MaximizeTrigger } from "./dockable-maximize-trigger.vue";
export { default as Panel } from "./dockable-panel.vue";
export { default as Popout } from "./dockable-popout.vue";
export { default as PopoutTrigger } from "./dockable-popout-trigger.vue";
export { default as Root } from "./dockable-root.vue";
export { default as Row } from "./dockable-row.vue";
export { default as Splitter } from "./dockable-splitter.vue";
export { default as Tab } from "./dockable-tab.vue";
export { default as TabClose } from "./dockable-tab-close.vue";
export { default as TabLabel } from "./dockable-tab-label.vue";
export { default as TabList } from "./dockable-tab-list.vue";
export { default as TabOverflowMenu } from "./dockable-tab-overflow-menu.vue";
export { default as TabOverflowTrigger } from "./dockable-tab-overflow-trigger.vue";
export { default as TabRename } from "./dockable-tab-rename.vue";
export { default as TabSet } from "./dockable-tab-set.vue";
export { default as TabSetActions } from "./dockable-tab-set-actions.vue";
export { default as TabSetContent } from "./dockable-tab-set-content.vue";
export { default as TabSetHeader } from "./dockable-tab-set-header.vue";

// Structural or behavioural only — no look to add: the panel layer and the
// drag and drop helpers the app gives its own look.
const { Panels, DragGroup, DragSource, DropZone } = DockablePrimitive;

export { DragGroup, DragSource, DropZone, Panels };
