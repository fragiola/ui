import { execFileSync } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import { chromium, type Frame, type Locator, type Page } from "playwright";
import {
    baseFromEnv,
    baseOutputDir,
} from "../../../packages/registry/bases.ts";
import { THEMES } from "../src/meta/gallery.ts";
import { currentFramework, exampleApp } from "./example-apps.ts";
import { inShard, parseShard } from "./shard.ts";

// `pnpm check:embeds [--width <px>] [--floors] [--screenshots <dir>] [--shard <n>/<N>] [id…]`
//
// Builds a framework's embed app under a real base (/ui/embed/<framework>/),
// hosts every example it renders in an iframe the way the site does, and
// checks what the contract asks of it (§5). The framework is the app it runs
// in (`pnpm --filter examples-vue check:embeds`) or FRAGIOLA_FRAMEWORK
// (scripts/example-apps.ts); every check below is keyed on an example's id
// and the DOM, so Vue and Angular are held to React's checks at the same ids:
//
//   - `ready` exactly once, before any `resize`; at least one `resize` for a
//     `flow` example (and a content height from it), none for `fill`
//   - `?theme=` applied before the example renders; missing or unknown →
//     the first light theme; a `theme` message applied without a reload
//   - no console error, no page error, no request outside the base (except
//     the avatar's deliberately broken image and its remote images)
//   - the chart draws its three charts (ECharts' SVG renderer)
//   - every block (level `blocks`) at 375, 768 and 1280px wide: the page
//     never scrolls sideways, nothing reaches outside the frame (except
//     inside a box that scrolls sideways), and no box that hides its
//     overflow has more content than room; then its controls are used
//     (BLOCK_USES, one driver per block)
//   - every popup of an overlay example opens at the manifest's `height`
//     exactly as it does in a very tall frame — same size, same side, same
//     offset from its trigger, nothing clipped or scrolling. Base UI fits a
//     popup into the space left (flip, shift, `--available-height`), so a
//     floor that is too low shows up as a moved or squeezed popup
//
// --floors      for each overlay example, report the lowest frame height at
//               which every popup passes, and each example's content height
// --screenshots write one PNG per example and theme, and one per open
//               popup, for a human to look at
// --width       the frame's width (default 720, the docs column)
// --shard n/N   check only the n-th of N round-robin slices of the examples
//               selected (scripts/shard.ts); CI runs one shard per job
//
// Needs a Chromium: `pnpm exec playwright install chromium`.
const FRAMEWORK = currentFramework();
const APP = exampleApp(FRAMEWORK).dir;
// The selected base's app where a v1.8 host serves it (contract §5.6): the
// default base at /ui/embed/react/, another at /ui/embed/react/<base>/. Vue
// and Angular are on Fragiola Primitives only (frameworks.ts): at
// /ui/embed/<framework>/.
const BASE_DIR = FRAMEWORK.default
    ? baseOutputDir(baseFromEnv(process.env))
    : "";
const BASE = `/ui/embed/${FRAMEWORK.name}/${BASE_DIR ? `${BASE_DIR}/` : ""}`;
const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
        floors: { type: "boolean", default: false },
        screenshots: { type: "string" },
        // The docs column is about 720px wide; the gallery's stage is wider.
        width: { type: "string", default: "720" },
        shard: { type: "string" },
    },
});
const SHARD = parseShard(values.shard);
const WIDTH = Number(values.width);
// A frame tall enough that every popup opens where it wants to.
const ROOM = 1400;
// Where the floor search starts for a `fill` example, which has no content
// height to start from: its frame IS its height.
const FILL_FROM = 240;

// The modal examples (dialog, alert-dialog, drawer) are not here: their
// popups cover the site's page, promoted (MODALS, below), so their frame
// needs no room for them.
//
// How each overlay example opens its popups. `click` finds every trigger in
// the stage (`aria-haspopup`, a combobox, a navigation trigger), opens it,
// checks the popup and one level of submenus, and closes it again.
type Opener = "click" | "hover" | "contextmenu";
const OVERLAYS: Record<string, Opener> = {
    select: "click",
    combobox: "click",
    // The destination's suggestions (its Trigger); the disabled one opens
    // nothing.
    autocomplete: "click",
    "dropdown-menu": "click",
    "context-menu": "contextmenu",
    popover: "click",
    tooltip: "hover",
    // The author link's card (no role: supplementary content of the link).
    "hover-card": "hover",
    // Every menu of the bar, each from its item.
    menubar: "click",
    "navigation-menu": "click",
    // The team switcher, the user menu and each project's actions. Its own
    // Trigger opens nothing on desktop (it collapses the column); it comes
    // last in the markup, so every menu is checked expanded first.
    sidebar: "click",
    // The overflow menu of the narrow tabset (a DropdownMenu); the other
    // header buttons open no popup.
    dockable: "click",
    // The sign-up card's plan Select; its Invite Dialog is promoted
    // (MODALS) and only its box is checked here.
    "component-showcase": "click",
    // The pickers: each trigger opens its calendar in a non-modal dialog
    // (the date pickers' input variants from their icon button).
    "date-picker": "click",
    "date-picker-input": "click",
    "date-range-picker": "click",
    "date-range-picker-input": "click",
    "month-picker": "click",
    "month-range-picker": "click",
    "year-picker": "click",
    "year-range-picker": "click",
    // The color picker popover: its swatch trigger opens the picker's
    // controls in a non-modal dialog.
    "color-picker-popover": "click",
    // The selects of thousands of items and the cascade: each opens its
    // list (the virtual ones render the rows in view).
    "cascade-select": "click",
    "select-virtual": "click",
    "combobox-virtual": "click",
    "autocomplete-virtual": "click",
};

// The examples whose rows are dragged in the frame: a row, and the folder it
// is dropped on.
const DRAGS: Record<string, { row: string; folder: string }> = {
    tree: { row: "README.md", folder: "components" },
    "tree-file-explorer": { row: "README.md", folder: "docs" },
};

// Adds two toasts from the example's buttons and checks that each one lies
// inside the frame, the region is named, and the frontmost is the newest.
async function driveToasts(page: Page, frame: Frame): Promise<string[]> {
    const found: string[] = [];
    await frame.getByRole("button", { name: "Save draft" }).click();
    await page.waitForTimeout(400);
    await frame.getByRole("button", { name: "Go offline" }).click();
    await page.waitForTimeout(600);
    if (
        (await frame.getByRole("region", { name: "Notifications" }).count()) !==
        1
    )
        found.push("no region named Notifications");
    const toasts = await frame.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('[data-slot="toast"]')].map(
            (el) => {
                const r = el.getBoundingClientRect();
                return {
                    text: el.textContent ?? "",
                    inView:
                        r.left >= 0 &&
                        r.top >= 0 &&
                        r.right <= window.innerWidth &&
                        r.bottom <= window.innerHeight,
                    top: r.top,
                };
            },
        ),
    );
    if (toasts.length !== 2) found.push(`${toasts.length} toasts, not 2`);
    for (const toast of toasts)
        if (!toast.inView)
            found.push(`toast "${toast.text.slice(0, 20)}" outside the frame`);
    const [newest, older] = toasts;
    if (newest && older && !newest.text.includes("Connection lost"))
        found.push("the newest toast is not first");
    if (newest && older && older.top >= newest.top)
        found.push("the older toast does not peek above the newest");
    // By its slot: Base UI hides a toast's Close from assistive technology
    // while the stack is collapsed (aria-hidden).
    await frame.locator('[data-slot="toast-close"]').first().click();
    return found;
}

// Drags a tree row onto the middle of a folder's row with the mouse, and
// tells whether the row is now inside the folder (an expanded one: a
// collapsed folder renders no children).
async function dragInto(
    page: Page,
    frame: Frame,
    row: string,
    folder: string,
): Promise<boolean> {
    const content = (name: string) =>
        frame
            .getByRole("treeitem", { name, exact: true })
            .locator(":scope > [data-tree-part=content]");
    const from = await content(row).boundingBox();
    const to = await content(folder).boundingBox();
    if (!from || !to) return false;
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(from.x + from.width / 2, from.y - 8, { steps: 4 });
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, {
        steps: 8,
    });
    await page.mouse.up();
    await page.waitForTimeout(150);
    return (
        (await frame
            .getByRole("treeitem", { name: folder, exact: true })
            .getByRole("treeitem", { name: row, exact: true })
            .count()) === 1
    );
}

// The Grid Layout examples, dragged in the frame: a card moved by its
// handle (the template), or a widget brought in from a drag source (the
// builder).
const GRID_DRAGS: Record<string, { handle: string } | { source: string }> = {
    "grid-layout": { handle: "Move Revenue" },
    "grid-layout-dashboard-builder": { source: "Metric widget" },
};

// Drags a card by its handle a third of the grid across (a card moved
// down would settle back up: the layout compacts), or a drag source onto the
// grid's empty bottom-end corner, with the mouse; tells whether the card
// moved, or the grid has one more item.
async function dragGrid(
    page: Page,
    frame: Frame,
    drag: { handle: string } | { source: string },
): Promise<boolean> {
    const items = frame.locator("[data-grid-layout-part=item]");
    const count = await items.count();
    const start = frame.getByLabel(
        "handle" in drag ? drag.handle : drag.source,
        { exact: true },
    );
    const from = await start.first().boundingBox();
    const grid = await frame
        .locator("[data-grid-layout-part=root]")
        .boundingBox();
    if (!from || !grid) return false;
    const card =
        "handle" in drag
            ? frame
                  .locator("[data-grid-layout-part=item]")
                  .filter({ has: start.first() })
            : undefined;
    const before = card ? await card.boundingBox() : null;
    const x = from.x + from.width / 2;
    const y = from.y + from.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 8, y + 8, { steps: 4 });
    if ("handle" in drag) {
        await page.mouse.move(x + grid.width / 3, y + 8, { steps: 10 });
    } else {
        await page.mouse.move(
            grid.x + grid.width - 80,
            grid.y + grid.height - 40,
            { steps: 10 },
        );
    }
    await page.mouse.up();
    await page.waitForTimeout(400);
    if (card && before) {
        const after = await card.boundingBox();
        return !!after && Math.abs(after.x - before.x) > 20;
    }
    return (await items.count()) === count + 1;
}

// The Dockable examples, used in the frame (Dockable 0.4): the template's
// border pops its open tab out into a window, and the window docks it back
// into the layout; the workbench renames a file tab with F2 (Enter keeps the
// name, Escape drops it, and focus goes back to the tab either way).
const DOCK_USES: Record<
    string,
    (page: Page, frame: Frame) => Promise<string[]>
> = {
    dockable: async (page, frame) => {
        const found: string[] = [];
        // The active tabset's marker, from the tab's `data-tabset-active`:
        // under the selected tab of the tabset last pressed, and only there.
        await frame
            .locator("[data-slot=dockable-tab]", { hasText: "Roadmap" })
            .click();
        // A framework may render the press a frame later (Angular,
        // zoneless): the marker is read once it has.
        await frame.waitForTimeout(100);
        const marked = await frame.evaluate(() =>
            [
                ...document.querySelectorAll<HTMLElement>(
                    "[data-slot=dockable-tab] > span[aria-hidden]",
                ),
            ]
                .filter((mark) => getComputedStyle(mark).display !== "none")
                .map((mark) => mark.parentElement?.textContent),
        );
        if (marked.length !== 1 || marked[0] !== "Roadmap")
            found.push(`the marker is under ${JSON.stringify(marked)}`);
        const border = frame.locator("[data-slot=dockable-border]");
        const activity = border.locator("[data-slot=dockable-tab]", {
            hasText: "Activity",
        });
        await activity.click();
        const trigger = border.locator("[data-slot=dockable-popout-button]");
        if ((await trigger.count()) !== 1)
            return ["the open border shows no pop out button"];
        const opened = page.context().waitForEvent("page", { timeout: 5000 });
        await trigger.click();
        const popup = await opened.catch(() => undefined);
        if (!popup) return ["the border's pop out button opened no window"];
        await frame.waitForTimeout(300);
        if ((await activity.count()) !== 0)
            found.push("the popped-out border tab is still in the strip");
        // The window's own trigger docks the tab back (and closes it).
        const dock = popup.getByRole("button", { name: "Dock back" });
        await dock.waitFor({ timeout: 5000 }).catch(() => undefined);
        if ((await dock.count()) !== 1) {
            found.push("the window shows no Dock back button");
            await popup.close();
        } else await dock.click();
        await frame.waitForTimeout(500);
        // Dockable docks it back into the main layout's tabsets, not into
        // the border it came from (the package's dock-back target).
        const back = frame.locator("[data-slot=dockable-tab]", {
            hasText: "Activity",
        });
        if ((await back.count()) !== 1 || !popup.isClosed())
            found.push("the tab did not dock back from its window");
        return found;
    },
    "dockable-custom-template": async (page, frame) => {
        const found: string[] = [];
        const tab = (label: string) =>
            frame.locator("[data-slot=dockable-tab]", { hasText: label });
        await tab("app.tsx").click();
        await page.keyboard.press("F2");
        // A framework may render the request a frame later (Angular,
        // zoneless): the field is looked for once it has.
        await frame.waitForTimeout(100);
        const field = frame.getByRole("textbox", { name: "Rename app.tsx" });
        if ((await field.count()) !== 1)
            return ["F2 on a file tab opens no rename field"];
        if (
            !(await field.evaluate((el) => el === document.activeElement)) ||
            (await field.evaluate(
                (el: HTMLInputElement) =>
                    (el.selectionEnd ?? 0) - (el.selectionStart ?? 0),
            )) !== "app.tsx".length
        )
            found.push("the rename field does not open focused and selected");
        await page.keyboard.type("main.tsx");
        await page.keyboard.press("Enter");
        await frame.waitForTimeout(100);
        if ((await tab("main.tsx").count()) !== 1)
            found.push("Enter did not rename the tab");
        const focused = () =>
            tab("main.tsx").evaluate((el) => el === document.activeElement);
        if (!(await focused())) found.push("Enter left focus off the tab");
        await page.keyboard.press("F2");
        await frame.waitForTimeout(100);
        await page.keyboard.type("dropped.tsx");
        await page.keyboard.press("Escape");
        await frame.waitForTimeout(100);
        if (
            (await tab("main.tsx").count()) !== 1 ||
            (await tab("dropped.tsx").count()) !== 0
        )
            found.push("Escape did not keep the name");
        if (!(await focused())) found.push("Escape left focus off the tab");
        return found;
    },
};

// The Splitter examples, used in the frame (Splitter 0.2): Enter on a
// separator whose panel before is not collapsible toggles the panel after
// it, once per press — nothing in the layer or the example handles Enter
// itself, which would toggle it twice.
const SPLITTER_USES: Record<
    string,
    (page: Page, frame: Frame) => Promise<string[]>
> = {
    "splitter-ide": async (page, frame) => {
        const found: string[] = [];
        const terminal = frame.locator(
            "[data-slot=splitter-panel]:has(> section[aria-label=Terminal])",
        );
        const collapsed = async () =>
            (await terminal.getAttribute("data-collapsed")) !== null;
        if (await collapsed()) return ["the terminal starts collapsed"];
        await frame
            .getByRole("separator", { name: "Resize the terminal" })
            .focus();
        await page.keyboard.press("Enter");
        await frame.waitForTimeout(300);
        const height = (await terminal.boundingBox())?.height ?? -1;
        if (!(await collapsed()) || height > 1)
            found.push(
                `Enter on the editor's rule did not collapse the terminal (${height}px)`,
            );
        await page.keyboard.press("Enter");
        await frame.waitForTimeout(300);
        if (await collapsed())
            found.push("a second Enter did not expand the terminal");
        return found;
    },
};

// The Data Grid examples, used in the frame: a header sorted by a click and
// a page turned (the template), a column filtered by typing (the
// directory). Each tells whether the grid answered.
const GRID_USES: Record<string, (frame: Frame) => Promise<boolean>> = {
    "data-grid": async (frame) => {
        const header = frame.getByRole("columnheader", { name: "Customer" });
        await header.click({ position: { x: 24, y: 12 } });
        await frame
            .getByRole("button", { name: "Page 2", exact: true })
            .click();
        await frame.waitForTimeout(150);
        return (
            (await header.getAttribute("aria-sort")) === "ascending" &&
            (await frame.getByText("Page 2 of 24").count()) === 1
        );
    },
    "data-grid-people-directory": async (frame) => {
        const filter = frame.getByRole("textbox", { name: "Filter Name" });
        await filter.click();
        await filter.pressSequentially("Ada");
        await frame.waitForTimeout(150);
        const count = await frame.getByTestId("count").textContent();
        return count !== null && !count.startsWith("300 of");
    },
};

// Drags from one element to another with the mouse, in small steps so the
// package's activation distance and collision run as for a hand.
async function dragTo(
    page: Page,
    from: Locator,
    to: Locator,
    options: { hold?: (page: Page) => Promise<void> } = {},
): Promise<boolean> {
    const a = await from.boundingBox();
    const b = await to.boundingBox();
    if (!a || !b) return false;
    const x = a.x + a.width / 2;
    const y = a.y + a.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 6, y + 6, { steps: 4 });
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, {
        steps: 12,
    });
    await options.hold?.(page);
    await page.mouse.up();
    await page.waitForTimeout(250);
    return true;
}

// The DnD examples, used in the frame: a row sorted by its grip with the
// mouse and from the keyboard (the template); a file dropped in a folder
// that takes it, refused by one that does not (the drop zones); two tiles
// swapped (the swappable); a card moved into the other list while the
// overlay shows its copy (the board). Each returns what went wrong.
const DND_USES: Record<
    string,
    (page: Page, frame: Frame) => Promise<string[]>
> = {
    dnd: async (page, frame) => {
        const found: string[] = [];
        const rows = frame.locator("[data-slot=dnd-item]");
        const names = async () =>
            rows.evaluateAll((all) =>
                all.map((row) => row.getAttribute("aria-label")),
            );
        const start = await names();
        await dragTo(
            page,
            frame.getByRole("button", {
                name: "Move Write the launch brief",
            }),
            rows.nth(2),
        );
        const dragged = await names();
        if (dragged[0] === start[0])
            found.push("the first row dragged by its grip did not move");
        // From the keyboard: grab the first grip, down once, drop.
        const first = dragged[0];
        await frame.getByRole("button", { name: `Move ${first}` }).focus();
        await page.keyboard.press("Space");
        await page.waitForTimeout(50);
        await page.keyboard.press("ArrowDown");
        await page.waitForTimeout(50);
        await page.keyboard.press("Space");
        await page.waitForTimeout(250);
        if ((await names())[1] !== first)
            found.push("Space, ArrowDown and Space did not move a row down");
        return found;
    },
    "dnd-drop-zones": async (page, frame) => {
        const found: string[] = [];
        const folder = (name: string) =>
            frame.getByRole("region", { name, exact: true });
        const file = (name: string) =>
            frame.locator(`[data-slot=dnd-item][aria-label="${name}"]`);
        // A document held over Images: refused, in danger, and not dropped.
        let refused = false;
        await dragTo(page, file("brief.pdf"), folder("Images"), {
            hold: async () => {
                await page.waitForTimeout(100);
                refused = await folder("Images").evaluate(
                    (el) =>
                        el.hasAttribute("data-dnd-refused") &&
                        el.classList.contains("palette-danger"),
                );
            },
        });
        if (!refused) found.push("Images does not refuse a document in danger");
        if ((await folder("Images").locator(file("brief.pdf")).count()) !== 0)
            found.push("a refused document dropped in Images");
        // An image into Images, and a document into the Archive.
        let over = false;
        await dragTo(page, file("cover.png"), folder("Images"), {
            hold: async () => {
                await page.waitForTimeout(100);
                over = await folder("Images").evaluate((el) =>
                    el.hasAttribute("data-dnd-over"),
                );
            },
        });
        if (!over) found.push("Images does not show the drop outline");
        if ((await folder("Images").locator(file("cover.png")).count()) !== 1)
            found.push("an image did not drop in Images");
        await dragTo(page, file("notes.md"), folder("Archive"));
        if ((await folder("Archive").locator(file("notes.md")).count()) !== 1)
            found.push("a document did not drop in the Archive");
        if (!(await frame.getByRole("status").textContent())?.includes("moved"))
            found.push("the drop is not announced");
        return found;
    },
    "dnd-swappable": async (page, frame) => {
        const found: string[] = [];
        const tiles = frame.locator("[data-slot=dnd-item]");
        const names = async () =>
            tiles.evaluateAll((all) =>
                all.map((tile) => tile.getAttribute("aria-label")),
            );
        await dragTo(page, tiles.nth(0), tiles.nth(2));
        const after = await names();
        if (after[0] !== "Visitors" || after[2] !== "Revenue")
            found.push(`the first and third tiles did not swap: ${after}`);
        return found;
    },
    "dnd-board": async (page, frame) => {
        const found: string[] = [];
        const list = (name: string) =>
            frame.getByRole("region", { name, exact: true });
        let overlay = false;
        await dragTo(
            page,
            frame.getByRole("button", { name: "Move Plan the sprint" }),
            list("Done").locator("[data-slot=dnd-item]").first(),
            {
                hold: async () => {
                    await page.waitForTimeout(100);
                    overlay =
                        (await frame
                            .locator("body > [data-slot=dnd-drag-overlay]")
                            .count()) === 1;
                },
            },
        );
        if (!overlay) found.push("no overlay follows the pointer");
        if (
            (await list("Done")
                .locator('[aria-label="Plan the sprint"]')
                .count()) !== 1
        )
            found.push("a card dragged into Done did not land there");
        if ((await frame.locator("[data-slot=dnd-drag-overlay]").count()) !== 0)
            found.push("the overlay stays after the drop");
        return found;
    },
};

// The Query Builder examples, used in the frame: a rule added and removed
// (the template), the deepest group refusing another level (nested), an
// invalid rule fixed (validation), a rule moved by its grip and from the
// keyboard (drag), the SQL following an edit (sql). Each returns what went
// wrong.
const QUERY_USES: Record<
    string,
    (page: Page, frame: Frame) => Promise<string[]>
> = {
    "query-builder": async (_page, frame) => {
        const found: string[] = [];
        const rules = frame.locator("[data-slot=query-builder-rule]");
        const before = await rules.count();
        const root = frame.getByRole("group", { name: "Members filter" });
        await root
            .locator("[data-slot=query-builder-header]")
            .first()
            .getByRole("button", { name: "Add rule" })
            .click();
        if ((await rules.count()) !== before + 1)
            found.push("Rule did not add a rule");
        await rules.last().getByRole("button", { name: "Remove rule" }).click();
        if ((await rules.count()) !== before)
            found.push("Remove rule did not remove it");
        return found;
    },
    "query-builder-nested": async (_page, frame) => {
        const found: string[] = [];
        const groups = frame.locator("[data-slot=query-builder-group]");
        if ((await groups.count()) !== 3)
            found.push(`${await groups.count()} groups, not 3`);
        const deepest = groups
            .last()
            .locator("[data-slot=query-builder-header]")
            .getByRole("button", { name: "Add group" });
        if (!(await deepest.isDisabled()))
            found.push("the deepest group adds a group past maxLevels");
        if (
            (await frame
                .locator('[data-slot=query-builder-not][aria-pressed="true"]')
                .count()) !== 1
        )
            found.push("the negated group's Not is not pressed");
        return found;
    },
    "query-builder-validation": async (_page, frame) => {
        const found: string[] = [];
        const invalid = frame.locator(
            "[data-slot=query-builder-rule][data-invalid]",
        );
        if ((await invalid.count()) !== 2)
            found.push(`${await invalid.count()} invalid rules, not 2`);
        const danger = await invalid
            .first()
            .evaluate((el) =>
                getComputedStyle(el).getPropertyValue("--palette-base"),
            );
        const calm = await frame
            .locator("[data-slot=query-builder-rule]:not([data-invalid])")
            .first()
            .evaluate((el) =>
                getComputedStyle(el).getPropertyValue("--palette-base"),
            );
        if (danger === calm) found.push("an invalid rule is not in danger");
        await invalid
            .first()
            .getByRole("textbox", { name: "Value" })
            .fill("@example.com");
        await invalid.first().getByRole("spinbutton").fill("40");
        if ((await invalid.count()) !== 0)
            found.push("fixing the rules left them invalid");
        if (!(await frame.getByText("Every rule is valid.").isVisible()))
            found.push("the message did not clear");
        return found;
    },
    "query-builder-drag": async (page, frame) => {
        const found: string[] = [];
        const order = async () =>
            frame
                .locator(
                    "[data-slot=query-builder-rule] [data-slot=query-builder-handle]",
                )
                .evaluateAll((all) =>
                    all.map((handle) => handle.getAttribute("aria-label")),
                );
        const start = await order();
        // From the keyboard: grab the first rule, down once, drop.
        await frame.getByRole("button", { name: "Move Title" }).focus();
        await page.keyboard.press("Space");
        await page.waitForTimeout(50);
        await page.keyboard.press("ArrowDown");
        await page.waitForTimeout(50);
        await page.keyboard.press("Enter");
        await page.waitForTimeout(250);
        const moved = await order();
        if (moved[0] === start[0])
            found.push("Space, ArrowDown and Enter did not move the rule");
        if (!(await frame.getByRole("status").textContent())?.includes("Moved"))
            found.push("the move is not announced");
        // With the pointer: the grip onto the nested group's rule.
        let indicator = false;
        await dragTo(
            page,
            frame.getByRole("button", { name: "Move Priority" }),
            frame.getByRole("button", { name: "Move Done" }),
            {
                hold: async () => {
                    await page.waitForTimeout(100);
                    indicator =
                        (await frame
                            .locator("[data-slot=query-builder-drop-indicator]")
                            .count()) === 1;
                },
            },
        );
        if (!indicator) found.push("no drop indicator while dragging");
        const nested = frame
            .locator("[data-slot=query-builder-group]")
            .nth(1)
            .getByRole("button", { name: "Move Priority" });
        if ((await nested.count()) !== 1)
            found.push(
                "the rule dragged by its grip did not land in the group",
            );
        return found;
    },
    "query-builder-sql": async (_page, frame) => {
        const found: string[] = [];
        await frame
            .locator("[data-slot=query-builder-rule]")
            .first()
            .getByRole("textbox", { name: "Value" })
            .fill("Porto");
        if (!(await frame.getByText('["Porto"').isVisible()))
            found.push("the parameters did not follow the edit");
        if (!(await frame.getByText('"city" = $1').isVisible()))
            found.push("the SQL is not a parameterized clause");
        return found;
    },
};

// The Pivot Table examples, used in the frame: a field moved from the
// keyboard and a filter kept to one value (the template), every group
// expanded and the tabular layout (subtotals), a filter cleared (filters),
// a window of a large table scrolled to its end (large), the TSV following
// a collapse (export). Each returns what went wrong.
const PIVOT_USES: Record<
    string,
    (page: Page, frame: Frame) => Promise<string[]>
> = {
    "pivot-table": async (page, frame) => {
        const found: string[] = [];
        const field = (area: string, name: string) =>
            frame.locator(
                `[data-slot=pivot-table-area][data-area=${area}] [data-slot=pivot-table-field][data-field=${name}]`,
            );
        // From the keyboard: Channel grabbed, moved through the places of
        // the areas to the columns' end, dropped.
        await field("unused", "channel").focus();
        await page.keyboard.press("Space");
        await page.waitForTimeout(50);
        for (let step = 0; step < 6; step++) {
            await page.keyboard.press("ArrowRight");
            await page.waitForTimeout(30);
            if (
                (await frame
                    .locator(
                        "[data-slot=pivot-table-area][data-area=cols] [data-slot=pivot-table-drop-indicator]",
                    )
                    .count()) === 1 &&
                (await frame
                    .locator(
                        "[data-slot=pivot-table-area][data-area=cols][data-drop-target]",
                    )
                    .count()) === 1
            )
                break;
        }
        await page.keyboard.press("Enter");
        await page.waitForTimeout(200);
        if ((await field("cols", "channel").count()) !== 1)
            found.push("Space, the arrows and Enter did not move Channel");
        // A filter kept to one value.
        const rows = frame.locator(
            "[data-slot=pivot-table-body] [data-slot=pivot-table-header-cell]",
        );
        const before = await rows.count();
        await frame.getByRole("button", { name: "Filter Region" }).click();
        await frame.getByRole("button", { name: "Only Europe" }).click();
        await page.keyboard.press("Escape");
        await page.waitForTimeout(150);
        if ((await rows.count()) >= before)
            found.push("Only Europe left every region in the table");
        if (
            (await frame
                .getByRole("button", { name: "Filter Region" })
                .getAttribute("data-checked")) === null
        )
            found.push("the filtered field's funnel is not checked");
        return found;
    },
    "pivot-table-subtotals": async (_page, frame) => {
        const found: string[] = [];
        if (
            (await frame
                .getByRole("button", { name: "Expand Europe" })
                .count()) !== 1
        )
            found.push("Europe does not start collapsed");
        await frame.getByRole("button", { name: "Expand all" }).click();
        if (
            (await frame
                .getByRole("button", { name: "Collapse Europe" })
                .count()) !== 1
        )
            found.push("Expand all left Europe collapsed");
        await frame.getByRole("radio", { name: "Tabular" }).click();
        if (
            (await frame
                .locator("[data-slot=pivot-table-table][role=grid]")
                .count()) !== 1
        )
            found.push("Tabular did not lay the rows out in columns");
        return found;
    },
    "pivot-table-filters": async (page, frame) => {
        const found: string[] = [];
        const funnel = (name: string) =>
            frame.getByRole("button", { name: `Filter ${name}` });
        for (const name of ["Channel", "Year"])
            if ((await funnel(name).getAttribute("data-checked")) === null)
                found.push(`the ${name} funnel is not checked`);
        await funnel("Year").click();
        await frame.getByRole("button", { name: "Show all" }).click();
        await page.keyboard.press("Escape");
        await page.waitForTimeout(150);
        if (!(await frame.getByText("Filtered by channel.").isVisible()))
            found.push("Show all did not clear the year's filter");
        if (
            (await frame
                .locator("[data-slot=pivot-table-head]")
                .getByText("2023")
                .count()) !== 1
        )
            found.push("2023 is not back in the table");
        return found;
    },
    "pivot-table-large": async (_page, frame) => {
        const found: string[] = [];
        const rows = frame.locator("[data-slot=pivot-table-body] tr");
        const lines = Number(
            await frame
                .locator("[data-slot=pivot-table-table]")
                .getAttribute("aria-rowcount"),
        );
        if (!(lines > 1000)) found.push(`${lines} lines, not thousands`);
        if ((await rows.count()) > 100)
            found.push(`${await rows.count()} rows in the page, not a window`);
        await frame
            .locator("[data-slot=pivot-table-frame]")
            .evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
        await frame.waitForTimeout(300);
        if (
            !(await frame
                .locator("[data-slot=pivot-table-body]")
                .getByText("Total", { exact: true })
                .isVisible())
        )
            found.push("the end of the table did not render on scroll");
        return found;
    },
    "pivot-table-export": async (_page, frame) => {
        const found: string[] = [];
        const tsv = frame.locator("pre");
        if (!(await tsv.textContent())?.includes("Article"))
            found.push("the TSV does not list the pages");
        await frame.getByRole("button", { name: "Collapse Blog" }).click();
        await frame.waitForTimeout(150);
        if ((await tsv.textContent())?.includes("Article"))
            found.push("the TSV did not follow the collapse");
        return found;
    },
};

// The Event Calendar examples, used in the frame: the views switched
// (template), a day's hidden events opened (month), a span selected into
// an event and an event moved (week), the events of a server loaded and an
// empty month (list), the repeat marks (recurring), a task dropped from
// outside (external drop), another zone picked (time zones). Each returns
// what went wrong.
const EVENT_CALENDAR_USES: Record<
    string,
    (page: Page, frame: Frame) => Promise<string[]>
> = {
    "event-calendar": async (_page, frame) => {
        const found: string[] = [];
        if (
            (await frame
                .locator("[data-slot=event-calendar-time-event]")
                .count()) < 4
        )
            found.push("the week did not draw its timed events");
        await frame.getByRole("radio", { name: "Month" }).click();
        await frame.waitForTimeout(150);
        if (
            (await frame
                .locator("[data-slot=event-calendar-day-grid]")
                .count()) !== 1
        )
            found.push("Month did not show the month's grid");
        await frame.getByRole("radio", { name: "List" }).click();
        await frame.waitForTimeout(150);
        if (
            (await frame
                .locator("[data-slot=event-calendar-list-event]")
                .count()) < 4
        )
            found.push("List did not list the events");
        return found;
    },
    "event-calendar-month": async (_page, frame) => {
        const found: string[] = [];
        const segments = frame.locator("[data-slot=event-calendar-segment]");
        if ((await segments.count()) === 0) found.push("no event shows");
        const more = frame
            .getByRole("button", { name: /^\+\d+ more$/ })
            .first();
        if ((await more.count()) === 0) {
            found.push("no day hides events behind +N more");
            return found;
        }
        await more.click();
        await frame.waitForTimeout(250);
        if (!(await frame.locator("[data-slot=popover-content]").isVisible()))
            found.push("+N more opened no popover");
        else if (
            (await frame
                .locator(
                    "[data-slot=popover-content] [data-slot=event-calendar-list-heading]",
                )
                .count()) !== 1
        )
            found.push("the popover does not name its day");
        return found;
    },
    "event-calendar-week": async (page, frame) => {
        const found: string[] = [];
        const events = frame.locator("[data-slot=event-calendar-time-event]");
        const before = await events.count();
        // Drag over two slots of the first column at 10:00 and 10:30: a new
        // event (inside the business hours, on a weekday).
        const slot = (time: string) =>
            frame
                .locator(`[data-slot=event-calendar-slot][data-time="${time}"]`)
                .first();
        await slot("10:00").scrollIntoViewIfNeeded();
        await dragTo(page, slot("10:00"), slot("10:30"));
        await frame.waitForTimeout(250);
        if ((await events.count()) !== before + 1)
            found.push("a span selected did not become an event");
        // Move the stand-up down by an hour, held by its middle (its edges
        // resize it): its times change.
        const standup = events.filter({ hasText: "Stand-up" });
        const was = await standup.textContent();
        const box = await standup.boundingBox();
        if (box) {
            await page.mouse.move(
                box.x + box.width / 2,
                box.y + box.height / 2,
            );
            await page.mouse.down();
            await page.mouse.move(
                box.x + box.width / 2,
                box.y + box.height / 2 + 8,
                {
                    steps: 4,
                },
            );
            await page.mouse.move(
                box.x + box.width / 2,
                box.y + box.height / 2 + 64,
                {
                    steps: 8,
                },
            );
            await page.mouse.up();
            await frame.waitForTimeout(250);
        }
        if ((await standup.textContent()) === was)
            found.push("the stand-up dragged an hour down did not move");
        return found;
    },
    "event-calendar-list": async (_page, frame) => {
        const found: string[] = [];
        const rows = frame.locator("[data-slot=event-calendar-list-event]");
        await rows
            .first()
            .waitFor({ timeout: 3000 })
            .catch(() => undefined);
        if ((await rows.count()) === 0)
            found.push("the server's events did not load");
        // Two months on, the fake server has nothing: Empty.
        await frame.getByRole("button", { name: "Next month" }).click();
        await frame.waitForTimeout(900);
        await frame.getByRole("button", { name: "Next month" }).click();
        await frame.waitForTimeout(900);
        if (!(await frame.getByText("No meetings").isVisible()))
            found.push("an empty month does not say so");
        return found;
    },
    "event-calendar-recurring": async (_page, frame) => {
        const found: string[] = [];
        if ((await frame.getByLabel("Repeats").count()) < 6)
            found.push("the occurrences of the rules are not all marked");
        return found;
    },
    "event-calendar-external-drop": async (_page, frame) => {
        const found: string[] = [];
        const events = frame.locator("[data-slot=event-calendar-time-event]");
        const before = await events.count();
        await frame
            .getByText("Review invoices", { exact: true })
            .dragTo(
                frame
                    .locator(
                        '[data-slot=event-calendar-slot][data-time="13:00"]',
                    )
                    .first(),
            );
        await frame.waitForTimeout(300);
        if ((await events.count()) !== before + 1)
            found.push("a task dropped on a slot did not become an event");
        else if (
            (await frame
                .getByText("Review invoices", { exact: true })
                .count()) !== 1
        )
            found.push("a planned task stayed in the list");
        return found;
    },
    "event-calendar-time-zones": async (_page, frame) => {
        const found: string[] = [];
        const sync = frame
            .locator("[data-slot=event-calendar-time-event]")
            .filter({ hasText: "Global sync" });
        const was = await sync.textContent();
        await frame.getByRole("combobox", { name: "Time zone" }).click();
        await frame.getByRole("option", { name: "Lisbon" }).click();
        await frame.waitForTimeout(250);
        if ((await sync.textContent()) === was)
            found.push("another zone did not change the event's times");
        return found;
    },
};

// The Gantt examples, used in the frame: a bar moved by the pointer (the
// template), a task selected (project plan), a bar held and moved by the
// keyboard while the drag preview shows (drag), a link drawn between two
// bars (linking), a zoom step (zoom), the striped non-working days and a
// successor pushed (working time), the critical path (critical path), the
// ghosts (baselines), a row moved by the keyboard (reorder), the window of
// a large plan (large). Each returns what went wrong.
const GANTT_USES: Record<
    string,
    (page: Page, frame: Frame) => Promise<string[]>
> = {
    gantt: async (page, frame) => {
        const found: string[] = [];
        if ((await frame.locator("[data-slot=gantt-bar]").count()) < 5)
            found.push("the template drew too few bars");
        if ((await frame.locator("[data-slot=gantt-link]").count()) < 2)
            found.push("the template drew no links");
        const bar = frame.locator("[data-slot=gantt-bar][data-task-id=brief]");
        const before = await bar.boundingBox();
        if (!before) return [...found, "the brief's bar is not drawn"];
        const x = before.x + before.width / 2;
        const y = before.y + before.height / 2;
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + 10, y, { steps: 4 });
        await page.mouse.move(x + 90, y, { steps: 10 });
        if (
            (await frame.locator("[data-slot=gantt-drag-preview]").count()) !==
            1
        )
            found.push("a drag showed no preview");
        await page.mouse.up();
        await frame.waitForTimeout(250);
        const after = await bar.boundingBox();
        if (!after || Math.abs(after.x - before.x) < 20)
            found.push("a dragged bar did not move");
        return found;
    },
    "gantt-project-plan": async (_page, frame) => {
        const found: string[] = [];
        if (
            (await frame
                .locator("[role=columnheader][data-slot=gantt-list-header]")
                .count()) !== 3
        )
            found.push("the list does not head its three columns");
        const cell = frame
            .locator("[data-slot=gantt-row]")
            .filter({ hasText: "Wireframes" })
            .locator("[data-slot=gantt-cell]")
            .first();
        await cell.click();
        await frame.waitForTimeout(150);
        if (
            (await frame
                .locator("[data-slot=gantt-row][data-selected]")
                .filter({ hasText: "Wireframes" })
                .count()) !== 1
        )
            found.push("a press did not select the task");
        return found;
    },
    "gantt-drag": async (page, frame) => {
        const found: string[] = [];
        // The arrows walk from the task's name into its timeline cell.
        await frame
            .locator("[data-slot=gantt-cell]")
            .filter({ hasText: "Polish" })
            .click();
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("Space");
        await frame.waitForTimeout(100);
        if (
            (await frame
                .locator("[data-slot=gantt-bar][data-grabbed]")
                .count()) !== 1
        )
            found.push("Space did not hold the bar");
        if (
            (await frame.locator("[data-slot=gantt-drag-preview]").count()) !==
            1
        )
            found.push("a held bar showed no preview");
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("Enter");
        await frame.waitForTimeout(150);
        const said = (await frame.getByRole("status").textContent()) ?? "";
        if (!/Polish/.test(said))
            found.push(`the keyboard drag was not announced ("${said}")`);
        return found;
    },
    "gantt-linking": async (page, frame) => {
        const found: string[] = [];
        const links = frame.locator("[data-slot=gantt-link]");
        const before = await links.count();
        const from = frame.locator(
            "[data-slot=gantt-bar][data-task-id=images] [data-slot=gantt-link-handle][data-end=finish]",
        );
        const to = frame.locator(
            "[data-slot=gantt-bar][data-task-id=proof] [data-slot=gantt-link-handle][data-end=start]",
        );
        await frame
            .locator("[data-slot=gantt-bar][data-task-id=images]")
            .hover();
        if (!(await dragTo(page, from, to)))
            return [...found, "the link handles are not drawn"];
        if ((await links.count()) !== before + 1)
            found.push("a link drawn between two bars was not added");
        return found;
    },
    "gantt-zoom": async (_page, frame) => {
        const found: string[] = [];
        const units = async () =>
            (
                await frame
                    .locator("[data-slot=gantt-scale-row]")
                    .evaluateAll((rows) =>
                        rows.map((row) => row.getAttribute("data-unit")),
                    )
            ).join(",");
        const was = await units();
        // The roadmap opens at months over weeks: Zoom out reaches years
        // over months, then turns off at the coarsest level.
        const zoomOut = frame.getByRole("button", { name: "Zoom out" });
        for (let i = 0; i < 24 && (await units()) === was; i++) {
            await zoomOut.click();
            await frame.waitForTimeout(60);
        }
        if ((await units()) === was) found.push("Zoom out changed no level");
        for (let i = 0; i < 24 && !(await zoomOut.isDisabled()); i++) {
            await zoomOut.click();
            await frame.waitForTimeout(60);
        }
        if (!(await zoomOut.isDisabled()))
            found.push("Zoom out never turned off at the coarsest level");
        return found;
    },
    "gantt-working-time": async (_page, frame) => {
        const found: string[] = [];
        if (
            (await frame
                .locator("[data-slot=gantt-scale-cell][data-non-working]")
                .count()) < 4
        )
            found.push("no non-working day is marked");
        return found;
    },
    "gantt-critical-path": async (_page, frame) => {
        const found: string[] = [];
        if (
            (await frame
                .locator("[data-slot=gantt-bar][data-critical]")
                .count()) < 3
        )
            found.push("the critical path is not drawn");
        return found;
    },
    "gantt-baselines": async (_page, frame) => {
        const found: string[] = [];
        if ((await frame.locator("[data-slot=gantt-baseline]").count()) !== 4)
            found.push("not every task shows its baseline");
        return found;
    },
    "gantt-reorder": async (page, frame) => {
        const found: string[] = [];
        const names = async () =>
            (
                await frame
                    .locator("[data-slot=gantt-task-name]")
                    .allTextContents()
            ).join("|");
        const was = await names();
        await frame
            .locator("[data-slot=gantt-cell]")
            .filter({ hasText: "Sign-in page" })
            .click();
        await page.keyboard.press("Alt+ArrowDown");
        await frame.waitForTimeout(150);
        if ((await names()) === was)
            found.push("Alt+Down did not move the row");
        return found;
    },
    "gantt-large": async (_page, frame) => {
        const found: string[] = [];
        const rows = await frame.locator("[data-slot=gantt-row]").count();
        if (rows === 0 || rows > 80)
            found.push(`${rows} rows rendered, not the window's`);
        const count = await frame
            .locator("[data-slot=gantt]")
            .getAttribute("aria-rowcount");
        if (Number(count) < 5000)
            found.push(`the treegrid counts ${count} rows`);
        return found;
    },
};

// The Flow examples, used in the frame: a zoom from the controls (the
// template), a connection the rules refuse and one they accept (node
// editor), a group dragged with its child (sub-flows), the lock (minimap),
// a note duplicated from its toolbar (resize and toolbars), a node moved
// from the keyboard (keyboard). Each returns what went wrong.
const FLOW_USES: Record<
    string,
    (page: Page, frame: Frame) => Promise<string[]>
> = {
    flow: async (_page, frame) => {
        const found: string[] = [];
        if ((await frame.locator("[data-slot=flow-node]").count()) !== 6)
            found.push("the template did not draw its six nodes");
        if ((await frame.locator("[data-slot=flow-edge-path]").count()) !== 6)
            found.push("the template did not draw its six edges");
        if (
            (await frame.locator("[data-slot=flow-minimap-node]").count()) !== 6
        )
            found.push("the minimap does not show every node");
        const viewport = frame.locator("[data-slot=flow-viewport]");
        const before = await viewport.getAttribute("style");
        await frame.getByRole("button", { name: "Zoom in" }).click();
        await frame.waitForTimeout(150);
        if ((await viewport.getAttribute("style")) === before)
            found.push("Zoom in did not change the view");
        return found;
    },
    "flow-node-editor": async (page, frame) => {
        const found: string[] = [];
        const edges = frame.locator("[data-slot=flow-edge-path]");
        const handle = (node: string, id: string) =>
            frame.locator(
                `[data-slot=flow-node][data-flow-id=${node}] [data-slot=flow-handle][data-flow-id="${id}"]`,
            );
        const connect = async (from: Locator, to: Locator) => {
            const a = await from.boundingBox();
            const b = await to.boundingBox();
            if (!a || !b) return false;
            await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
            await page.mouse.down();
            await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, {
                steps: 8,
            });
            await page.waitForTimeout(50);
            const refused =
                (await frame
                    .locator("[data-slot=flow-connection-line][data-invalid]")
                    .count()) === 1;
            await page.mouse.up();
            await page.waitForTimeout(100);
            return refused;
        };
        const count = await edges.count();
        // text into a number input: refused, and the line said so
        if (
            !(await connect(
                handle("orders", "text-1"),
                handle("report", "number-0"),
            ))
        )
            found.push(
                "the line did not turn refused over a port of another type",
            );
        if ((await edges.count()) !== count)
            found.push("a text output joined a number input");
        await connect(handle("orders", "text-1"), handle("format", "text-1"));
        if ((await edges.count()) !== count + 1)
            found.push("a text output did not join a text input");
        return found;
    },
    "flow-sub-flows": async (page, frame) => {
        const found: string[] = [];
        const child = frame.locator("[data-slot=flow-node][data-flow-id=api]");
        const label = frame.locator(
            "[data-slot=flow-group][data-flow-id=backend] [data-slot=flow-group-label]",
        );
        const before = await child.boundingBox();
        const at = await label.boundingBox();
        if (!before || !at) return ["the Backend group or its API is missing"];
        await page.mouse.move(at.x + 10, at.y + at.height / 2);
        await page.mouse.down();
        await page.mouse.move(at.x + 10, at.y + at.height / 2 + 40, {
            steps: 6,
        });
        await page.mouse.up();
        await page.waitForTimeout(100);
        const after = await child.boundingBox();
        if (!after || Math.abs(after.y - before.y) < 20)
            found.push("the API did not move with its group");
        return found;
    },
    "flow-minimap": async (_page, frame) => {
        const found: string[] = [];
        if (
            (await frame.locator("[data-slot=flow-minimap-node]").count()) !==
            40
        )
            found.push("the minimap does not show the forty steps");
        const lock = frame.getByRole("button", { name: "Lock" });
        await lock.click();
        if ((await lock.getAttribute("aria-pressed")) !== "true")
            found.push("the lock is not pressed after a click");
        if (
            (await frame
                .locator("[data-slot=flow][data-interactive]")
                .count()) !== 1
        )
            found.push("locking turned the flow's panning and zooming off");
        await lock.click();
        return found;
    },
    "flow-resize-toolbars": async (_page, frame) => {
        const found: string[] = [];
        if (
            (await frame.locator("[data-slot=flow-resize-handle]").count()) !==
            8
        )
            found.push("the selected note shows no resizer");
        await frame.getByRole("button", { name: "Duplicate" }).click();
        await frame.waitForTimeout(100);
        if ((await frame.locator("[data-slot=flow-node]").count()) !== 3)
            found.push("Duplicate did not add a note");
        return found;
    },
    "flow-keyboard": async (page, frame) => {
        const found: string[] = [];
        const node = frame.locator("[data-slot=flow-node][data-flow-id=draft]");
        await node.focus();
        const before = await node.boundingBox();
        await page.keyboard.press("Enter");
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("ArrowDown");
        await page.waitForTimeout(100);
        const after = await node.boundingBox();
        if ((await node.getAttribute("data-selected")) === null)
            found.push("Enter did not select the focused node");
        if (!before || !after || after.y <= before.y)
            found.push("the arrows did not move the node");
        return found;
    },
};

// The examples a landing shows as its showcase (contract §3.5): at the
// width of a landing's content their content is at least this tall, with
// nothing wider than the frame. fragiola.com's home page shows Fragiola
// UI's as one slide of its live preview, whose stage is as tall as the
// tallest slide's manifest `height` (about 720px) and scrolls: a showcase
// shorter than the stage ends above an empty band, so it must outgrow it
// (with room for a taller slide of another project). The manifest `height`
// does not grow with it: that would grow every project's stage.
const SHOWCASES: Record<string, { width: number; minHeight: number }> = {
    "component-showcase": { width: 1152, minHeight: 900 },
};

// The palettes demo's hue form, used: two hues added become `my-palette-1`
// and `my-palette-2` (with their surface twins), real CSS rules in the
// document; each is a new radio, selected when added, and hands its classes
// to the card, whose button, badge, progress bar and switch repaint; the
// code panel shows only the class swap (paletteCode).
async function drivePalettes(frame: Frame): Promise<string[]> {
    const problems: string[] = [];
    const target = frame.locator("[data-palette-target]");
    const code = frame.locator("[data-palette-code]");
    problems.push(
        ...paletteCode(
            (await code.textContent()) ?? "",
            "palette-neutral",
            "palette-surface",
        ),
    );
    const paints = () =>
        target.evaluate((root) => {
            const style = (selector: string) => {
                const el = root.querySelector<HTMLElement>(selector);
                return el ? getComputedStyle(el) : null;
            };
            return {
                button: style("footer button:last-child")?.backgroundColor,
                badge: style('[data-slot="badge"]')?.backgroundColor,
                bar: style('[data-slot="progress-indicator"]')?.backgroundColor,
                switch: style('[role="switch"]')?.backgroundColor,
            };
        });
    const before = await paints();
    const hue = frame.getByRole("slider", { name: "Hue" });
    const add = frame.getByRole("button", { name: "Add palette" });
    const seen: Array<Awaited<ReturnType<typeof paints>>> = [];
    // Hue 0, then hue 120: Home, then twelve large steps of 10.
    for (const [n, steps] of [
        [1, 0],
        [2, 12],
    ] as const) {
        await hue.focus();
        await frame.page().keyboard.press("Home");
        for (let i = 0; i < steps; i++)
            await frame.page().keyboard.press("PageUp");
        await add.click();
        await frame.waitForTimeout(400);
        const name = `my-palette-${n}`;
        const surface = `my-palette-surface-${n}`;
        const ruled = await frame.evaluate(
            (name) =>
                [...document.styleSheets].some((sheet) =>
                    [...sheet.cssRules].some(
                        (rule) =>
                            rule instanceof CSSStyleRule &&
                            rule.selectorText.endsWith(`.${name}`),
                    ),
                ),
            name,
        );
        if (!ruled) problems.push(`no CSS rule for .${name}`);
        const twin = await frame.evaluate(
            (surface) =>
                [...document.styleSheets].some((sheet) =>
                    [...sheet.cssRules].some(
                        (rule) =>
                            rule instanceof CSSStyleRule &&
                            rule.selectorText.endsWith(`.${surface}`),
                    ),
                ),
            surface,
        );
        if (!twin) problems.push(`no CSS rule for .${surface}`);
        const radio = frame.getByRole("radio", { name });
        if ((await radio.getAttribute("aria-checked")) !== "true")
            problems.push(`${name} is not selected after it is added`);
        problems.push(
            ...paletteCode((await code.textContent()) ?? "", name, surface),
        );
        seen.push(await paints());
    }
    const [first, second] = seen;
    for (const part of ["button", "badge", "bar", "switch"] as const) {
        if (!first?.[part] || first[part] === before[part])
            problems.push(`my-palette-1 did not repaint the ${part}`);
        if (!second?.[part] || second[part] === first?.[part])
            problems.push(`my-palette-2 did not repaint the ${part}`);
    }
    await frame.getByRole("radio", { name: "my-palette-1" }).click();
    await frame.waitForTimeout(400);
    if ((await paints()).button !== first?.button)
        problems.push("selecting my-palette-1 again did not repaint it");
    return problems;
}

// The palettes code panel is only the class swap: the card's components in
// the order they render, each with its palette class and nothing else — no
// text, no styling, never the palette's CSS. The attribute is the
// framework's own: React's `className`, Vue's `class`.
function paletteCode(text: string, action: string, control: string): string[] {
    const attr = FRAMEWORK.default ? "className" : "class";
    const expected = [
        "<Card>",
        `  <Badge ${attr}="${action}" />`,
        `  <Field.Root ${attr}="${control}" />`,
        `  <Switch.Root ${attr}="${control}" />`,
        `  <Checkbox.Root ${attr}="${control}" />`,
        `  <Progress.Root ${attr}="${action}" />`,
        "  <Clickable.Button />",
        `  <Clickable.Button ${attr}="${action}" />`,
        "</Card>",
    ].join("\n");
    const problems: string[] = [];
    if (/[{}]|--palette-|:root/.test(text))
        problems.push(`the code panel shows CSS (${action})`);
    if (text.trim() !== expected)
        problems.push(
            `the code panel is not the ${action} outline: ${JSON.stringify(text)}`,
        );
    return problems;
}

// The palettes demo at a landing's width: the card and the code panel side
// by side, the same height, neither scrolling — in both themes, before and
// after adding palettes (the longest class names).
const PALETTES_WIDTH = 1152;
async function palettesSideBySide(
    page: Page,
    floor: number,
    shots?: string,
): Promise<string[]> {
    const problems: string[] = [];
    for (const name of ["light", "dark"]) {
        const frame = await open(page, "palettes", floor, {
            theme: name,
            width: PALETTES_WIDTH,
        });
        for (const stage of ["presets", "added"]) {
            if (stage === "added") {
                const add = frame.getByRole("button", { name: "Add palette" });
                await add.click();
                await add.click();
                await frame.waitForTimeout(400);
            }
            const box = await frame.evaluate(() => {
                const card = document.querySelector<HTMLElement>(
                    "[data-palette-target]",
                );
                const code = document.querySelector<HTMLElement>(
                    "[data-palette-code]",
                );
                if (!card || !code) return null;
                const a = card.getBoundingClientRect();
                const b = code.getBoundingClientRect();
                const scrolls = (el: HTMLElement) =>
                    el.scrollHeight > el.clientHeight ||
                    el.scrollWidth > el.clientWidth;
                return {
                    card: [a.top, a.height, a.left],
                    code: [b.top, b.height, b.left],
                    scrolls: scrolls(card) || scrolls(code),
                    page:
                        document.documentElement.scrollWidth >
                        document.documentElement.clientWidth,
                };
            });
            const at = `at ${PALETTES_WIDTH}px, ${name}, ${stage}`;
            if (!box) {
                problems.push(`${at}: no card or code panel`);
                continue;
            }
            const [cardTop, cardHeight, cardLeft] = box.card;
            const [codeTop, codeHeight, codeLeft] = box.code;
            if ((codeLeft ?? 0) <= (cardLeft ?? 0))
                problems.push(`${at}: the code panel is not beside the card`);
            if (
                Math.abs((cardTop ?? 0) - (codeTop ?? 0)) > 1 ||
                Math.abs((cardHeight ?? 0) - (codeHeight ?? 0)) > 1
            )
                problems.push(
                    `${at}: card ${cardHeight}px and code panel ${codeHeight}px are not the same height`,
                );
            if (box.scrolls) problems.push(`${at}: the card or panel scrolls`);
            if (box.page) problems.push(`${at}: wider than the frame`);
            // The declared height is the frame's floor: above the content it
            // would leave empty space under the demo on the landing.
            const height = await contentHeight(page);
            if (stage === "presets" && floor > height)
                problems.push(
                    `${at}: the ${floor}px floor is over the content (${height}px)`,
                );
            if (shots)
                await page.locator("iframe").screenshot({
                    path: path.join(
                        shots,
                        `palettes-${PALETTES_WIDTH}-${name}-${stage}.png`,
                    ),
                });
        }
    }
    return problems;
}

type ManifestExample = {
    id: string;
    level: string;
    layout: "fill" | "flow";
    height: number;
};

// ─── Build and serve ────────────────────────────────────────────────────────

const out = await mkdtemp(path.join(tmpdir(), "fragiola-embeds-"));
const env = {
    ...process.env,
    FRAGIOLA_FRAMEWORK: FRAMEWORK.name,
    EMBED_BASE: BASE,
    EMBED_OUT_DIR: out,
};
execFileSync("pnpm", ["exec", "vite", "build", "--logLevel", "warn"], {
    cwd: APP,
    env,
    stdio: "inherit",
});
execFileSync("node", [path.join(import.meta.dirname, "build-manifest.ts")], {
    cwd: APP,
    env,
    stdio: "inherit",
});
const manifest = JSON.parse(
    await readFile(path.join(out, "manifest.json"), "utf-8"),
) as { examples: ManifestExample[] };

// The host page: an iframe that stays transparent until `ready` and follows
// `resize` above the floor — what the site's frame does.
const HOST = `<!doctype html>
<html><body style="margin:0">
<iframe id="frame" style="display:block;border:0;opacity:0"></iframe>
<script>
const params = new URLSearchParams(location.search);
const frame = document.getElementById("frame");
const floor = Number(params.get("floor"));
window.messages = [];
frame.style.width = params.get("width") + "px";
frame.style.height = floor + "px";
addEventListener("message", (event) => {
    if (event.source !== frame.contentWindow) return;
    window.messages.push(event.data);
    if (event.data.type === "fragiola:example:ready") frame.style.opacity = "1";
    if (event.data.type === "fragiola:example:resize") {
        frame.style.height = Math.max(floor, event.data.height) + "px";
    }
});
const src = new URL("${BASE}index.html", location.href);
src.searchParams.set("id", params.get("id"));
if (params.has("theme")) src.searchParams.set("theme", params.get("theme"));
frame.src = src.href;
</script>
</body></html>`;

// The v1.3 host (contract §5.4), as fragiola.com's frame does it: `host`
// after `ready`; on `overlay` open, `promote` with where the frame is and
// the viewport it is about to fill; on `armed` (or after 500 ms) the frame
// goes to the top layer at the viewport's size and `promoted` follows, in
// the same task; on `overlay` closed it goes back. The frame sits below and
// beside a spacer so `rect` is not the origin, with the rest of a page
// below it: a frame scrolled to (a trigger below the fold) keeps its place
// while the frame's height settles back after the promotion. Every animation frame,
// `window.samples` records the frame's box, the stage content's box in the
// page and every modal popup's box in the page.
const HOST_V13 = `<!doctype html>
<html><head><style>
#frame { display:block; position:static; inset:auto; margin:0; padding:0; border:0;
         overflow:visible; background:transparent; opacity:0; }
</style></head>
<body style="margin:0">
<div style="height:120px"></div>
<div id="wrapper" style="margin-left:40px">
<iframe id="frame" popover="manual"></iframe>
</div>
<div style="height:1200px"></div>
<script>
const params = new URLSearchParams(location.search);
const frame = document.getElementById("frame");
const wrapper = document.getElementById("wrapper");
const floor = Number(params.get("floor"));
const width = params.get("width") + "px";
// the wrapper is the frame's inline box, as on the site
wrapper.style.width = width;
window.messages = [];
window.samples = [];
let height = floor;
let phase = "inline";
let pending = null;
let timer;
const inline = () => {
    frame.style.position = "";
    frame.style.top = frame.style.left = "";
    frame.style.width = width;
    frame.style.height = height + "px";
};
inline();
frame.style.colorScheme = params.get("scheme") || "light";
const post = (m) => frame.contentWindow.postMessage(m, location.origin);
const measure = () => {
    const box = wrapper.getBoundingClientRect();
    const root = document.documentElement;
    return {
        rect: { x: box.left, y: box.top, width: box.width, height: frame.getBoundingClientRect().height },
        viewport: { width: root.clientWidth, height: root.clientHeight },
    };
};
const promote = () => {
    if (phase !== "arming") return;
    clearTimeout(timer);
    phase = "promoted";
    frame.style.position = "fixed";
    frame.style.top = frame.style.left = "0px";
    frame.style.width = pending.viewport.width + "px";
    frame.style.height = pending.viewport.height + "px";
    frame.showPopover();
    post({ type: "fragiola:example:promoted", ...pending });
};
addEventListener("message", (event) => {
    if (event.source !== frame.contentWindow) return;
    const data = event.data;
    window.messages.push(data);
    if (data.type === "fragiola:example:ready") {
        frame.style.opacity = "1";
        post({ type: "fragiola:example:host", overlay: true });
    } else if (data.type === "fragiola:example:resize") {
        height = Math.max(floor, data.height);
        if (phase === "inline") frame.style.height = height + "px";
    } else if (data.type === "fragiola:example:overlay" && data.open === true) {
        if (phase !== "inline") return;
        phase = "arming";
        pending = measure();
        post({ type: "fragiola:example:promote", ...pending });
        timer = setTimeout(promote, 500);
    } else if (data.type === "fragiola:example:armed") {
        promote();
    } else if (data.type === "fragiola:example:overlay" && data.open === false) {
        clearTimeout(timer);
        if (phase === "promoted") frame.hidePopover();
        phase = "inline";
        inline();
    }
});
const MODAL = '[data-slot="dialog-portal"], [data-slot="alert-dialog-portal"], [data-slot="drawer-portal"]';
const POPUP = '[role="dialog"], [role="alertdialog"]';
const sample = () => {
    const doc = frame.contentDocument;
    const f = frame.getBoundingClientRect();
    const content = doc && doc.querySelector("[data-stage] > div");
    const c = content && content.getBoundingClientRect();
    const popups = doc ? [...doc.querySelectorAll(MODAL)].flatMap((portal) =>
        [...portal.querySelectorAll(POPUP)].map((p) => {
            const b = p.getBoundingClientRect();
            return { x: f.x + b.x, y: f.y + b.y, width: b.width, height: b.height };
        })) : [];
    window.samples.push({
        promoted: frame.matches(":popover-open"),
        frame: { x: f.x, y: f.y, width: f.width, height: f.height },
        content: c && { x: f.x + c.x, y: f.y + c.y, width: c.width, height: c.height },
        popups,
    });
    requestAnimationFrame(sample);
};
const src = new URL("${BASE}index.html", location.href);
src.searchParams.set("id", params.get("id"));
if (params.has("theme")) src.searchParams.set("theme", params.get("theme"));
frame.src = src.href;
requestAnimationFrame(sample);
</script>
</body></html>`;

const outside: string[] = [];
const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    if (url.pathname === "/host.html") {
        res.writeHead(200, { "content-type": "text/html" }).end(HOST);
        return;
    }
    if (url.pathname === "/host-v13.html") {
        res.writeHead(200, { "content-type": "text/html" }).end(HOST_V13);
        return;
    }
    if (url.pathname.startsWith(BASE)) {
        const file = path.join(out, url.pathname.slice(BASE.length));
        try {
            const body = await readFile(file);
            const type = file.endsWith(".html")
                ? "text/html"
                : file.endsWith(".js")
                  ? "text/javascript"
                  : file.endsWith(".css")
                    ? "text/css"
                    : "application/octet-stream";
            res.writeHead(200, { "content-type": type }).end(body);
            return;
        } catch {}
    }
    // The avatar example points an image at a missing file on purpose.
    if (url.pathname !== "/broken.jpg") outside.push(url.pathname);
    res.writeHead(404).end();
});
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

// ─── Checks ─────────────────────────────────────────────────────────────────

const browser = await chromium.launch();
const problems: string[] = [];

type Message = { type: string; id?: string; height?: number; theme?: string };

async function open(
    page: Page,
    id: string,
    floor: number,
    options: { theme?: string; width?: number } = {},
): Promise<Frame> {
    const query = new URLSearchParams({
        id,
        floor: String(floor),
        width: String(options.width ?? WIDTH),
    });
    if (options.theme !== undefined) query.set("theme", options.theme);
    await page.goto(`${origin}/host.html?${query}`);
    await page.waitForFunction(
        () =>
            (window as unknown as { messages: Message[] }).messages.some(
                (m) => m.type === "fragiola:example:ready",
            ),
        undefined,
        { timeout: 15000 },
    );
    const frame = page.frames().find((f) => f !== page.mainFrame());
    if (!frame) throw new Error(`${id}: no frame`);
    // Let entrances and the first resizes settle.
    await page.waitForTimeout(400);
    return frame;
}

function messagesOf(page: Page): Promise<Message[]> {
    return page.evaluate(
        () => (window as unknown as { messages: Message[] }).messages,
    );
}

const theme = (frame: Frame) =>
    frame.evaluate(() => ({
        scheme: document.documentElement.dataset.theme,
        name: document.documentElement.dataset.exampleTheme,
        dark: document.documentElement.classList.contains("dark"),
        background: getComputedStyle(document.body).backgroundColor,
    }));

// Every visible popup in the frame, measured against the element that opened
// it: its offset from that element, its size, whether it is inside the
// frame's viewport, and whether any box inside it hides content (scrolls or
// clips — what a squeezed popup does).
const POPUPS =
    '[role="menu"], [role="listbox"], [role="dialog"], [role="alertdialog"], [data-slot="tooltip-content"], [data-slot="navigation-menu-popup"], [data-slot="hover-card-content"]';

type Popup = {
    name: string;
    dialog: boolean;
    dx: number;
    dy: number;
    width: number;
    height: number;
    inView: boolean;
    hidden: string | null;
};

async function popups(frame: Frame, anchor: Locator): Promise<Popup[]> {
    const box = await anchor.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { left: r.left, top: r.top };
    });
    return frame.evaluate(
        ({ selector, box }) =>
            [...document.querySelectorAll<HTMLElement>(selector)]
                .filter((el) => {
                    const r = el.getBoundingClientRect();
                    return r.width > 0 && r.height > 0;
                })
                .map((el) => {
                    // A virtual list (its options carry their place in the
                    // set) is as tall as all its rows and scrolls in its
                    // popup by design: the popup is what must fit.
                    const virtual = el.querySelector("[aria-setsize]") !== null;
                    const r = (
                        (virtual && el.closest('[data-slot$="-content"]')) ||
                        el
                    ).getBoundingClientRect();
                    const role = el.getAttribute("role");
                    let hidden: string | null = null;
                    for (const node of virtual
                        ? []
                        : [el, ...el.querySelectorAll<HTMLElement>("*")]) {
                        if (getComputedStyle(node).overflowY === "visible")
                            continue;
                        if (node.scrollHeight > node.clientHeight + 1) {
                            hidden = `${node.clientHeight}px shows ${node.scrollHeight}px`;
                            break;
                        }
                    }
                    return {
                        name: `${role ?? el.dataset.slot} "${(el.textContent ?? "").trim().slice(0, 24)}"`,
                        dialog: role === "dialog" || role === "alertdialog",
                        dx: Math.round(r.left - box.left),
                        dy: Math.round(r.top - box.top),
                        width: Math.round(r.width),
                        height: Math.round(r.height),
                        inView:
                            r.top >= -1 &&
                            r.left >= -1 &&
                            r.bottom <= innerHeight + 1 &&
                            r.right <= innerWidth + 1,
                        hidden,
                    };
                }),
        { selector: POPUPS, box },
    );
}

// Every trigger part carries `data-slot="<component>-trigger"`; a combobox
// opens from its input as well.
const TRIGGERS = [
    '[data-slot$="-trigger"]',
    '[role="combobox"]',
    "[aria-haspopup]",
]
    .map((s) => `main ${s}:not([disabled]):not([data-disabled])`)
    .join(", ");

async function closeAll(frame: Frame, page: Page) {
    await page.mouse.move(0, 0);
    for (let i = 0; i < 3; i++) {
        await frame.page().keyboard.press("Escape");
        await page.waitForTimeout(120);
    }
    await page.waitForTimeout(250);
}

// ─── Keyframe exits ─────────────────────────────────────────────────────────
//
// A popup's exit (`data-closed:animate-out`) is a keyframe animation; once it
// ends, the element is back at its resting style until the base unmounts it.
// Without `fill-mode-forwards` that resting style is opacity 1, so a base
// that unmounts a paint later (Fragiola Primitives 0.2.0 did; 0.3.0 does not) shows the popup
// again for a frame (Epic #186). Each popup below is opened, closed with
// Escape and sampled every animation frame until it is gone: once its
// opacity starts falling it must never rise again. Then it is reopened
// during its exit and must end fully shown (the forwards fill is gated on
// `data-closed`, so it does not leak into the next open).
const EXITS: Record<string, string> = {
    popover: "popover",
    "dropdown-menu": "dropdown-menu",
};

async function exitFrames(
    page: Page,
    frame: Frame,
    slot: string,
): Promise<string[]> {
    const found: string[] = [];
    const trigger = frame
        .locator(`main [data-slot="${slot}-trigger"]:not([disabled])`)
        .first();
    const content = `[data-slot="${slot}-content"]`;
    const openPopup = async () => {
        await trigger.click();
        await frame.locator(content).first().waitFor({ state: "visible" });
        // Let the entrance end.
        await page.waitForTimeout(400);
    };

    await openPopup();
    // Sample from before the Escape, so the exit's first frame is seen.
    await frame.evaluate((selector) => {
        const el = document.querySelector<HTMLElement>(selector);
        const w = window as unknown as { exit?: Promise<unknown> };
        w.exit = (async () => {
            if (!el) return null;
            const opacities: number[] = [];
            const start = performance.now();
            while (el.isConnected && performance.now() - start < 2000) {
                await new Promise(requestAnimationFrame);
                if (el.isConnected)
                    opacities.push(Number(getComputedStyle(el).opacity));
            }
            return { opacities, gone: !el.isConnected };
        })();
    }, content);
    await page.keyboard.press("Escape");
    const exit = (await frame.evaluate(
        () => (window as unknown as { exit: Promise<unknown> }).exit,
    )) as { opacities: number[]; gone: boolean } | null;
    if (!exit) return [`exit: no ${content}`];
    if (!exit.gone) found.push(`exit: ${content} still mounted after 2s`);
    // Once falling, never rising: a rise is the popup shown again.
    let lowest = Number.POSITIVE_INFINITY;
    let started = false;
    for (const [i, opacity] of exit.opacities.entries()) {
        if (opacity < 0.99) started = true;
        if (started && opacity > lowest + 0.01) {
            found.push(
                `exit: opacity rose to ${opacity} at frame ${i} after falling to ${lowest} (${exit.opacities.map((o) => o.toFixed(2)).join(" ")})`,
            );
            break;
        }
        if (started) lowest = Math.min(lowest, opacity);
    }
    if (!started) found.push("exit: opacity never fell before unmounting");

    // Reopened during its exit: it animates in and ends fully shown.
    await openPopup();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(40);
    await trigger.click();
    await page.waitForTimeout(400);
    const shown = await frame.evaluate(
        (selector) =>
            [...document.querySelectorAll<HTMLElement>(selector)].map((el) => ({
                open: el.hasAttribute("data-open"),
                opacity: Number(getComputedStyle(el).opacity),
            })),
        content,
    );
    if (!shown.some((s) => s.open && s.opacity > 0.99))
        found.push(
            `reopened during its exit, not fully shown: ${JSON.stringify(shown)}`,
        );
    await closeAll(frame, page);
    return found;
}

type Observation = { key: string; popups: Popup[] };

// Opens every trigger of an overlay example, then one level of submenus,
// and measures what opened.
async function observe(
    page: Page,
    frame: Frame,
    opener: Opener,
    screenshot?: string,
): Promise<Observation[]> {
    const seen: Observation[] = [];
    const triggers = await frame.locator(TRIGGERS).all();
    for (const [i, trigger] of triggers.entries()) {
        if (!(await trigger.isVisible())) continue;
        const text =
            (await trigger.textContent())?.trim() ||
            (await trigger.getAttribute("aria-label")) ||
            "";
        const key = `trigger ${i + 1} "${text.slice(0, 20)}"`;
        if (opener === "hover") await trigger.hover();
        else if (opener === "contextmenu")
            await trigger.click({ button: "right" });
        else await trigger.click();
        // Base UI's tooltip waits 600ms before opening.
        await page.waitForTimeout(opener === "hover" ? 1000 : 450);
        if ((await frame.locator(POPUPS).count()) === 0 && opener === "click") {
            await frame.page().keyboard.press("ArrowDown");
            await page.waitForTimeout(350);
        }
        if (screenshot && (await frame.locator(POPUPS).count()) > 0) {
            await page.locator("iframe").screenshot({
                path: `${screenshot}-open-${i + 1}.png`,
            });
        }
        seen.push({ key, popups: await popups(frame, trigger) });
        const subs = await frame
            .locator(
                '[role="menu"] [aria-haspopup="menu"]:not([data-disabled])',
            )
            .all();
        for (const [j, sub] of subs.entries()) {
            if (!(await sub.isVisible())) continue;
            await sub.hover();
            await page.waitForTimeout(450);
            seen.push({
                key: `${key} › submenu ${j + 1}`,
                popups: await popups(frame, sub),
            });
        }
        await closeAll(frame, page);
    }
    return seen;
}

// A popup fits when it is inside the frame, hides none of its content and
// sits exactly where it sits with unlimited room (`reference`, measured in a
// very tall frame): same size, same offset from its trigger — not flipped,
// shifted or shrunk. A dialog is centred on the viewport and may scroll its
// body by design, so only its box is checked.
function misfits(seen: Observation[], reference: Observation[]): string[] {
    const found: string[] = [];
    if (!seen.some((o) => o.popups.length > 0)) found.push("no popup opened");
    for (const observation of seen) {
        const expected = reference.find((r) => r.key === observation.key);
        for (const popup of observation.popups) {
            const where = `${observation.key}: ${popup.name}`;
            if (!popup.inView) found.push(`${where} outside the frame`);
            if (popup.dialog) continue;
            if (popup.hidden) found.push(`${where} squeezed (${popup.hidden})`);
            const natural = expected?.popups.find((p) => p.name === popup.name);
            if (!natural) continue;
            const moved =
                Math.abs(natural.dx - popup.dx) > 2 ||
                Math.abs(natural.dy - popup.dy) > 2;
            const resized =
                Math.abs(natural.width - popup.width) > 2 ||
                Math.abs(natural.height - popup.height) > 2;
            if (moved || resized) {
                found.push(
                    `${where} ${moved ? "moved" : "resized"} (${popup.width}×${popup.height} at ${popup.dx},${popup.dy}; with room ${natural.width}×${natural.height} at ${natural.dx},${natural.dy})`,
                );
            }
        }
    }
    return found;
}

async function contentHeight(page: Page): Promise<number> {
    const resizes = (await messagesOf(page)).filter(
        (m) => m.type === "fragiola:example:resize",
    );
    return resizes.at(-1)?.height ?? 0;
}

// Every later pass (weekdays, block widths, promotion) checks a subset of
// these, so a shard owns each of its examples' checks.
const selected = inShard(
    manifest.examples.filter(
        (e) => positionals.length === 0 || positionals.includes(e.id),
    ),
    SHARD,
);
const floors: string[] = [];

for (const example of selected) {
    // Tall enough to hold the ROOM frame: Playwright only hovers what the
    // page shows.
    const page = await browser.newPage({
        viewport: { width: WIDTH + 80, height: ROOM + 100 },
    });
    const errors: string[] = [];
    page.on("console", (message) => {
        if (message.type() !== "error") return;
        const text = message.text();
        // The avatar example's broken image, and remote avatars when offline.
        if (/Failed to load resource/.test(text)) return;
        errors.push(text);
    });
    page.on("pageerror", (error) => errors.push(error.message));
    const say = (problem: string) => problems.push(`${example.id}: ${problem}`);

    try {
        // Messages: ready once, first; resize after it (flow) or never (fill).
        const frame = await open(page, example.id, example.height, {
            theme: "light",
        });
        const messages = await messagesOf(page);
        const readies = messages.filter(
            (m) => m.type === "fragiola:example:ready",
        );
        if (readies.length !== 1) say(`${readies.length} ready messages`);
        if (messages[0]?.type !== "fragiola:example:ready") {
            say(`first message is ${messages[0]?.type}, not ready`);
        }
        if (messages.some((m) => m.id !== example.id))
            say("message with a wrong id");
        const resizes = messages.filter(
            (m) => m.type === "fragiola:example:resize",
        );
        if (example.layout === "flow" && resizes.length === 0) say("no resize");
        if (example.layout === "fill" && resizes.length > 0)
            say("resize on fill");
        // A `fill` example sends no resize, so it has no content height: the
        // frame's height is the manifest's, by contract.
        const height = await contentHeight(page);
        if (example.layout === "flow" && height < 50)
            say(`content height ${height}px`);
        const content =
            example.layout === "fill"
                ? "fills the frame"
                : `content ${height}px`;

        // Theme: light from the URL, dark from a message, no reload between.
        const light = await theme(frame);
        if (light.scheme !== "light" || light.name !== "light" || light.dark) {
            say(`?theme=light gave ${JSON.stringify(light)}`);
        }
        await frame.evaluate(() => {
            (window as unknown as { marker: boolean }).marker = true;
        });
        await page.evaluate(() => {
            const frame = document.querySelector("iframe");
            frame?.contentWindow?.postMessage(
                { type: "fragiola:example:theme", theme: "dark" },
                location.origin,
            );
        });
        await page.waitForTimeout(250);
        const dark = await theme(frame);
        const kept = await frame.evaluate(
            () => (window as unknown as { marker?: boolean }).marker === true,
        );
        if (dark.scheme !== "dark" || !dark.dark) {
            say(`theme message gave ${JSON.stringify(dark)}`);
        }
        if (dark.background === light.background) {
            say("theme message did not repaint the floor");
        }
        if (!kept) say("theme message reloaded the frame");

        if (example.id === "chart") {
            const drawn = await frame.evaluate(
                () =>
                    [
                        ...document.querySelectorAll(
                            "[_echarts_instance_] svg",
                        ),
                    ].filter((svg) => svg.querySelectorAll("path").length > 3)
                        .length,
            );
            if (drawn < 3) say(`${drawn} of 3 charts drawn`);
        }

        // A drag in the frame: Tree's pointer drag (Pointer Events, a
        // threshold, the drop target hit-tested from the rows) works in an
        // iframe as on a page — the row lands in the folder it is dropped on.
        const drag = DRAGS[example.id];
        if (drag) {
            const moved = await dragInto(page, frame, drag.row, drag.folder);
            if (!moved)
                say(`dragging ${drag.row} onto ${drag.folder} moved nothing`);
        }

        // Grid Layout's pointer drag in the frame: a card follows its handle
        // and lands a third of the grid across; a drag source's item lands
        // on the grid.
        const gridDrag = GRID_DRAGS[example.id];
        if (gridDrag && !(await dragGrid(page, frame, gridDrag)))
            say(`dragging in ${example.id} changed nothing`);

        // The palettes demo's hue form, used (drivePalettes).
        if (example.id === "palettes") {
            for (const p of await drivePalettes(frame)) say(p);
            for (const p of await palettesSideBySide(
                page,
                example.height,
                values.screenshots,
            ))
                say(p);
        }

        // The toasts show in the frame's corner, whole, and stack: a toast is
        // no modal layer, so it is not promoted (AGENTS.md).
        if (example.id === "toast") {
            for (const p of await driveToasts(page, frame)) say(p);
        }

        const showcase = SHOWCASES[example.id];
        if (showcase) {
            const f = await open(page, example.id, example.height, {
                theme: "light",
                width: showcase.width,
            });
            const wide = await contentHeight(page);
            if (wide < showcase.minHeight)
                say(
                    `at ${showcase.width}px: content ${wide}px, under the showcase's ${showcase.minHeight}px`,
                );
            const overflow = await f.evaluate(
                () =>
                    document.documentElement.scrollWidth >
                    document.documentElement.clientWidth,
            );
            if (overflow) say(`at ${showcase.width}px: wider than the frame`);
        }

        // DnD in the frame: a sort, a drop, a refusal, a swap, an overlay.
        const dndUse = DND_USES[example.id];
        if (dndUse) for (const p of await dndUse(page, frame)) say(p);

        // Query Builder in the frame: an add, a limit, a fix, a move, the SQL.
        const queryUse = QUERY_USES[example.id];
        if (queryUse) for (const p of await queryUse(page, frame)) say(p);

        // Pivot Table in the frame: a move, a filter, a collapse, a scroll.
        const pivotUse = PIVOT_USES[example.id];
        if (pivotUse) for (const p of await pivotUse(page, frame)) say(p);

        // Flow in the frame: a zoom, a connection, a group, the lock, a
        // toolbar, the keyboard.
        const flowUse = FLOW_USES[example.id];
        if (flowUse) for (const p of await flowUse(page, frame)) say(p);

        // Gantt in the frame: a drag, a selection, a link, a zoom, the
        // features' marks, a reorder, the window.
        const ganttUse = GANTT_USES[example.id];
        if (ganttUse) for (const p of await ganttUse(page, frame)) say(p);

        // Event Calendar in the frame: the views, +N more, a selection, a
        // move, a server, a drop from outside, a zone.
        const eventCalendarUse = EVENT_CALENDAR_USES[example.id];
        if (eventCalendarUse)
            for (const p of await eventCalendarUse(page, frame)) say(p);

        // Dockable in the frame: a border's popout, an F2 rename.
        const dockUse = DOCK_USES[example.id];
        if (dockUse) for (const p of await dockUse(page, frame)) say(p);

        // Splitter in the frame: Enter toggles the panel after a rule.
        const splitterUse = SPLITTER_USES[example.id];
        if (splitterUse) for (const p of await splitterUse(page, frame)) say(p);

        // Data Grid in the frame: a sort and a page, or a filter, answer.
        const gridUse = GRID_USES[example.id];
        if (gridUse && !(await gridUse(frame)))
            say(`using ${example.id} changed nothing`);

        if (values.screenshots) {
            for (const name of THEMES.map((t) => t.name)) {
                const f = await open(page, example.id, example.height, {
                    theme: name,
                });
                await f.waitForTimeout(300);
                await page.locator("iframe").screenshot({
                    path: path.join(
                        values.screenshots,
                        `${example.id}-${name}.png`,
                    ),
                });
            }
        }

        // Defaults: no theme and an unknown theme both mean `light`.
        for (const value of [undefined, "sepia"]) {
            const f = await open(page, example.id, example.height, {
                theme: value,
            });
            const t = await theme(f);
            if (t.scheme !== "light" || t.name !== "light") {
                say(`theme ${value ?? "(none)"} gave ${JSON.stringify(t)}`);
            }
        }

        const opener = OVERLAYS[example.id];
        if (opener) {
            // With room to spare, then at the manifest's floor: the popups
            // must open exactly as they do with room. Popups are not part of
            // the measured content, so the frame does not grow to meet them.
            const tall = await open(page, example.id, ROOM, {
                theme: "light",
            });
            const reference = await observe(page, tall, opener);
            const f = await open(page, example.id, example.height, {
                theme: "light",
            });
            const found = misfits(
                await observe(
                    page,
                    f,
                    opener,
                    values.screenshots &&
                        path.join(values.screenshots, example.id),
                ),
                reference,
            );
            for (const p of found) say(`at ${example.height}px: ${p}`);

            if (values.floors) {
                let fits = 0;
                const from = example.layout === "fill" ? FILL_FROM : height;
                for (let h = from; h < ROOM; h += 20) {
                    const g = await open(page, example.id, h, {
                        theme: "light",
                    });
                    const seen = await observe(page, g, opener);
                    if (misfits(seen, reference).length === 0) {
                        fits = h;
                        break;
                    }
                }
                floors.push(
                    `${example.id.padEnd(16)} ${content}, popups fit from ${fits || `>${ROOM}`}px (manifest ${example.height})`,
                );
            }
        } else if (values.floors) {
            floors.push(
                `${example.id.padEnd(16)} ${content} (manifest ${example.height})`,
            );
        }

        const exitSlot = EXITS[example.id];
        if (exitSlot) {
            const f = await open(page, example.id, ROOM, { theme: "light" });
            for (const p of await exitFrames(page, f, exitSlot)) say(p);
        }
    } catch (error) {
        say(error instanceof Error ? error.message : String(error));
    }
    for (const error of errors) say(`console: ${error}`);
    await page.close();
    console.log(
        `${problems.some((p) => p.startsWith(`${example.id}:`)) ? "✗" : "✓"} ${example.id}`,
    );
}

// ─── Blocks at three widths ─────────────────────────────────────────────────
//
// A block is a whole screen, mounted by an app at any width: a phone, a
// tablet, a laptop. At each, in a frame of the manifest's height:
//
//   - the page never scrolls sideways;
//   - no element reaches outside the frame on the inline axis, unless a box
//     that scrolls sideways holds it (a data grid's own scroll);
//   - no box that hides its overflow (`hidden`, `clip`) has more content than
//     room — what a squeezed row or a clipped card does. Form controls (their
//     text scrolls natively) and visually hidden text (1px) are left out.
const BLOCK_WIDTHS = [375, 768, 1280];

function fitProblems(frame: Frame): Promise<string[]> {
    return frame.evaluate(() => {
        const problems: string[] = [];
        const root = document.documentElement;
        if (root.scrollWidth > root.clientWidth + 1) {
            problems.push(
                `the page scrolls sideways (${root.scrollWidth}px in ${root.clientWidth}px)`,
            );
        }
        const name = (el: Element) => {
            const slot = el.getAttribute("data-slot");
            const text = (el.textContent ?? "").trim().slice(0, 30);
            return `<${el.tagName.toLowerCase()}${slot ? ` data-slot="${slot}"` : ""}>${text ? ` "${text}"` : ""}`;
        };
        const scrollsSideways = (el: Element) => {
            for (
                let up = el.parentElement;
                up && up !== document.body;
                up = up.parentElement
            ) {
                // A box that really scrolls sideways: `overflow-y-auto`
                // alone computes overflow-x to auto too, and exempts nothing.
                if (
                    /auto|scroll/.test(getComputedStyle(up).overflowX) &&
                    up.scrollWidth > up.clientWidth + 1
                )
                    return true;
            }
            return false;
        };
        const width = root.clientWidth;
        for (const el of document.body.querySelectorAll("*")) {
            const style = getComputedStyle(el);
            if (style.display === "none" || style.visibility === "hidden")
                continue;
            // A Flow canvas is a coordinate space that pans and zooms: its
            // viewport and what it holds move past the canvas's edges by
            // design, and the canvas clips them (builder-04).
            const canvas = el.closest('[data-slot="flow"]');
            if (el.closest('[data-slot="flow-viewport"]')) continue;
            const r = el.getBoundingClientRect();
            if (r.width <= 1 || r.height <= 1) continue;
            if ((r.right > width + 1 || r.left < -1) && !scrollsSideways(el)) {
                problems.push(
                    `${name(el)} reaches outside the frame (${Math.round(r.left)}–${Math.round(r.right)}px of ${width}px)`,
                );
            }
            if (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) continue;
            if (el === canvas) continue;
            if (
                /hidden|clip/.test(style.overflowX) &&
                el.scrollWidth > el.clientWidth + 1
            ) {
                problems.push(
                    `${name(el)} clips its content sideways (${el.scrollWidth}px in ${el.clientWidth}px)`,
                );
            }
            if (
                /hidden|clip/.test(style.overflowY) &&
                el.scrollHeight > el.clientHeight + 1
            ) {
                problems.push(
                    `${name(el)} clips its content (${el.scrollHeight}px in ${el.clientHeight}px)`,
                );
            }
        }
        return [...new Set(problems)].slice(0, 8);
    });
}

// Every control of a block works on its own fixtures (B2): each driver uses
// the block as a reader would and returns what did not answer.
const errorsShown = (frame: Frame) =>
    frame.locator('[data-slot="field-error"]:visible').count();
const focusedHeading = (frame: Frame) =>
    frame.evaluate(() =>
        document.activeElement?.matches("h1")
            ? (document.activeElement.textContent ?? "")
            : "",
    );
const toastTitles = (frame: Frame) =>
    frame.locator('[data-slot="toast-title"]').allTextContents();

// An icon-only button's Tooltip: hovered, it shows `text`; the pointer
// then leaves the frame.
async function tipShown(
    page: Page,
    frame: Frame,
    trigger: Locator,
    text: string,
): Promise<boolean> {
    await trigger.hover();
    const tip = frame.locator('[data-slot="tooltip-content"]', {
        hasText: text,
    });
    const shown = await tip
        .waitFor({ state: "visible", timeout: 3000 })
        .then(() => true)
        .catch(() => false);
    await page.mouse.move(0, 0);
    await page.waitForTimeout(300);
    return shown;
}

// A Clipboard's copy button pressed: what the clipboard then holds.
async function copied(page: Page, frame: Frame, trigger: Locator) {
    await page
        .context()
        .grantPermissions(["clipboard-read", "clipboard-write"]);
    await trigger.click();
    await page.waitForTimeout(200);
    if ((await trigger.getAttribute("data-copied")) === null) return null;
    return frame.evaluate(() => navigator.clipboard.readText());
}

async function signIn(page: Page, frame: Frame): Promise<string[]> {
    const found: string[] = [];
    await frame.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForTimeout(150);
    if ((await errorsShown(frame)) !== 2)
        found.push("an empty sign-in shows no error under both fields");
    if (
        !(await frame.evaluate(
            () =>
                (document.activeElement as HTMLInputElement)?.type === "email",
        ))
    )
        found.push("the focus did not move to the email");
    await frame.getByLabel("Email").fill("ada@example.com");
    const password = frame.locator('[data-slot="password-input-input"]');
    await password.fill("analytical-engine");
    await frame.getByRole("button", { name: "Show password" }).click();
    await page.waitForTimeout(150);
    if ((await password.getAttribute("type")) !== "text")
        found.push("the password is not shown by its toggle");
    await frame.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForTimeout(1200);
    if (!(await toastTitles(frame)).includes("Signed in"))
        found.push("a valid sign-in ends in no toast");
    return found;
}

// A sidebar shell collapses to icons from its trigger and comes back with
// Ctrl+B, on the desktop column.
async function shellCollapses(page: Page, frame: Frame, found: string[]) {
    const column = frame.locator('[data-slot="sidebar"][data-state]');
    await frame.locator('[data-slot="sidebar-trigger"]').click();
    await page.waitForTimeout(300);
    if ((await column.getAttribute("data-state")) !== "collapsed")
        found.push("the trigger does not collapse the sidebar");
    if ((await column.getAttribute("data-collapsible")) !== "icon")
        found.push("the sidebar does not collapse to icons");
    await page.keyboard.press("Control+b");
    await page.waitForTimeout(300);
    if ((await column.getAttribute("data-state")) !== "expanded")
        found.push("Ctrl+B does not expand the sidebar");
}

const BLOCK_USES: Record<
    string,
    (page: Page, frame: Frame) => Promise<string[]>
> = {
    "authentication-01": signIn,
    "authentication-02": signIn,
    "authentication-03": async (page, frame) => {
        const found: string[] = [];
        const create = frame.getByRole("button", { name: "Create account" });
        await create.click();
        await page.waitForTimeout(150);
        if ((await errorsShown(frame)) !== 3)
            found.push("an empty sign-up shows no error under each field");
        const password = frame.locator('[data-slot="password-input-input"]');
        const met = () => frame.locator("li", { hasText: "(met)" }).count();
        await password.fill("abcdefgh");
        await page.waitForTimeout(150);
        if ((await met()) !== 1)
            found.push("“abcdefgh” does not meet one rule");
        await password.fill("Abcdefg1!");
        await page.waitForTimeout(150);
        if ((await met()) !== 4)
            found.push("“Abcdefg1!” does not meet every rule");
        await frame.getByLabel("Name").fill("Ada Lovelace");
        await frame.getByLabel("Email").fill("ada@example.com");
        await create.click();
        await page.waitForTimeout(150);
        if (
            !(await frame
                .getByText("Accept the terms to create an account.")
                .isVisible())
        )
            found.push("the terms are not asked for");
        await frame.getByRole("checkbox").click();
        await create.click();
        await page.waitForTimeout(1200);
        if (!(await focusedHeading(frame)).includes("Check your inbox"))
            found.push(
                "a valid sign-up does not focus its check-your-inbox view",
            );
        return found;
    },
    "authentication-04": async (page, frame) => {
        const found: string[] = [];
        const resend = frame.getByRole("button", { name: /Resend code/ });
        const before = await resend.textContent();
        if (!(await resend.isDisabled()))
            found.push("resend is enabled before its countdown ends");
        await frame.getByRole("button", { name: "Verify email" }).click();
        await page.waitForTimeout(150);
        if ((await errorsShown(frame)) !== 1)
            found.push("an incomplete code shows no error");
        await page.waitForTimeout(1100);
        if ((await resend.textContent()) === before)
            found.push(`the countdown did not move (${before})`);
        await frame.locator('[data-slot="otp-field-input"]').first().focus();
        await page.keyboard.type("123456");
        await page.waitForTimeout(1200);
        if (!(await focusedHeading(frame)).includes("Email verified"))
            found.push("a whole code does not end in the verified view");
        return found;
    },
    "authentication-05": async (page, frame) => {
        const found: string[] = [];
        await frame.getByRole("button", { name: "Send reset link" }).click();
        await page.waitForTimeout(150);
        if ((await errorsShown(frame)) !== 1)
            found.push("an empty request shows no error");
        await frame.getByLabel("Email").fill("ada@example.com");
        await frame.getByRole("button", { name: "Send reset link" }).click();
        await page.waitForTimeout(1000);
        if (!(await focusedHeading(frame)).includes("Set a new password"))
            found.push("the request does not move to the new password");
        const [password, confirm] = await frame
            .locator('[data-slot="password-input-input"]')
            .all();
        await password?.fill("Lovelace1815");
        await confirm?.fill("Lovelace1816");
        const reset = frame.getByRole("button", { name: "Reset password" });
        await reset.click();
        await page.waitForTimeout(150);
        if (!(await frame.getByText("The passwords do not match").isVisible()))
            found.push("a mismatch is not reported");
        await confirm?.fill("Lovelace1815");
        await reset.click();
        await page.waitForTimeout(1000);
        if (!(await focusedHeading(frame)).includes("Password reset"))
            found.push("a valid password does not end in the success view");
        await frame.getByRole("button", { name: "Back to sign in" }).click();
        await page.waitForTimeout(150);
        if (!(await focusedHeading(frame)).includes("Forgot your password"))
            found.push("the success view does not lead back");
        return found;
    },
    "application-shell-01": async (page, frame) => {
        const found: string[] = [];
        await frame
            .getByRole("button", { name: "Orders", exact: true })
            .click();
        await page.waitForTimeout(200);
        if (!(await focusedHeading(frame)).includes("Orders"))
            found.push("choosing a page does not focus its title");
        if (
            (await frame
                .locator('[data-slot="breadcrumb-page"]')
                .textContent()) !== "Orders"
        )
            found.push("the breadcrumb does not follow the page");
        await shellCollapses(page, frame, found);
        await frame
            .getByRole("button", { name: "Ada Lovelace, account menu" })
            .click();
        await frame.getByRole("menuitem", { name: "Log out" }).click();
        await page.waitForTimeout(400);
        if (!(await toastTitles(frame)).includes("Signed out"))
            found.push("the user menu's log out ends in no toast");
        const narrow = await open(page, "application-shell-01", 720, {
            theme: "light",
            width: 375,
        });
        await narrow.locator('[data-slot="sidebar-trigger"]').click();
        await page.waitForTimeout(500);
        await narrow
            .getByRole("dialog")
            .getByRole("button", { name: "Customers" })
            .click();
        await page.waitForTimeout(500);
        if ((await narrow.getByRole("dialog").count()) !== 0)
            found.push("choosing a page in the drawer does not close it");
        if (
            (await narrow
                .locator('[data-slot="breadcrumb-page"]')
                .textContent()) !== "Customers"
        )
            found.push("the drawer's page is not shown");
        return found;
    },
    "application-shell-02": async (page, frame) => {
        const found: string[] = [];
        const group = frame.getByRole("button", { name: "Workspace" });
        await group.click();
        await page.waitForTimeout(150);
        if (await frame.getByRole("button", { name: "Inbox" }).isVisible())
            found.push("a folded group still shows its pages");
        await group.click();
        await page.waitForTimeout(150);
        const projects = frame.getByRole("button", { name: "Projects" });
        await projects.click();
        await page.waitForTimeout(150);
        if ((await projects.getAttribute("aria-expanded")) !== "true")
            found.push("an item does not open the pages under it");
        await frame.getByRole("button", { name: "Mobile app" }).click();
        await page.waitForTimeout(200);
        if (!(await focusedHeading(frame)).includes("Mobile app"))
            found.push("choosing a sub-page does not focus its title");
        await page.keyboard.press("Control+k");
        await page.waitForTimeout(400);
        const search = frame.getByRole("dialog");
        if (!(await search.isVisible()))
            found.push("Ctrl+K does not open the command search");
        await page.keyboard.type("Billing");
        await page.keyboard.press("Enter");
        await page.waitForTimeout(600);
        if (!(await focusedHeading(frame)).includes("Billing"))
            found.push("the command search does not go to the page");
        if (
            (await frame
                .getByRole("button", { name: "Settings" })
                .getAttribute("aria-expanded")) !== "true"
        )
            found.push("the command search does not unfold the way to it");
        await frame.getByRole("button", { name: /switch team/ }).click();
        await frame.getByRole("menuitemradio", { name: "Globex" }).click();
        await page.waitForTimeout(300);
        if (
            (await frame
                .getByRole("button", { name: /switch team/ })
                .count()) !== 1 ||
            !(
                (await frame
                    .getByRole("button", { name: /switch team/ })
                    .getAttribute("aria-label")) ?? ""
            ).startsWith("Globex")
        )
            found.push("the team switcher does not switch the team");
        return found;
    },
    "application-shell-03": async (page, frame) => {
        const found: string[] = [];
        await frame.getByRole("link", { name: "Team", exact: true }).click();
        await page.waitForTimeout(200);
        if (!(await focusedHeading(frame)).includes("Team"))
            found.push("a navigation link does not go to its page");
        await frame.getByRole("button", { name: "Projects" }).click();
        await page.waitForTimeout(300);
        await frame.getByRole("link", { name: "Mobile app" }).click();
        await page.waitForTimeout(300);
        if (!(await focusedHeading(frame)).includes("Mobile app"))
            found.push("a navigation menu's link does not go to its page");
        const bell = frame.getByRole("button", { name: /^Notifications/ });
        if (!(await tipShown(page, frame, bell, "Notifications")))
            found.push("the bell shows no tooltip");
        if (
            (await bell.getAttribute("aria-label")) !==
            "Notifications, 2 unread"
        )
            found.push("the bell does not say how many are unread");
        await bell.click();
        await frame.getByRole("button", { name: "Mark all as read" }).click();
        await page.keyboard.press("Escape");
        await page.waitForTimeout(300);
        if ((await bell.getAttribute("aria-label")) !== "Notifications")
            found.push("marking all as read leaves some unread");
        const narrow = await open(page, "application-shell-03", 720, {
            theme: "light",
            width: 375,
        });
        await narrow.getByRole("button", { name: "Open navigation" }).click();
        await page.waitForTimeout(500);
        await narrow
            .getByRole("dialog")
            .getByRole("button", { name: "Revenue" })
            .click();
        await page.waitForTimeout(500);
        if (!(await focusedHeading(narrow)).includes("Revenue"))
            found.push("the drawer's navigation does not go to its page");
        return found;
    },
    "application-shell-04": async (page, frame) => {
        const found: string[] = [];
        await frame.getByRole("treeitem", { name: "README.md" }).click();
        await page.waitForTimeout(200);
        const tab = frame.getByRole("tab", { name: "README.md" });
        if ((await tab.getAttribute("aria-selected")) !== "true")
            found.push("choosing a file in the tree does not open its tab");
        const close = frame.getByRole("button", { name: "Close README.md" });
        if (!(await tipShown(page, frame, close, "Close tab")))
            found.push("the tab's close button shows no tooltip");
        await close.click();
        // Angular (zoneless) renders a click's change in a macrotask.
        await page.waitForTimeout(200);
        if ((await frame.getByRole("tab", { name: "README.md" }).count()) !== 0)
            found.push("closing a tab leaves it open");
        if (
            (await frame
                .getByRole("tab", { name: "app.tsx" })
                .getAttribute("aria-selected")) !== "true"
        )
            found.push("closing the tab in front does not show the one before");
        const separator = frame.getByRole("separator", {
            name: "Resize the explorer",
        });
        const before = await separator.getAttribute("aria-valuenow");
        await separator.focus();
        await page.keyboard.press("ArrowRight");
        await page.waitForTimeout(200);
        if ((await separator.getAttribute("aria-valuenow")) === before)
            found.push("the separator does not resize with the keyboard");
        const narrow = await open(page, "application-shell-04", 720, {
            theme: "light",
            width: 375,
        });
        const stacked = narrow.getByRole("separator", {
            name: "Resize the explorer",
        });
        if ((await stacked.getAttribute("aria-orientation")) !== "horizontal")
            found.push("the panes do not stack on a phone");
        return found;
    },
    "dashboard-01": async (page, frame) => {
        const found: string[] = [];
        if (
            (await frame
                .getByRole("list", { name: "This month" })
                .locator('[data-slot="badge"]')
                .count()) !== 4
        )
            found.push("the stat cards show no trend badges");
        const summary = frame.getByText(
            /(in the last \d+ days|from \w+ \d+ to)/,
        );
        const before = await summary.textContent();
        await frame.getByText("90 days", { exact: true }).click();
        await page.waitForTimeout(300);
        const after = (await summary.textContent()) ?? "";
        if (after === before || !after.includes("90 days"))
            found.push("the range toggle does not change the chart's data");
        // A custom range: two days in the picker's calendar.
        await frame.getByRole("button", { name: "Custom range" }).click();
        const days = frame.locator(
            '[data-slot="range-calendar-item"]:not([data-disabled]):not([data-outside-month])',
        );
        await days.nth(2).click();
        await days.nth(9).click();
        await page.waitForTimeout(300);
        if (
            !/^\d[\d,]* from \w+ \d+ to \w+ \d+$/.test(
                (await summary.textContent())?.trim() ?? "",
            )
        )
            found.push("a custom range does not change the chart's data");
        if ((await frame.locator("[_echarts_instance_] svg").count()) < 1)
            found.push("the chart is not drawn");
        const total = frame.getByRole("columnheader", { name: /Total/ });
        await total.click();
        await page.waitForTimeout(200);
        if (!(await total.getAttribute("aria-sort")))
            found.push("the orders grid does not sort");
        return found;
    },
    "dashboard-02": async (page, frame) => {
        const found: string[] = [];
        const latency = frame.getByRole("tab", { name: "Latency" });
        await latency.click();
        await page.waitForTimeout(300);
        if ((await latency.getAttribute("aria-selected")) !== "true")
            found.push("the metric tabs do not switch");
        if (!(await frame.getByText(/^Milliseconds/).isVisible()))
            found.push("the latency tab does not show its chart");
        if ((await frame.locator("[_echarts_instance_] svg").count()) < 1)
            found.push("the chart is not drawn");
        await frame.getByRole("button", { name: /Show all/ }).click();
        // Angular (zoneless) renders a click's change in a macrotask, later
        // still while a chart animates: let the frame catch up.
        await page.waitForTimeout(200);
        if (
            (await frame
                .getByRole("listitem")
                .filter({ hasText: "rotated" })
                .count()) !== 1
        )
            found.push("show all does not show the rest of the feed");
        if ((await frame.getByRole("meter").count()) !== 4)
            found.push("the service meters are missing");
        if ((await frame.getByRole("progressbar").count()) !== 3)
            found.push("the sprint's progress bars are missing");
        const filled = await frame
            .locator('[data-slot="progress-indicator"]')
            .first()
            .evaluate((el) => el.getBoundingClientRect().width);
        if (filled < 1) found.push("the sprint's progress bars are empty");
        const team = frame.getByRole("navigation", { name: "Team pages" });
        await team.getByRole("button", { name: "Page 2" }).click();
        await page.waitForTimeout(200);
        const cell = (name: string) =>
            frame.getByRole("cell", { name, exact: true }).count();
        if (!(await cell("RP Radia Perlman")))
            found.push("the team table's second page is not shown");
        if (await cell("GH Grace Hopper"))
            found.push("the team table's first page stays shown");
        return found;
    },
    "builder-01": async (page, frame) => {
        const found: string[] = [];
        const items = frame.locator("[data-grid-layout-part=item]");
        const status = frame.getByRole("status").first();
        const start = await items.count();
        // Brought in from the keyboard: Enter, an arrow, Enter.
        await frame.getByLabel(/^Note widget/).focus();
        await page.keyboard.press("Enter");
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("Enter");
        await page.waitForTimeout(300);
        if ((await items.count()) !== start + 1)
            found.push("a widget brought in from the keyboard did not land");
        if (!(await status.textContent())?.includes("dropped"))
            found.push("the keyboard drop is not announced");
        // Brought in with the mouse.
        if (
            !(await dragGrid(page, frame, {
                source: "Metric widget: One number and its trend",
            }))
        )
            found.push("a widget dragged onto the canvas did not land");
        // Resized from the keyboard: grab, Shift + an arrow, drop.
        await frame.getByLabel("Move Metric 1", { exact: true }).focus();
        await page.keyboard.press("Space");
        await page.keyboard.press("Shift+ArrowDown");
        await page.keyboard.press("Enter");
        await page.waitForTimeout(200);
        const metric = frame.getByRole("group", { name: "Metric 1" });
        if (((await metric.boundingBox())?.height ?? 0) < 200)
            found.push("Shift and an arrow did not resize the card");
        const count = await items.count();
        const removeNote = frame.getByRole("button", { name: "Remove Note 1" });
        if (!(await tipShown(page, frame, removeNote, "Remove")))
            found.push("a card's remove button shows no tooltip");
        await removeNote.click();
        await page.waitForTimeout(200);
        if ((await items.count()) !== count - 1)
            found.push("the remove button did not remove its card");
        const edit = frame.getByRole("button", { name: "Edit layout" });
        await edit.click();
        // Angular (zoneless) renders a click's change in a macrotask.
        await page.waitForTimeout(200);
        if (
            (await frame
                .locator("[data-grid-layout-part=drag-handle]")
                .count()) +
                (await frame.getByLabel(/^Metric widget/).count()) !==
            0
        )
            found.push("view mode still shows the handles or the catalog");
        await edit.click();
        await frame.getByRole("button", { name: "Reset" }).click();
        await page.waitForTimeout(300);
        if ((await items.count()) !== start)
            found.push("reset did not bring the starting widgets back");
        return found;
    },
    "builder-02": async (page, frame) => {
        const found: string[] = [];
        const items = frame.locator("[data-grid-layout-part=item]");
        const start = await items.count();
        await frame.getByLabel("Switch field", { exact: true }).click();
        await page.waitForTimeout(200);
        if ((await items.count()) !== start + 1)
            found.push("a click on the palette did not add a field");
        if (!(await frame.getByText("Switch properties").isVisible()))
            found.push("a new field is not open in the properties panel");
        const editName = frame.getByRole("button", { name: "Edit Full name" });
        if (!(await tipShown(page, frame, editName, "Edit")))
            found.push("a field's edit toggle shows no tooltip");
        await editName.click();
        await page.waitForTimeout(100);
        const focused = await frame.evaluate(
            () => (document.activeElement as HTMLInputElement)?.value,
        );
        if (focused !== "Full name")
            found.push("editing a field does not focus its label");
        await page.keyboard.press("ControlOrMeta+A");
        await page.keyboard.type("Your name");
        if (
            !(await frame.getByLabel("Move Your name", { exact: true }).count())
        )
            found.push("the label typed in the properties is not on its card");
        // Reordered from the keyboard: grab, down, drop.
        const before = await frame
            .getByRole("group", { name: "Your name" })
            .boundingBox();
        await frame.getByLabel("Move Your name", { exact: true }).focus();
        await page.keyboard.press("Space");
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("Enter");
        await page.waitForTimeout(200);
        const after = await frame
            .getByRole("group", { name: "Your name" })
            .boundingBox();
        if (!before || !after || after.y <= before.y)
            found.push("the keyboard did not move a field down the form");
        await frame.getByRole("button", { name: "View JSON" }).click();
        await page.waitForTimeout(400);
        if (!(await frame.getByRole("dialog").getByText('"your_name"').count()))
            found.push("the JSON dialog does not show the schema");
        await page.keyboard.press("Escape");
        await page.waitForTimeout(400);
        await frame.getByRole("tab", { name: "Preview" }).click();
        const submit = frame.getByRole("button", { name: "Submit" });
        await submit.click();
        // Angular (zoneless) renders a click's change in a macrotask.
        await page.waitForTimeout(200);
        if ((await errorsShown(frame)) !== 3)
            found.push("an empty preview does not report its required fields");
        await frame.getByLabel("Your name *").fill("Ada Lovelace");
        await frame.getByLabel("Work email *").fill("ada@example.com");
        await frame.getByLabel("Ticket *").click();
        await frame.getByRole("option", { name: "Speaker" }).click();
        await frame
            .getByRole("checkbox", { name: "I accept the code of conduct *" })
            .click();
        await submit.click();
        await page.waitForTimeout(1000);
        if (!(await toastTitles(frame)).includes("Response sent"))
            found.push("a complete preview ends in no toast");
        return found;
    },
    "builder-03": async (page, frame) => {
        const found: string[] = [];
        const toggle = (name: string) =>
            frame.locator("header").getByRole("button", { name });
        const editorTabs = frame
            .getByRole("tablist", { name: "Tabs" })
            .getByRole("tab");
        // Opened when it is not (a narrow frame starts with it closed, over
        // the editor).
        const show = async (name: string) => {
            if ((await toggle(name).getAttribute("aria-pressed")) !== "true")
                await toggle(name).click();
        };
        await show("Explorer");
        await frame.getByRole("treeitem", { name: "store.ts" }).click();
        await page.waitForTimeout(300);
        if (
            (await frame
                .getByRole("tab", { name: "store.ts", selected: true })
                .count()) !== 1
        )
            found.push("a file opened from the tree is not the active tab");
        if (!(await frame.getByText("src/store.ts").first().isVisible()))
            found.push("the active file's path is not shown");
        await show("Properties");
        await page.waitForTimeout(200);
        if (
            !(await frame
                .getByRole("region", { name: "File properties" })
                .getByText("TypeScript", { exact: true })
                .isVisible())
        )
            found.push("the properties panel does not follow the active tab");
        await toggle("Properties").click();
        const count = await editorTabs.count();
        await frame.getByRole("button", { name: "Close orders.tsx" }).click();
        await page.waitForTimeout(200);
        if ((await editorTabs.count()) !== count - 1)
            found.push("a tab's close button did not close it");
        // Split: a tab dropped on the tabset's end edge.
        const tab = await frame
            .getByRole("tab", { name: "README.md" })
            .boundingBox();
        const content = await frame
            .locator("[data-slot=dockable-tabset]")
            .first()
            .boundingBox();
        if (tab && content) {
            await page.mouse.move(
                tab.x + tab.width / 2,
                tab.y + tab.height / 2,
            );
            await page.mouse.down();
            await page.mouse.move(tab.x + 20, tab.y + 30, { steps: 4 });
            await page.mouse.move(
                content.x + content.width - 12,
                content.y + content.height / 2,
                { steps: 10 },
            );
            await page.mouse.up();
            await page.waitForTimeout(400);
        }
        if ((await frame.locator("[data-slot=dockable-tabset]").count()) !== 2)
            found.push("a tab dropped on the edge did not split the tabset");
        const consoleToggle = toggle("Console");
        await consoleToggle.click();
        await page.waitForTimeout(200);
        if (
            !(await frame
                .getByRole("log", { name: "Console output" })
                .isVisible())
        )
            found.push("the console toggle does not open the console");
        await consoleToggle.click();
        await page.waitForTimeout(200);
        if (
            await frame.getByRole("log", { name: "Console output" }).isVisible()
        )
            found.push("the console toggle does not close the console");
        return found;
    },
    "builder-04": async (page) => {
        const found: string[] = [];
        // Wide: the three panes (the docs column is narrower than they need).
        const frame = await open(page, "builder-04", 760, {
            theme: "light",
            width: 1280,
        });
        const nodes = frame.locator("[data-flow-part=node]");
        const edges = frame.locator("[data-flow-part=edge]");
        const step = (name: string) =>
            frame.locator(`[data-flow-part=node][aria-label="${name}"]`);
        const status = frame.locator("header [role=status]");
        const focusedPart = () =>
            frame.evaluate(
                () =>
                    (document.activeElement as HTMLElement | null)?.dataset
                        .flowPart,
            );
        const startNodes = await nodes.count();
        const startEdges = await edges.count();
        // The palette's search.
        const search = frame.getByRole("searchbox", { name: "Search steps" });
        const palette = frame.locator("aside").first().getByRole("button");
        await search.fill("slack");
        if ((await palette.filter({ hasText: "Send email" }).count()) !== 0)
            found.push("the search does not narrow the steps");
        await frame.getByRole("button", { name: "Clear search" }).click();
        // A step added from the keyboard.
        await frame.getByRole("button", { name: /^Send email/ }).focus();
        await page.keyboard.press("Enter");
        await page.waitForTimeout(300);
        if ((await nodes.count()) !== startNodes + 1)
            found.push("Enter on a palette step did not add it");
        if ((await focusedPart()) !== "node")
            found.push(
                "a step added from the keyboard does not take the focus",
            );
        if (!(await frame.getByText("Action properties").isVisible()))
            found.push("a new step is not open in the properties panel");
        // Its properties.
        await frame.getByLabel("Name", { exact: true }).fill("Welcome email");
        if ((await step("Welcome email, action").count()) !== 1)
            found.push("the name typed in the properties is not on its card");
        // Backspace in a field edits the field, not the canvas.
        await page.keyboard.type("!");
        await page.keyboard.press("Backspace");
        if ((await nodes.count()) !== startNodes + 1)
            found.push("Backspace in the properties deletes the step");
        // Validation marks the loose step and announces the count.
        await frame.getByRole("button", { name: "Validate" }).click();
        // Angular (zoneless) renders a click's change in a macrotask.
        await page.waitForTimeout(200);
        if (!(await status.textContent())?.includes("1 step is not connected"))
            found.push("Validate does not announce the loose step");
        const loose = frame.getByText("Not connected", { exact: true });
        if ((await loose.count()) !== 1)
            found.push("Validate does not mark the loose step");
        // A connection drawn from a handle to another.
        const from = await frame
            .getByLabel("Notify sales output", { exact: true })
            .boundingBox();
        const to = await frame
            .getByLabel("Welcome email input", { exact: true })
            .boundingBox();
        if (from && to) {
            await page.mouse.move(
                from.x + from.width / 2,
                from.y + from.height / 2,
            );
            await page.mouse.down();
            await page.mouse.move(to.x + 4, to.y + 4, { steps: 8 });
            await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, {
                steps: 4,
            });
            await page.mouse.up();
            await page.waitForTimeout(200);
        }
        if ((await edges.count()) !== startEdges + 1)
            found.push("dragging from a handle to another does not connect");
        if ((await loose.count()) !== 0)
            found.push("a connected step stays marked loose");
        // The connection selected from the keyboard and deleted.
        const connection = frame.locator(
            '[data-flow-part=edge][aria-label="Notify sales to Welcome email"]',
        );
        await connection.focus();
        await page.keyboard.press("Enter");
        await frame.getByRole("button", { name: "Delete connection" }).click();
        await page.waitForTimeout(200);
        if ((await edges.count()) !== startEdges)
            found.push("a connection's toolbar does not delete it");
        // A test run, step by step, ending in a toast.
        await frame.getByRole("button", { name: "Run", exact: true }).click();
        await page.waitForTimeout(200);
        if (
            (await frame
                .locator("[data-flow-part=node] [data-slot=spinner]")
                .count()) !== 1
        )
            found.push("a run does not show the step it is on");
        await page.waitForTimeout(2600);
        if (!(await toastTitles(frame)).includes("Test run finished"))
            found.push("a run ends in no toast");
        if ((await frame.getByText("Done", { exact: true }).count()) !== 4)
            found.push("a run does not mark the four steps it ran done");
        if ((await frame.getByText("Skipped", { exact: true }).count()) !== 2)
            found.push("a run does not skip the branch the record leaves");
        // The JSON, with its copy button.
        await frame.getByRole("button", { name: "Export JSON" }).click();
        await page.waitForTimeout(400);
        const dialog = frame.getByRole("dialog");
        if (!(await dialog.getByText('"Welcome email"').count()))
            found.push("the export does not show the workflow's JSON");
        if (!(await dialog.getByRole("button", { name: "Copy JSON" }).count()))
            found.push("the export has no copy button");
        await page.keyboard.press("Escape");
        await page.waitForTimeout(400);
        // Tidy: the loose step moves into a row.
        const before = await step("Welcome email, action").boundingBox();
        await frame.getByRole("button", { name: "Tidy up" }).click();
        await page.waitForTimeout(500);
        const after = await step("Welcome email, action").boundingBox();
        if (!before || !after || (before.x === after.x && before.y === after.y))
            found.push("Tidy up does not move the steps");
        // On a phone: one view at a time, with a way back.
        const phone = await open(page, "builder-04", 760, {
            theme: "light",
            width: 375,
        });
        const phoneNodes = phone.locator("[data-flow-part=node]");
        const count = await phoneNodes.count();
        await phone.getByRole("button", { name: "Add step" }).click();
        await page.waitForTimeout(100);
        if (
            !(
                await phone.evaluate(() =>
                    document.activeElement?.getAttribute("aria-label"),
                )
            )?.includes("Search steps")
        )
            found.push("narrow, the steps view does not take the focus");
        await phone.getByRole("button", { name: /^Wait/ }).focus();
        await page.keyboard.press("Enter");
        await page.waitForTimeout(300);
        if ((await phoneNodes.count()) !== count + 1)
            found.push("narrow, Enter on a step does not add it");
        if (
            (await phone.evaluate(
                () =>
                    (document.activeElement as HTMLElement | null)?.dataset
                        .flowPart,
            )) !== "node"
        )
            found.push("narrow, the new step does not take the focus");
        await phone.getByRole("button", { name: "Edit step" }).click();
        await page.waitForTimeout(100);
        if (
            (await phone.evaluate(
                () => (document.activeElement as HTMLInputElement)?.value,
            )) !== "Wait"
        )
            found.push("narrow, Edit step does not focus the step's name");
        await phone.getByRole("button", { name: "Back to the canvas" }).click();
        await page.waitForTimeout(200);
        if (
            !(await phone.getByRole("button", { name: "Add step" }).isVisible())
        )
            found.push("narrow, the properties do not lead back to the canvas");
        return found;
    },
    "data-01": async (page, frame) => {
        const found: string[] = [];
        const count = frame.getByText(/people (in the workspace|match)/);
        const search = frame.getByRole("searchbox", { name: "Search users" });
        await search.fill("ada");
        await page.waitForTimeout(200);
        if (!/match/.test((await count.textContent()) ?? ""))
            found.push("the search does not narrow the rows");
        await search.fill("");
        await frame.getByRole("combobox", { name: "Role" }).click();
        await frame.getByRole("option", { name: "Viewer" }).click();
        await page.waitForTimeout(200);
        const roles = await frame
            .locator('[data-slot="data-grid-row"]')
            .allTextContents();
        if (!roles.length || roles.some((row) => !row.includes("Viewer")))
            found.push("the role filter does not narrow the rows");
        await frame.getByRole("button", { name: "Reset" }).click();
        // The second row: the first is the owner, whom no bulk action takes.
        await frame
            .locator('[data-slot="data-grid-select-cell"]')
            .nth(1)
            .click();
        const bar = frame.getByRole("toolbar", { name: "Selected users" });
        if (!(await bar.getByText("1 selected").isVisible()))
            found.push("selecting a row shows no bulk action bar");
        await bar.getByRole("button", { name: "Delete" }).click();
        // Angular renders the opened confirmation a frame later.
        await page.waitForTimeout(200);
        const confirm = frame.getByRole("alertdialog");
        if (!(await confirm.isVisible()))
            found.push("the bulk delete asks for no confirmation");
        await confirm.getByRole("button", { name: "Cancel" }).click();
        await page.waitForTimeout(400);
        await bar.getByRole("button", { name: "Clear selection" }).click();
        // The grid renders the columns in view: the actions are at its end.
        const toEnd = () =>
            frame.locator('[data-slot="data-grid"]').evaluate((grid) => {
                grid.scrollLeft = grid.scrollWidth;
            });
        await toEnd();
        const actions = frame
            .getByRole("button", { name: /^Actions for / })
            .nth(1);
        if (!(await tipShown(page, frame, actions, "Actions")))
            found.push("a row's actions button shows no tooltip");
        await actions.click();
        await frame.getByRole("menuitem", { name: "Edit" }).click();
        const drawer = frame.getByRole("dialog", { name: "Edit user" });
        await drawer.waitFor({ state: "visible", timeout: 3000 });
        await drawer.getByLabel("Name").fill("");
        await drawer.getByRole("button", { name: "Save changes" }).click();
        // Angular renders the messages a frame later.
        await page.waitForTimeout(200);
        if ((await errorsShown(frame)) !== 1)
            found.push("an empty name shows no error in the drawer");
        await drawer.getByLabel("Name").fill("Grace Brewster Hopper");
        await drawer.getByRole("button", { name: "Save changes" }).click();
        await page.waitForTimeout(900);
        if (!(await toastTitles(frame)).includes("User updated"))
            found.push("saving the drawer ends in no toast");
        if (!(await frame.getByText("Grace Brewster Hopper").count()))
            found.push("the edit is not in the grid");
        await frame.getByRole("button", { name: "Page 2" }).click();
        if (!(await frame.getByText(/^Page 2 of/).isVisible()))
            found.push("the pages do not move");
        await toEnd();
        await frame
            .getByRole("button", { name: /^Actions for / })
            .first()
            .click();
        await frame.getByRole("menuitem", { name: "Delete" }).click();
        await confirm.getByRole("button", { name: "Delete" }).click();
        await page.waitForTimeout(900);
        if (!(await toastTitles(frame)).includes("User deleted"))
            found.push("a row's delete ends in no toast");
        if ((await focusedHeading(frame)) !== "Users")
            found.push("after a delete the focus is not on the title");
        return found;
    },
    "data-02": async (page, frame) => {
        const found: string[] = [];
        // Angular renders a click a frame later.
        const settle = () => page.waitForTimeout(150);
        const current = () =>
            frame
                .locator('[data-slot="breadcrumb-page"]')
                .textContent()
                .then((text) => text ?? "");
        await frame.getByRole("treeitem", { name: "Design" }).click();
        await settle();
        if ((await current()) !== "Design")
            found.push("the tree does not move the breadcrumb");
        await frame
            .getByRole("navigation", { name: "Folder path" })
            .getByRole("link", { name: "My drive" })
            .click();
        await settle();
        if ((await current()) !== "My drive")
            found.push("the breadcrumb does not go back up");
        await frame.getByRole("button", { name: "Photos" }).click();
        await settle();
        if ((await current()) !== "Photos")
            found.push("a folder in the list does not open");
        const grid = frame.getByRole("button", { name: "Grid" });
        if (!(await tipShown(page, frame, grid, "Grid view")))
            found.push("the grid view toggle shows no tooltip");
        await grid.click();
        await settle();
        if ((await grid.getAttribute("aria-pressed")) !== "true")
            found.push("the grid view does not toggle on");
        const chooser = page.waitForEvent("filechooser");
        await frame.locator('[data-slot="drop-zone"]').click();
        await (await chooser).setFiles({
            name: "Notes.txt",
            mimeType: "text/plain",
            buffer: Buffer.from("notes"),
        });
        await page.waitForTimeout(800);
        if (!(await toastTitles(frame)).includes("File uploaded"))
            found.push("an upload ends in no toast");
        await frame.getByRole("button", { name: "Notes.txt" }).click();
        await settle();
        const details = frame.getByRole("complementary", { name: "Details" });
        if (!(await details.getByText("Notes.txt").isVisible()))
            found.push("the details do not show the selected file");
        const link = await details.getByLabel("Share link").inputValue();
        if (
            !link.startsWith("https://") ||
            (await copied(
                page,
                frame,
                details.getByRole("button", { name: "Copy", exact: true }),
            )) !== link
        )
            found.push("the file's share link is not copied");
        // A file's context menu: the details' actions on a right-click.
        await frame
            .getByRole("button", { name: "Notes.txt" })
            .click({ button: "right" });
        await frame.getByRole("menuitem", { name: "Copy link" }).click();
        await page.waitForTimeout(300);
        if (
            !(await toastTitles(frame)).includes("Link copied") ||
            (await frame.evaluate(() => navigator.clipboard.readText())) !==
                link
        )
            found.push("a file's context menu does not copy its link");
        const rule = frame.getByRole("separator", {
            name: "Resize the folders",
        });
        const before = await rule.getAttribute("aria-valuenow");
        await rule.focus();
        await page.keyboard.press("ArrowRight");
        await settle();
        if ((await rule.getAttribute("aria-valuenow")) === before)
            found.push("the splitter does not resize");
        // On a phone: one pane at a time, with a way back.
        const phone = await open(page, "data-02", 720, {
            theme: "light",
            width: 375,
        });
        const focused = () =>
            phone.evaluate(() => document.activeElement?.textContent ?? "");
        await phone.getByRole("button", { name: "Folders" }).click();
        if ((await focused()) !== "Folders")
            found.push("narrow, the folders view does not take the focus");
        await phone.getByRole("treeitem", { name: "Finance" }).click();
        await phone.getByRole("button", { name: "Payroll.xlsx" }).click();
        await settle();
        if ((await focused()) !== "Details")
            found.push("narrow, a file does not open its details view");
        await phone.getByRole("button", { name: "Finance" }).click();
        await settle();
        if ((await focused()) !== "Finance")
            found.push("narrow, the details do not lead back to the files");
        return found;
    },
    "data-03": async (page, frame) => {
        const found: string[] = [];
        const count = async () =>
            Number(
                (
                    (await frame
                        .getByText(/of 180 customers match/)
                        .textContent()) ?? ""
                ).match(/\d+/)?.[0],
            );
        const shownQuery = () =>
            frame
                .getByRole("region", { name: "Query" })
                .locator("pre:visible")
                .textContent()
                .then((text) => text ?? "");
        const showing = () =>
            frame.getByText(/^Showing \d+–\d+ of \d+$/).textContent();
        const before = await count();
        const sql = await shownQuery();
        const rows = await showing();
        // Editing the query: the count, the results and the SQL follow.
        await frame
            .getByRole("button", { name: "Remove rule" })
            .first()
            .click();
        await page.waitForTimeout(200);
        if ((await count()) === before)
            found.push("removing a rule does not change the count");
        if ((await showing()) === rows)
            found.push("removing a rule does not change the results");
        if ((await shownQuery()) === sql)
            found.push("removing a rule does not change the SQL");
        await frame.getByRole("button", { name: "Page 2" }).click();
        await page.waitForTimeout(200);
        if (!(await frame.getByText(/^Showing 9–16 of/).isVisible()))
            found.push("the result pages do not move");
        await frame.getByRole("tab", { name: "MongoDB" }).click();
        await page.waitForTimeout(300);
        if (!(await shownQuery()).includes("$"))
            found.push("the MongoDB tab shows no MongoDB filter");
        const copy = frame.getByRole("button", { name: "Copy MongoDB query" });
        await copy.click();
        await page.waitForTimeout(200);
        if (
            (await copy.getAttribute("data-copied")) === null &&
            (await copy.getAttribute("data-failed")) === null
        )
            found.push("the copy button does not copy");
        // A rule without a value: the save refuses it and shows it red.
        await frame.getByRole("button", { name: "Add rule" }).first().click();
        const save = frame.getByRole("button", { name: "Save segment" });
        await save.click();
        await page.waitForTimeout(200);
        if (
            !(await frame
                .locator("[data-query-builder-part=rule][data-invalid]")
                .count())
        )
            found.push("a rule without a value is not shown invalid");
        if (!(await frame.getByRole("alert").isVisible()))
            found.push("a save with an invalid rule says nothing");
        if (
            !(await frame.evaluate(() =>
                Boolean(document.activeElement?.closest("[data-invalid]")),
            ))
        )
            found.push("the focus did not move to the invalid rule");
        await page.keyboard.type("ada");
        await page.waitForTimeout(100);
        await save.click();
        await page.waitForTimeout(900);
        if (!(await toastTitles(frame)).includes("Segment saved"))
            found.push("a valid save ends in no toast");
        // A saved segment loads back into the builder.
        await frame.getByRole("combobox", { name: "Saved segments" }).click();
        await frame
            .getByRole("option", { name: "Lapsed paying customers" })
            .click();
        await page.waitForTimeout(200);
        if (
            (await frame.getByLabel("Name", { exact: true }).inputValue()) !==
            "Lapsed paying customers"
        )
            found.push("a saved segment does not load its name");
        if (
            (await frame.locator("[data-query-builder-part=rule]").count()) !==
            2
        )
            found.push("a saved segment does not load its rules");
        await frame.getByRole("button", { name: "New" }).click();
        await save.click();
        await page.waitForTimeout(200);
        if ((await errorsShown(frame)) !== 1)
            found.push("a segment without a name shows no error");
        return found;
    },
    "data-04": async (page) => {
        const found: string[] = [];
        // Wide: the field list beside the report (the docs column is
        // narrower than 56rem, where it folds).
        const frame = await open(page, "data-04", 720, {
            theme: "light",
            width: 1280,
        });
        const caption = () =>
            frame
                .locator("figcaption")
                .textContent()
                .then((text) => text ?? "");
        const headers = () =>
            frame
                .getByRole("treegrid")
                .getByRole("columnheader")
                .allTextContents();
        const view = (name: string) =>
            frame.getByRole("button", { name, exact: true }).click();
        await view("Chart");
        const chartBefore = await caption();
        const bars = frame.locator('[data-slot="chart"] svg path');
        await bars
            .first()
            .waitFor({ state: "attached", timeout: 3000 })
            .catch(() => found.push("the chart draws nothing"));
        await view("Table");
        // Drag Quarter out of the columns, back to the unused fields.
        const quarter = frame
            .locator('[data-pivot-table-part="area"][data-area="cols"]')
            .getByText("Quarter", { exact: true });
        const unused = frame.locator(
            '[data-pivot-table-part="area"][data-area="unused"]',
        );
        const from = await quarter.boundingBox();
        const to = await unused.boundingBox();
        if (!from || !to) found.push("the field list is not shown");
        else {
            await page.mouse.move(from.x + 8, from.y + from.height / 2);
            await page.mouse.down();
            for (let step = 1; step <= 10; step++) {
                await page.mouse.move(
                    from.x +
                        8 +
                        ((to.x + to.width - 20 - from.x - 8) * step) / 10,
                    from.y +
                        from.height / 2 +
                        ((to.y + to.height / 2 - from.y - from.height / 2) *
                            step) /
                            10,
                );
                await page.waitForTimeout(30);
            }
            await page.mouse.up();
            await page.waitForTimeout(300);
        }
        if ((await headers()).some((text) => /^Q\d/.test(text.trim())))
            found.push(
                "moving a field out of the columns does not update the table",
            );
        await view("Chart");
        if ((await caption()) === chartBefore)
            found.push("moving a field does not update the chart");
        await view("Table");
        // A preset sets the whole configuration.
        await frame.getByRole("combobox", { name: "View" }).click();
        await frame.getByRole("option", { name: "Channel mix" }).click();
        await page.waitForTimeout(200);
        if (!(await frame.getByRole("rowheader", { name: "Online" }).count()))
            found.push("a preset does not set the rows");
        // Drill down: a cell lists its orders.
        await frame.locator('[data-slot="pivot-table-cell"]').first().click();
        const drawer = frame.getByRole("dialog");
        await drawer.waitFor({ state: "visible", timeout: 3000 });
        if (!(await drawer.getByRole("row").count()))
            found.push("a drill-down lists no orders");
        if (!(await drawer.getByText("Channel: Online").isVisible()))
            found.push("a drill-down does not say which cell it lists");
        await page.keyboard.press("Escape");
        await page.waitForTimeout(500);
        // Export: a toast, and the CSV ready to copy.
        await frame.getByRole("button", { name: "Export CSV" }).click();
        await page.waitForTimeout(600);
        if (!(await toastTitles(frame)).includes("CSV exported"))
            found.push("an export ends in no toast");
        if (
            !(await frame.evaluate(
                () => document.activeElement?.textContent === "CSV export",
            ))
        )
            found.push("after an export the focus is not on the CSV");
        if (
            !(await frame.getByRole("button", { name: "Copy CSV" }).isVisible())
        )
            found.push("the export has no copy button");
        // On a phone the field list folds behind a button.
        const phone = await open(page, "data-04", 720, {
            theme: "light",
            width: 375,
        });
        const fields = phone.getByRole("button", { name: "Fields" });
        if (
            (await phone
                .locator('[data-pivot-table-part="area"][data-area="rows"]')
                .count()) !== 0
        )
            found.push("narrow, the field list is not folded");
        await fields.click();
        if ((await fields.getAttribute("aria-expanded")) !== "true")
            found.push("narrow, Fields does not unfold the field list");
        if (
            !(await phone.evaluate(
                () => document.activeElement?.textContent === "Report fields",
            ))
        )
            found.push("narrow, the field list does not take the focus");
        return found;
    },
    "project-01": async (page, frame) => {
        const found: string[] = [];
        const status = frame.getByRole("status").first();
        const said = async () => (await status.textContent()) ?? "";
        const timelineCell = (name: string) =>
            frame.locator(
                `[data-slot="gantt-timeline-cell"][aria-label="${name}"]`,
            );
        const bar = (name: string) =>
            timelineCell(name).locator('[data-slot="gantt-bar"]');
        // Moved from the keyboard: Space holds the bar, an arrow moves it a
        // day, Enter drops it; QA testing waits for it and follows.
        const before = await bar("Front end").boundingBox();
        await timelineCell("Front end").focus();
        await page.keyboard.press("Space");
        if (!(await said()).includes("grabbed"))
            found.push("Space on a bar's cell does not say it is grabbed");
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("Enter");
        await page.waitForTimeout(200);
        const after = await bar("Front end").boundingBox();
        if (!before || !after || after.x <= before.x)
            found.push("the arrows and Enter did not move the task");
        if (!(await said()).includes("moved too"))
            found.push("a task moved later does not push the one after it");
        // Moved by the pointer: Content writing two weeks later (pressed
        // past its middle, clear of the links that cross it).
        const box = await bar("Content writing").boundingBox();
        if (box) {
            const x = box.x + box.width * 0.8;
            const y = box.y + box.height / 2;
            await page.mouse.move(x, y);
            await page.mouse.down();
            await page.mouse.move(x + 10, y, { steps: 4 });
            await page.mouse.move(x + 160, y, { steps: 10 });
            await page.mouse.up();
            await page.waitForTimeout(250);
        }
        const moved = await bar("Content writing").boundingBox();
        if (!box || !moved || moved.x <= box.x + 40)
            found.push("a bar dragged by the pointer did not move");
        if (!(await said()).startsWith("Content writing:"))
            found.push("a pointer move is not said");
        // The zoom: a day per column.
        const cells = frame.locator('[data-slot="gantt-scale-cell"]');
        const weeks = await cells.count();
        await frame.getByRole("radio", { name: "Day" }).click();
        await page.waitForTimeout(200);
        if ((await cells.count()) <= weeks)
            found.push("the Day zoom does not show more columns");
        await frame.getByRole("radio", { name: "Week" }).click();
        // The critical path, off and on.
        const critical = frame.locator(
            '[data-slot="gantt-bar"][data-critical]',
        );
        if (!(await critical.count()))
            found.push("the critical path is not shown");
        const toggle = frame.getByRole("button", { name: "Critical path" });
        await toggle.click();
        await page.waitForTimeout(200);
        if ((await critical.count()) !== 0)
            found.push("the toggle does not hide the critical path");
        await toggle.click();
        await page.waitForTimeout(200);
        if (!(await critical.count()))
            found.push("the toggle does not show the critical path again");
        // Selecting a task opens its details; saving updates the chart.
        await frame
            .locator('[data-slot="gantt-task-name"]', { hasText: "Wireframes" })
            .click();
        const drawer = frame.getByRole("dialog", { name: "Task details" });
        await drawer.waitFor({ state: "visible", timeout: 3000 });
        await drawer.getByLabel("Name").fill("");
        await drawer.getByRole("button", { name: "Save changes" }).click();
        // Angular renders the messages a frame later.
        await page.waitForTimeout(200);
        if ((await errorsShown(frame)) !== 1)
            found.push("an empty name shows no error in the drawer");
        await drawer.getByLabel("Name").fill("Wireframes and flows");
        await drawer
            .getByRole("button", { name: "Remove the link from Sign-off" })
            .click();
        await drawer.getByRole("button", { name: "Save changes" }).click();
        await page.waitForTimeout(900);
        if (!(await toastTitles(frame)).includes("Task updated"))
            found.push("saving the drawer ends in no toast");
        if (!(await timelineCell("Wireframes and flows").count()))
            found.push("the new name is not in the chart");
        // Deleting asks first, then the focus goes to the title.
        await frame
            .locator('[data-slot="gantt-task-name"]', { hasText: "Interviews" })
            .click();
        await drawer.waitFor({ state: "visible", timeout: 3000 });
        await drawer.getByRole("button", { name: "Delete" }).click();
        const confirm = frame.getByRole("alertdialog");
        await confirm.waitFor({ state: "visible", timeout: 3000 });
        await confirm.getByRole("button", { name: "Delete task" }).click();
        await page.waitForTimeout(900);
        if (!(await toastTitles(frame)).includes("Task deleted"))
            found.push("a confirmed delete ends in no toast");
        if (await timelineCell("Interviews").count())
            found.push("the deleted task is still in the chart");
        if ((await focusedHeading(frame)) !== "Website relaunch")
            found.push("after a delete the focus is not on the title");
        // Adding a task.
        await frame.getByRole("button", { name: "Add task" }).click();
        const adding = frame.getByRole("dialog", { name: "Add task" });
        await adding.waitFor({ state: "visible", timeout: 3000 });
        await adding.getByLabel("Name").fill("Usability tests");
        await adding.getByRole("button", { name: "Add task" }).click();
        await page.waitForTimeout(900);
        if (!(await toastTitles(frame)).includes("Task added"))
            found.push("adding a task ends in no toast");
        if (!(await timelineCell("Usability tests").count()))
            found.push("the new task is not in the chart");
        return found;
    },
    "project-02": async (page, frame) => {
        const found: string[] = [];
        const status = frame.getByRole("status").first();
        const said = async () => (await status.textContent()) ?? "";
        const column = (name: string) => frame.getByRole("region", { name });
        const card = (title: string) =>
            frame.getByRole("listitem", { name: title, exact: true });
        // Across columns by keyboard: picked up in Review, down past its
        // last card into Done, dropped.
        await card("Search results paging").focus();
        await page.keyboard.press("Space");
        await page.waitForTimeout(150);
        if (!(await said()).includes("picked up"))
            found.push("picking a card up from the keyboard is not said");
        await page.keyboard.press("ArrowDown");
        await page.waitForTimeout(150);
        await page.keyboard.press("ArrowDown");
        await page.waitForTimeout(150);
        if (!(await said()).includes("Done, 1 of"))
            found.push("a keyboard move into the next column is not said");
        await page.keyboard.press("Enter");
        await page.waitForTimeout(300);
        if (
            !(await column("Done")
                .getByRole("listitem", { name: "Search results paging" })
                .count())
        )
            found.push("the card moved by keyboard is not in Done");
        if (!(await said()).includes("moved to Done"))
            found.push("a keyboard drop across columns is not said");
        const focused = await frame.evaluate(
            () => document.activeElement?.getAttribute("aria-label") ?? "",
        );
        if (focused !== "Search results paging")
            found.push("the focus does not follow the moved card");
        // The filters.
        const cards = frame.locator("[data-card]");
        const every = await cards.count();
        await frame
            .getByRole("searchbox", { name: "Search cards" })
            .fill("bug");
        await page.waitForTimeout(150);
        if ((await cards.count()) !== 2)
            found.push("the search does not narrow the cards");
        await frame.getByRole("button", { name: "Reset" }).click();
        await frame.getByRole("button", { name: "Sam Okafor" }).click();
        await page.waitForTimeout(150);
        if ((await cards.count()) !== 3)
            found.push("the people filter does not narrow the cards");
        await frame.getByRole("button", { name: "Sam Okafor" }).click();
        // Angular (zoneless) renders a click's change in a macrotask.
        await page.waitForTimeout(150);
        if ((await cards.count()) !== every)
            found.push("the people filter does not let every card back");
        // Added at a column's foot.
        await column("Backlog")
            .getByRole("button", { name: "Add a card" })
            .click();
        // Angular (zoneless) renders a click's change in a macrotask: the
        // title's field takes the focus once it has.
        await page.waitForTimeout(150);
        await page.keyboard.type("Write the release notes");
        await page.keyboard.press("Enter");
        await page.keyboard.press("Escape");
        // Angular (zoneless) renders a keypress's change in a macrotask.
        await page.waitForTimeout(150);
        if (!(await card("Write the release notes").count()))
            found.push("a card typed at a column's foot was not added");
        // The menu: moved to In progress (over its limit), duplicated,
        // deleted with an undo.
        await frame
            .getByRole("button", {
                name: "Actions for Write the release notes",
            })
            .click();
        await frame.getByRole("menuitem", { name: "In progress" }).click();
        await page.waitForTimeout(200);
        if (
            !(await column("In progress")
                .getByRole("listitem", { name: "Write the release notes" })
                .count())
        )
            found.push("Move to does not move the card");
        await frame
            .getByRole("button", {
                name: "Actions for Offline mode for the inbox",
            })
            .click();
        await frame.getByRole("menuitem", { name: "In progress" }).click();
        await page.waitForTimeout(200);
        if (!(await column("In progress").getByText("Over limit").count()))
            found.push("a column past its limit does not say so");
        await frame
            .getByRole("button", {
                name: "Actions for Write the release notes",
            })
            .click();
        await frame.getByRole("menuitem", { name: "Duplicate" }).click();
        await page.waitForTimeout(200);
        if (!(await card("Write the release notes (copy)").count()))
            found.push("Duplicate does not copy the card");
        await frame
            .getByRole("button", {
                name: "Actions for Write the release notes (copy)",
            })
            .click();
        await frame.getByRole("menuitem", { name: "Delete" }).click();
        await page.waitForTimeout(900);
        if (!(await toastTitles(frame)).includes("Card deleted"))
            found.push("a deleted card ends in no toast");
        if (await card("Write the release notes (copy)").count())
            found.push("the deleted card is still on the board");
        // The dialog: an empty title is refused, a label and a new title
        // are saved.
        await frame
            .getByRole("button", { name: "Onboarding checklist", exact: true })
            .click();
        const dialog = frame.getByRole("dialog", { name: "Edit card" });
        await dialog.waitFor({ state: "visible", timeout: 3000 });
        await dialog.getByLabel("Title").fill("");
        await dialog.getByRole("button", { name: "Save card" }).click();
        // Angular (zoneless) renders a submit's errors in a macrotask.
        await page.waitForTimeout(150);
        if ((await errorsShown(frame)) !== 1)
            found.push("an empty title shows no error in the dialog");
        await dialog.getByLabel("Title").fill("First-run checklist");
        await dialog.getByLabel("Labels").fill("Urgent");
        await page.keyboard.press("Enter");
        await dialog.getByRole("button", { name: "Save card" }).click();
        await page.waitForTimeout(900);
        if (!(await toastTitles(frame)).includes("Card saved"))
            found.push("saving the dialog ends in no toast");
        if (!(await card("First-run checklist").getByText("Urgent").count()))
            found.push("the dialog's changes are not on the card");
        return found;
    },
    "communication-01": async (page) => {
        const found: string[] = [];
        // Wide: the three panes (the docs column is narrower than they need).
        const frame = await open(page, "communication-01", 760, {
            theme: "light",
            width: 1280,
        });
        for (const name of [
            "Resize the mailboxes",
            "Resize the message list",
        ]) {
            const rule = frame.getByRole("separator", { name });
            const before = await rule.getAttribute("aria-valuenow");
            await rule.focus();
            await page.keyboard.press("ArrowRight");
            // Angular (zoneless) renders a keypress's change in a macrotask.
            await page.waitForTimeout(100);
            if ((await rule.getAttribute("aria-valuenow")) === before)
                found.push(`“${name}” does not resize`);
        }
        const messages = frame.getByRole("tabpanel").locator("li button");
        // The list settles once the tab's panel has switched (Base UI keeps
        // the leaving panel for a frame or two): counted until it does.
        const settled = async (count: number) => {
            for (let i = 0; i < 20 && (await messages.count()) !== count; i++)
                await page.waitForTimeout(50);
            return messages.count();
        };
        await frame
            .getByRole("searchbox", { name: "Search mail" })
            .fill("storage");
        if ((await settled(1)) !== 1)
            found.push("the search does not narrow the messages");
        await frame.getByRole("button", { name: "Clear search" }).click();
        await frame.getByRole("tab", { name: "Unread" }).click();
        if ((await settled(3)) !== 3)
            found.push("the Unread tab does not keep the unread messages");
        await messages.first().click();
        await page.waitForTimeout(200);
        const subject = frame.getByRole("heading", {
            name: "Compiler review on Thursday",
        });
        if (!(await subject.isVisible()))
            found.push("selecting a message does not show it");
        if (!(await frame.getByText("2 unread in your inbox.").isVisible()))
            found.push("an opened message stays unread");
        const send = frame.getByRole("button", { name: "Send" });
        await send.click();
        await page.waitForTimeout(200);
        if ((await errorsShown(frame)) !== 1)
            found.push("an empty reply shows no error");
        await frame.getByLabel("Reply to Grace Hopper").fill("Thursday works.");
        await send.click();
        await page.waitForTimeout(900);
        if (!(await toastTitles(frame)).includes("Reply sent"))
            found.push("a reply ends in no toast");
        if (
            !(await frame
                .getByRole("list", { name: "Replies" })
                .getByText("Thursday works.")
                .isVisible())
        )
            found.push("a reply does not land in the thread");
        // On a phone: one pane at a time, with a way back.
        const phone = await open(page, "communication-01", 760, {
            theme: "light",
            width: 375,
        });
        const focused = () =>
            phone.evaluate(() => document.activeElement?.textContent ?? "");
        await phone.getByRole("button", { name: /Alan Turing/ }).click();
        await page.waitForTimeout(200);
        if (!(await focused()).includes("Puzzle for the newsletter"))
            found.push("narrow, a message does not open its own view");
        await phone.getByRole("button", { name: "Inbox" }).click();
        await page.waitForTimeout(200);
        if ((await focused()) !== "Inbox")
            found.push("narrow, the message does not lead back to the list");
        await phone.getByRole("button", { name: "Mailboxes" }).click();
        await page.waitForTimeout(200);
        if ((await focused()) !== "Mailboxes")
            found.push("narrow, the mailboxes view does not take the focus");
        await phone.getByRole("button", { name: /^Starred/ }).click();
        await page.waitForTimeout(200);
        if ((await focused()) !== "Starred")
            found.push("narrow, a mailbox does not lead back to its list");
        return found;
    },
    "communication-02": async (page) => {
        const found: string[] = [];
        const frame = await open(page, "communication-02", 720, {
            theme: "light",
            width: 1280,
        });
        await frame.getByRole("button", { name: /^Alan Turing/ }).click();
        if (
            !(await frame
                .getByRole("heading", { name: "Alan Turing", level: 2 })
                .isVisible())
        )
            found.push("a conversation does not open");
        const box = frame.getByRole("textbox", { name: "Message Alan Turing" });
        await box.click();
        await page.keyboard.type("Line one");
        await page.keyboard.press("Shift+Enter");
        await page.keyboard.type("line two");
        if (!(await box.inputValue()).includes("\n"))
            found.push("Shift+Enter does not start a new line");
        await page.keyboard.press("Enter");
        // Angular (zoneless) renders a change in a macrotask.
        await page.waitForTimeout(200);
        const thread = frame.getByRole("list", { name: "Messages" });
        if (!(await thread.getByText("line two").isVisible()))
            found.push("Enter does not send the message");
        if ((await box.inputValue()) !== "")
            found.push("a sent message stays in the composer");
        await page.waitForTimeout(1000);
        if (!(await frame.getByText("Alan Turing is typing…").isVisible()))
            found.push("no typing indicator before the answer");
        await page.waitForTimeout(1800);
        if ((await thread.locator(":scope > li").count()) !== 4)
            found.push("the answer does not arrive");
        if (
            !(await tipShown(
                page,
                frame,
                frame.getByRole("button", { name: "Attach files" }),
                "Attach files",
            ))
        )
            found.push("the attach button shows no tooltip");
        const attach = async () => {
            const chooser = page.waitForEvent("filechooser");
            await frame.getByRole("button", { name: "Attach files" }).click();
            await (await chooser).setFiles({
                name: "Notes.txt",
                mimeType: "text/plain",
                buffer: Buffer.from("notes"),
            });
        };
        await attach();
        await page.waitForTimeout(200);
        const remove = frame.getByRole("button", { name: "Remove Notes.txt" });
        if (!(await remove.isVisible()))
            found.push("an attached file shows no chip");
        await remove.click();
        if (await remove.count()) found.push("a chip is not removed");
        await attach();
        await frame.getByRole("button", { name: "Send" }).click();
        await page.waitForTimeout(200);
        if (
            !(await thread
                .getByRole("list", { name: "Attachments" })
                .getByText("Notes.txt")
                .isVisible())
        )
            found.push("a sent attachment is not in the thread");
        // On a phone: the list or the thread, with a way back.
        const phone = await open(page, "communication-02", 720, {
            theme: "light",
            width: 375,
        });
        const focused = () =>
            phone.evaluate(() => document.activeElement?.textContent ?? "");
        await phone.getByRole("button", { name: /^Barbara Liskov/ }).click();
        if ((await focused()) !== "Barbara Liskov")
            found.push("narrow, a conversation does not open its own view");
        await phone
            .getByRole("button", { name: "Back to conversations" })
            .click();
        await page.waitForTimeout(200);
        if ((await focused()) !== "Conversations")
            found.push("narrow, the thread does not lead back to the list");
        return found;
    },
    "settings-01": async (page, frame) => {
        const found: string[] = [];
        const focused = () =>
            frame.evaluate(() => document.activeElement?.textContent ?? "");
        const nav = frame.getByRole("navigation", {
            name: "Settings sections",
        });
        // The nav scrolls to a section and follows the scroll.
        await nav.getByRole("button", { name: "Security" }).click();
        await page.waitForTimeout(300);
        if ((await focused()) !== "Security")
            found.push("the nav does not move the focus to its section");
        if (
            (await nav
                .getByRole("button", { name: "Security" })
                .getAttribute("aria-current")) !== "true"
        )
            found.push("the nav does not mark the section current");
        await nav.getByRole("button", { name: "Profile" }).click();
        await page.waitForTimeout(300);
        // Profile: a photo previewed, a required name, a save.
        const chooser = page.waitForEvent("filechooser");
        await frame.getByRole("button", { name: "Upload photo" }).click();
        await (await chooser).setFiles({
            name: "photo.png",
            mimeType: "image/png",
            buffer: Buffer.from(
                "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
                "base64",
            ),
        });
        await page.waitForTimeout(400);
        if (!(await frame.getByAltText("Your new photo").isVisible()))
            found.push("an uploaded photo is not previewed");
        const name = frame.getByLabel("Name", { exact: true });
        await name.fill("");
        const save = frame.getByRole("button", { name: "Save profile" });
        await save.click();
        // Angular (zoneless) renders a click's change in a macrotask: let
        // the frame catch up before each read that follows one.
        await page.waitForTimeout(200);
        if ((await errorsShown(frame)) !== 1)
            found.push("an empty name shows no error");
        await name.fill("Ada King");
        await save.click();
        await page.waitForTimeout(800);
        if (!(await toastTitles(frame)).includes("Profile saved"))
            found.push("a valid profile ends in no toast");
        // Notifications: a switch toggles.
        const digest = frame.getByRole("switch", { name: "Weekly digest" });
        await digest.click();
        await page.waitForTimeout(200);
        if ((await digest.getAttribute("aria-checked")) !== "true")
            found.push("a notification switch does not toggle");
        // Security: the password is checked, then changed.
        const update = frame.getByRole("button", { name: "Update password" });
        await update.click();
        await page.waitForTimeout(200);
        if ((await errorsShown(frame)) !== 2)
            found.push("an empty password change shows no errors");
        const [current, next, confirm] = await frame
            .locator('[data-slot="password-input-input"]')
            .all();
        await current?.fill("analytical-engine");
        await next?.fill("Lovelace1815");
        await confirm?.fill("Lovelace1816");
        await update.click();
        await page.waitForTimeout(200);
        if (!(await frame.getByText("The passwords do not match.").isVisible()))
            found.push("a mismatched confirmation is not reported");
        await confirm?.fill("Lovelace1815");
        await update.click();
        await page.waitForTimeout(800);
        if (!(await toastTitles(frame)).includes("Password changed"))
            found.push("a valid password change ends in no toast");
        // Two-factor: Enable shows the OTP step; a whole code turns it on.
        await frame.getByRole("button", { name: "Enable" }).click();
        await page.waitForTimeout(200);
        const slots = frame.locator('[data-slot="otp-field-input"]');
        if (!(await slots.first().isVisible()))
            found.push("enabling two-factor shows no OTP step");
        const key = await frame
            .getByLabel("Add this key to your authenticator app")
            .inputValue();
        if (
            (await copied(
                page,
                frame,
                frame.getByRole("button", { name: "Copy", exact: true }),
            )) !== key
        )
            found.push("the setup key's copy button does not copy it");
        await slots.first().focus();
        await page.keyboard.type("123456");
        await page.waitForTimeout(900);
        if (!(await frame.getByRole("button", { name: "Disable" }).isVisible()))
            found.push("a whole code does not turn two-factor on");
        // Sessions: one revoked.
        await frame.getByRole("button", { name: "Revoke iPhone" }).click();
        await page.waitForTimeout(600);
        if (await frame.getByRole("button", { name: "Revoke iPhone" }).count())
            found.push("a revoked session stays listed");
        // Danger zone: Delete waits for the phrase.
        await frame
            .getByRole("button", { name: "Delete account", exact: true })
            .first()
            .click();
        const dialog = frame.getByRole("alertdialog");
        await dialog.waitFor({ state: "visible" });
        const remove = dialog.getByRole("button", { name: "Delete account" });
        if (!(await remove.isDisabled()))
            found.push("deleting is enabled before the phrase is typed");
        await dialog.getByLabel("Confirmation").fill("delete my account");
        await remove.click();
        await page.waitForTimeout(1000);
        if (
            !(await toastTitles(frame)).includes(
                "Account scheduled for deletion",
            )
        )
            found.push("a confirmed deletion ends in no toast");
        return found;
    },
    "settings-02": async (page, frame) => {
        const found: string[] = [];
        // Plans: another card chosen, then switched to.
        await frame.getByRole("radio", { name: /^Business/ }).click();
        const change = frame.getByRole("button", {
            name: "Switch to Business",
        });
        if (!(await change.isVisible()))
            found.push("choosing another plan offers no switch");
        await change.click();
        await page.waitForTimeout(800);
        if (!(await toastTitles(frame)).includes("Plan changed"))
            found.push("a plan switch ends in no toast");
        if (
            !(await frame.evaluate(
                () => document.activeElement?.getAttribute("role") === "radio",
            ))
        )
            found.push("the focus does not go back to the chosen plan");
        if (
            !(await frame.getByText("You are on the Business plan").isVisible())
        )
            found.push("the switched plan is not the current one");
        if ((await frame.getByRole("meter").count()) !== 3)
            found.push("the usage is not three meters");
        // Payment method: the dialog's form is checked, then saved.
        await frame.getByRole("button", { name: "Edit" }).click();
        const dialog = frame.getByRole("dialog", {
            name: "Edit payment method",
        });
        await dialog.waitFor({ state: "visible" });
        const save = dialog.getByRole("button", { name: "Save card" });
        await save.click();
        // Angular (zoneless) renders a click's change in a macrotask: let
        // the frame catch up before each read that follows one.
        await page.waitForTimeout(200);
        if ((await errorsShown(frame)) !== 3)
            found.push("an empty card shows no error under its fields");
        await dialog.getByLabel("Card number").fill("4111 1111 1111 1111");
        await dialog.getByLabel("Expiry").fill("09/29");
        await dialog.getByLabel("CVC").fill("123");
        await save.click();
        await page.waitForTimeout(800);
        if (!(await frame.getByText("Visa ending in 1111").isVisible()))
            found.push("a saved card does not replace the one shown");
        // Invoices: one downloaded, then the next page.
        const download = frame.getByRole("button", {
            name: "Download INV-2048",
        });
        if (!(await tipShown(page, frame, download, "Download")))
            found.push("the download button shows no tooltip");
        await download.click();
        await page.waitForTimeout(600);
        if (!(await toastTitles(frame)).includes("Invoice downloaded"))
            found.push("a download ends in no toast");
        const pages = frame.getByRole("navigation", { name: "Invoice pages" });
        const next = pages.getByRole("button", { name: "Go to next page" });
        await next.click();
        await page.waitForTimeout(200);
        if (!(await frame.getByText("INV-1822").isVisible()))
            found.push("the invoices' next page is not shown");
        await next.click();
        await page.keyboard.press("Enter");
        await page.waitForTimeout(200);
        if (
            (await pages
                .getByRole("button", { name: "Page 3" })
                .getAttribute("aria-current")) !== "page" ||
            (await next.getAttribute("aria-disabled")) !== "true"
        )
            found.push("the invoices' pages do not stop at the last one");
        if (
            !(await next.evaluate(
                (button) => button === document.activeElement,
            ))
        )
            found.push("the focus leaves Next at the last page");
        return found;
    },
    "onboarding-01": async (page, frame) => {
        const found: string[] = [];
        const focused = () =>
            frame.evaluate(() => document.activeElement?.textContent ?? "");
        const next = frame.getByRole("button", { name: "Continue" });
        await next.click();
        if ((await errorsShown(frame)) !== 3)
            found.push("an empty first step shows no error under each field");
        const steps = frame.locator('[data-slot="steps-trigger"]');
        if (!(await steps.nth(1).isDisabled()))
            found.push("a step ahead opens before this one is valid");
        await frame.getByLabel("Workspace name").fill("Acme Labs");
        if (
            (await frame.getByLabel("Workspace URL").inputValue()) !==
            "acme-labs"
        )
            found.push("the name does not suggest the URL");
        await frame.getByRole("combobox", { name: "Team size" }).click();
        await frame.getByRole("option", { name: "2–10" }).click();
        await next.click();
        await page.waitForTimeout(200);
        if ((await focused()) !== "Invite your team")
            found.push("a valid step does not move on to the next");
        // Invitations: tags, and a refused address.
        const people = frame.locator('[data-slot="tags-input-input"]');
        await people.fill("ada@example.com");
        await page.keyboard.press("Enter");
        await people.fill("not-an-email");
        await page.keyboard.press("Enter");
        if ((await frame.locator('[data-slot="tags-input-tag"]').count()) !== 1)
            found.push("an address is not added as a tag");
        if (
            !(await frame
                .getByText("not-an-email is not an email address.")
                .isVisible())
        )
            found.push("a wrong address is not refused with its reason");
        // Back keeps the values.
        await frame.getByRole("button", { name: "Back" }).first().click();
        await page.waitForTimeout(200);
        if (
            (await frame.getByLabel("Workspace name").inputValue()) !==
            "Acme Labs"
        )
            found.push("Back does not keep the values");
        await next.click();
        await page.waitForTimeout(200);
        if ((await frame.locator('[data-slot="tags-input-tag"]').count()) !== 1)
            found.push("the invitations are lost going back and forth");
        await frame.getByRole("button", { name: "Continue" }).click();
        await page.waitForTimeout(200);
        const create = frame.getByRole("button", { name: "Create workspace" });
        await create.click();
        // Angular (zoneless) renders a submit's errors in a macrotask.
        await page.waitForTimeout(200);
        if (
            !(await frame.getByText("Choose a plan to start with.").isVisible())
        )
            found.push("creating with no plan is not refused");
        await frame.getByRole("radio", { name: /^Pro/ }).click();
        await create.click();
        await page.waitForTimeout(1200);
        if ((await focused()) !== "Acme Labs is ready")
            found.push("creating does not end in the done view");
        return found;
    },
    "scheduling-01": async (page, frame) => {
        const found: string[] = [];
        const focused = () =>
            frame.evaluate(() => document.activeElement?.textContent ?? "");
        const nextButton = frame.getByRole("button", {
            name: "Next",
            exact: true,
        });
        if (!(await nextButton.isDisabled()))
            found.push("Next is enabled before a slot is chosen");
        // A date: the first open one, this month or the next.
        const open = frame.locator(
            '[data-slot="calendar-item"]:not([data-disabled])',
        );
        if ((await open.count()) === 0)
            await frame.locator('[data-slot="calendar-next-button"]').click();
        await open.first().click();
        const options = frame.locator(
            '[data-slot="listbox-item"]:not([aria-disabled="true"])',
        );
        // Zoneless Angular lists the slots a frame after the click (Epic
        // #283 saw the count read too soon in CI): wait for the first one.
        await options
            .first()
            .waitFor({ timeout: 2000 })
            .catch(() => {});
        if ((await options.count()) === 0)
            found.push("picking a date lists no slot");
        const first = (await options.first().textContent()) ?? "";
        // The time zone is searched, and rewrites the times.
        const zone = frame.getByRole("combobox", { name: "Time zone" });
        await zone.fill("tok");
        await page.waitForTimeout(200);
        const cities = await frame
            .locator('[data-slot="combobox-item"]')
            .allTextContents();
        if (cities.join() !== "Tokyo")
            found.push(
                `typing in the time zone does not narrow the cities (${cities.join()})`,
            );
        await frame.getByRole("option", { name: "Tokyo" }).click();
        await page.waitForTimeout(200);
        if ((await options.first().textContent()) === first)
            found.push("another time zone does not change the times");
        await options.first().click();
        await nextButton.click();
        await page.waitForTimeout(200);
        if ((await focused()) !== "Your details")
            found.push("Next does not open the details");
        const confirm = frame.getByRole("button", { name: "Confirm booking" });
        await confirm.click();
        // Angular (zoneless) renders a submit's errors in a macrotask.
        await page.waitForTimeout(200);
        if ((await errorsShown(frame)) !== 2)
            found.push("empty details show no error under each field");
        await frame.getByLabel("Name").fill("Ada Lovelace");
        await frame.getByLabel("Email").fill("ada@example.com");
        await confirm.click();
        await page.waitForTimeout(1200);
        if (!(await focused()).startsWith("You are booked"))
            found.push("a booking does not end in its confirmation");
        if (!(await frame.getByText("(Tokyo)").isVisible()))
            found.push("the confirmation does not sum up the time zone");
        return found;
    },
    "scheduling-02": async (page, frame) => {
        const found: string[] = [];
        const root = frame.locator("[data-view]").first();
        // Each view from the switch.
        for (const [label, view] of [
            ["Month", "month"],
            ["Day", "day"],
            ["List", "list"],
            ["Week", "week"],
        ] as const) {
            await frame
                .getByRole("radiogroup", { name: "View" })
                .getByRole("radio", { name: label })
                .click();
            await page.waitForTimeout(150);
            if ((await root.getAttribute("data-view")) !== view)
                found.push(`${label} does not show the ${view} view`);
        }
        // A team calendar hides and shows its events, from the drawer the
        // side panel goes behind at this width.
        const engineering = frame.locator('[data-calendar-id="engineering"]');
        const before = await engineering.count();
        if (before === 0) found.push("the week shows no Engineering event");
        await frame.getByRole("button", { name: "Calendars" }).click();
        const drawer = frame.getByRole("dialog", { name: "Calendars" });
        await drawer.waitFor({ state: "visible", timeout: 3000 });
        const box = drawer.getByRole("checkbox", { name: "Engineering" });
        await box.click();
        await page.waitForTimeout(150);
        if ((await engineering.count()) !== 0)
            found.push("unchecking Engineering does not hide its events");
        await box.click();
        await page.waitForTimeout(150);
        if ((await engineering.count()) !== before)
            found.push("checking Engineering does not show its events again");
        await drawer.getByRole("button", { name: "Done" }).click();
        await page.waitForTimeout(500);
        // A new event through the dialog: an empty title is refused.
        await frame.getByRole("button", { name: "New event" }).click();
        const dialog = frame.getByRole("dialog", { name: "New event" });
        await dialog.waitFor({ state: "visible", timeout: 3000 });
        await dialog.getByRole("button", { name: "Create event" }).click();
        // Angular (zoneless) renders a submit's errors in a macrotask.
        await page.waitForTimeout(200);
        if ((await errorsShown(frame)) !== 1)
            found.push("an untitled event shows no error");
        await dialog.getByLabel("Title").fill("Design review");
        await dialog.getByRole("button", { name: "Create event" }).click();
        await page.waitForTimeout(600);
        if (!(await toastTitles(frame)).includes("Event created"))
            found.push("creating an event ends in no toast");
        if (
            !(await frame
                .locator("[data-event-id]", { hasText: "Design review" })
                .count())
        )
            found.push("the new event is not on the calendar");
        // Editing one: a click opens it, Save changes it.
        const event = (title: string) =>
            frame.locator("[data-event-id]", { hasText: title }).first();
        await event("Sprint planning").click();
        const edit = frame.getByRole("dialog", { name: "Edit event" });
        await edit.waitFor({ state: "visible", timeout: 3000 });
        await edit.getByLabel("Title").fill("Sprint kickoff");
        await edit.getByRole("button", { name: "Save changes" }).click();
        await page.waitForTimeout(600);
        if (!(await toastTitles(frame)).includes("Event updated"))
            found.push("saving an event ends in no toast");
        if (!(await event("Sprint kickoff").count()))
            found.push("the edited title is not on the calendar");
        // Moving and resizing from the keyboard: Space, the arrows, Enter.
        await event("Roadmap review").focus();
        await page.keyboard.press("Space");
        await page.keyboard.press("ArrowDown");
        await page.keyboard.press("Enter");
        await page.waitForTimeout(400);
        if (!(await toastTitles(frame)).includes("Event moved"))
            found.push("a keyboard move ends in no toast");
        await event("Roadmap review").focus();
        await page.keyboard.press("Space");
        await page.keyboard.press("Shift+ArrowDown");
        await page.keyboard.press("Enter");
        await page.waitForTimeout(400);
        if (!(await toastTitles(frame)).includes("Event resized"))
            found.push("a keyboard resize ends in no toast");
        // A recurring event offers to delete one occurrence or all.
        await event("Stand-up").click();
        await edit.waitFor({ state: "visible", timeout: 3000 });
        await edit.getByRole("button", { name: "Delete" }).click();
        const confirm = frame.getByRole("alertdialog");
        await confirm.waitFor({ state: "visible", timeout: 3000 });
        if (
            !(await confirm
                .getByRole("button", { name: "Delete this event" })
                .count())
        )
            found.push("a recurring event offers no single deletion");
        await confirm.getByRole("button", { name: "Cancel" }).click();
        await page.waitForTimeout(500);
        // Deleting one ends in a toast, the focus on the title.
        await event("Demo day").click();
        await edit.waitFor({ state: "visible", timeout: 3000 });
        await edit.getByRole("button", { name: "Delete" }).click();
        await confirm.waitFor({ state: "visible", timeout: 3000 });
        await confirm.getByRole("button", { name: "Delete" }).click();
        await page.waitForTimeout(800);
        if (!(await toastTitles(frame)).includes("Event deleted"))
            found.push("deleting an event ends in no toast");
        if (await event("Demo day").count())
            found.push("the deleted event is still on the calendar");
        if ((await focusedHeading(frame)) !== "Team calendar")
            found.push("after a delete the focus is not on the title");
        return found;
    },
};

// ─── Any weekday ────────────────────────────────────────────────────────────
//
// An example whose sample data is "this week" reads the clock, so what it
// shows depends on the day the check runs. Each one is opened again with the
// browser's clock on every day of one week (2026-12-06 is a Sunday) and must
// draw its timed events on all seven: a week that starts on another day than
// the one the events are anchored on is empty one day in seven.
const WEEKDAY_EXAMPLES: Record<string, number> = {
    "event-calendar": 4,
    // The team calendar's day at this width (an on-call handoff every day).
    "scheduling-02": 1,
};
const WEEK_OF_DAYS = [
    "2026-12-06",
    "2026-12-07",
    "2026-12-08",
    "2026-12-09",
    "2026-12-10",
    "2026-12-11",
    "2026-12-12",
];

for (const example of selected.filter((e) => e.id in WEEKDAY_EXAMPLES)) {
    const say = (problem: string) =>
        problems.push(`${example.id} (weekdays): ${problem}`);
    const least = WEEKDAY_EXAMPLES[example.id] ?? 1;
    for (const day of WEEK_OF_DAYS) {
        const page = await browser.newPage({
            viewport: { width: WIDTH + 80, height: ROOM + 100 },
        });
        try {
            const now = new Date(`${day}T10:00:00`);
            await page.clock.setFixedTime(now);
            const frame = await open(page, example.id, example.height, {
                theme: "light",
            });
            const drawn = await frame
                .locator("[data-slot=event-calendar-time-event]")
                .count();
            if (drawn < least) {
                const weekday = now.toLocaleDateString("en-US", {
                    weekday: "long",
                });
                say(
                    `on a ${weekday} (${day}) the week draws ${drawn} timed events, fewer than ${least}`,
                );
            }
        } catch (error) {
            say(error instanceof Error ? error.message : String(error));
        }
        await page.close();
    }
    console.log(
        `${problems.some((p) => p.startsWith(`${example.id} (weekdays):`)) ? "✗" : "✓"} ${example.id} (weekdays)`,
    );
}

for (const example of selected.filter((e) => e.level === "blocks")) {
    const say = (problem: string) =>
        problems.push(`${example.id} (widths): ${problem}`);
    const widest = Math.max(...BLOCK_WIDTHS);
    const page = await browser.newPage({
        viewport: { width: widest + 80, height: example.height + 100 },
    });
    page.on("pageerror", (error) => say(`page error: ${error.message}`));
    try {
        for (const width of BLOCK_WIDTHS) {
            for (const name of THEMES.map((t) => t.name)) {
                const frame = await open(page, example.id, example.height, {
                    theme: name,
                    width,
                });
                for (const p of await fitProblems(frame))
                    say(`at ${width}px (${name}): ${p}`);
                if (values.screenshots) {
                    await page.locator("iframe").screenshot({
                        path: path.join(
                            values.screenshots,
                            `${example.id}-${width}-${name}.png`,
                        ),
                    });
                }
            }
        }
        const use = BLOCK_USES[example.id];
        if (!use) say("no driver in BLOCK_USES uses its controls (B2)");
        else {
            const frame = await open(page, example.id, example.height, {
                theme: "light",
            });
            for (const p of await use(page, frame)) say(`using it: ${p}`);
        }
    } catch (error) {
        say(error instanceof Error ? error.message : String(error));
    }
    await page.close();
    console.log(
        `${problems.some((p) => p.startsWith(`${example.id} (widths):`)) ? "✗" : "✓"} ${example.id} (widths)`,
    );
}

// ─── Overlay promotion (v1.3 §5.4) ──────────────────────────────────────────
//
// Each modal trigger, opened and closed in the v1.3 host (HOST_V13), every
// animation frame sampled:
//
//   - while a modal popup exists, the frame is promoted and covers the page's
//     viewport — so no frame of the opening or the exit animation plays in
//     the inline frame (nothing cut, nothing moved mid-animation)
//   - the stage content never moves on the page (±1px), before, during and
//     after
//   - the messages: `overlay` open, `armed`, then `overlay` closed only
//     once the popup is gone; the frame back in place after it
//   - the popup is placed in the page's viewport: a dialog centred, a drawer
//     against an edge
//
// The sidebar is checked narrow (its drawer) and wide, where its trigger
// collapses the column and must promote nothing.
type Box = { x: number; y: number; width: number; height: number };
type Sample = {
    promoted: boolean;
    frame: Box;
    content?: Box;
    popups: Box[];
};
// `narrow` checks the example again at a phone's width: a responsive example
// far taller there, whose trigger is below the fold, is where a height
// reported while the frame is still promoted shows (#249).
const MODALS: Record<
    string,
    { width?: number; narrow?: number; slot: string }
> = {
    dialog: { slot: "dialog-trigger" },
    "alert-dialog": { slot: "alert-dialog-trigger" },
    drawer: { slot: "drawer-trigger" },
    "component-showcase": { slot: "dialog-trigger", narrow: 375 },
    // The command palette in a dialog (Epic #166).
    command: { slot: "dialog-trigger" },
    sidebar: { width: 400, slot: "sidebar-trigger" },
    // A block's dialog: the change-email dialog of the verify block.
    "authentication-04": { slot: "dialog-trigger" },
    // The shells' drawers on a phone, and the command search.
    "application-shell-01": { width: 400, slot: "sidebar-trigger" },
    "application-shell-02": { slot: "dialog-trigger" },
    "application-shell-03": { width: 400, slot: "drawer-trigger" },
    "dashboard-01": { width: 400, slot: "sidebar-trigger" },
    // The form builder's JSON dialog.
    "builder-02": { slot: "dialog-trigger" },
    // The workflow editor's JSON export, from its toolbar.
    "builder-04": { slot: "dialog-trigger" },
    // The users block's drawer, from "Add user" (a row's Edit and the delete
    // confirmations open from code, from a menu or the bulk bar).
    "data-01": { slot: "drawer-trigger" },
    // The account's deletion confirmation, and the billing's card dialog.
    "settings-01": { slot: "alert-dialog-trigger" },
    "settings-02": { slot: "dialog-trigger" },
};
const PAGE = { width: 1200, height: 900 };
const near = (a: number, b: number, by = 1) => Math.abs(a - b) <= by;

async function openV13(page: Page, id: string, floor: number, width: number) {
    const query = new URLSearchParams({
        id,
        floor: String(floor),
        width: String(width),
        theme: "light",
    });
    await page.goto(`${origin}/host-v13.html?${query}`);
    await page.waitForFunction(
        () =>
            (window as unknown as { messages: Message[] }).messages.some(
                (m) => m.type === "fragiola:example:ready",
            ),
        undefined,
        { timeout: 15000 },
    );
    const frame = page.frames().find((f) => f !== page.mainFrame());
    if (!frame) throw new Error(`${id}: no frame`);
    await page.waitForTimeout(400);
    return frame;
}

const samplesOf = (page: Page): Promise<Sample[]> =>
    page.evaluate(() => (window as unknown as { samples: Sample[] }).samples);
const resetSamples = (page: Page) =>
    page.evaluate(() => {
        (window as unknown as { samples: Sample[] }).samples = [];
        (window as unknown as { messages: Message[] }).messages = [];
    });

const promotionChecked = selected.flatMap((example) => {
    const modal = MODALS[example.id];
    if (!modal) return [];
    const wide = { example, modal, width: modal.width ?? WIDTH, name: "" };
    return modal.narrow && modal.narrow !== wide.width
        ? [wide, { ...wide, width: modal.narrow, name: ` ${modal.narrow}px` }]
        : [wide];
});
for (const { example, modal, width, name } of promotionChecked) {
    const say = (problem: string) =>
        problems.push(`${example.id} (promotion${name}): ${problem}`);
    const page = await browser.newPage({ viewport: PAGE });
    page.on("pageerror", (error) => say(`page error: ${error.message}`));
    try {
        const frame = await openV13(page, example.id, example.height, width);
        const triggers = frame.locator(`main [data-slot="${modal.slot}"]`);
        const count = await triggers.count();
        if (count === 0) say("no modal trigger");
        for (let i = 0; i < count; i++) {
            const label = `trigger ${i + 1}`;
            // A trigger below the page's fold (the showcase's last card):
            // scrolled to first, so the click does not move the page.
            await triggers.nth(i).scrollIntoViewIfNeeded();
            await resetSamples(page);
            await page.waitForTimeout(100);
            const start = (await samplesOf(page)).at(-1);
            const before = start?.content;
            // where the inline frame is in the viewport (40, 120 unscrolled)
            const home = start?.frame ?? { x: 40, y: 120 };
            await triggers.nth(i).click();
            await frame
                .locator('[role="dialog"], [role="alertdialog"]')
                .first()
                .waitFor({ state: "visible", timeout: 3000 });
            await page.waitForTimeout(700);
            const opened = await samplesOf(page);
            const last = opened.at(-1);
            const popup = last?.popups[0];
            if (!popup) {
                say(`${label}: no popup measured`);
                continue;
            }
            const centred =
                near(popup.x + popup.width / 2, PAGE.width / 2, 2) &&
                near(popup.y + popup.height / 2, PAGE.height / 2, 2);
            const atEdge =
                near(popup.x, 0) ||
                near(popup.y, 0) ||
                near(popup.x + popup.width, PAGE.width) ||
                near(popup.y + popup.height, PAGE.height);
            if (/^(alert-)?dialog-/.test(modal.slot)) {
                if (!centred) say(`${label}: popup not centred in the page`);
            } else if (!atEdge) {
                say(`${label}: drawer not against an edge of the page`);
            }
            await page.keyboard.press("Escape");
            await page
                .waitForFunction(
                    () =>
                        (
                            window as unknown as { messages: Message[] }
                        ).messages.some(
                            (m) =>
                                m.type === "fragiola:example:overlay" &&
                                (m as { open?: boolean }).open === false,
                        ),
                    undefined,
                    { timeout: 3000 },
                )
                .catch(() => say(`${label}: no overlay closed message`));
            await page.waitForTimeout(200);
            const samples = await samplesOf(page);
            const types = (await messagesOf(page)).map((m) =>
                m.type === "fragiola:example:overlay"
                    ? `overlay:${(m as { open?: boolean }).open}`
                    : m.type.replace("fragiola:example:", ""),
            );
            const order = types.filter((t) => t !== "resize").join(" → ");
            if (order !== "overlay:true → armed → overlay:false") {
                say(`${label}: messages ${order}`);
            }
            const covering = (b: Box) =>
                near(b.x, 0) &&
                near(b.y, 0) &&
                near(b.width, PAGE.width) &&
                near(b.height, PAGE.height);
            const unpromoted = samples.filter(
                (x) =>
                    x.popups.length > 0 && !(x.promoted && covering(x.frame)),
            ).length;
            if (unpromoted) {
                say(
                    `${label}: ${unpromoted} frame(s) painted a popup outside a promoted frame`,
                );
            }
            if (before) {
                const moved = samples.filter(
                    (x) =>
                        x.content &&
                        !(
                            near(x.content.x, before.x) &&
                            near(x.content.y, before.y) &&
                            near(x.content.width, before.width)
                        ),
                ).length;
                if (moved) {
                    const first = samples.find(
                        (x) =>
                            x.content &&
                            !(
                                near(x.content.x, before.x) &&
                                near(x.content.y, before.y) &&
                                near(x.content.width, before.width)
                            ),
                    );
                    say(
                        `${label}: the example moved in ${moved} frame(s): ${JSON.stringify(before)} → ${JSON.stringify(first?.content)}${first?.promoted ? " (promoted)" : ""}`,
                    );
                }
            }
            const focused = await triggers
                .nth(i)
                .evaluate((trigger) => trigger === document.activeElement);
            if (!focused) say(`${label}: focus did not return to the trigger`);
            const stale = await frame.evaluate(
                () =>
                    document.querySelector("style[data-armed]")?.textContent ??
                    "",
            );
            if (stale) say(`${label}: the armed rule outlived the promotion`);
            const end = samples.at(-1);
            if (!end || end.promoted)
                say(`${label}: still promoted after closing`);
            else if (!near(end.frame.x, home.x) || !near(end.frame.y, home.y)) {
                say(`${label}: the frame did not go back in place`);
            }
        }
        if (example.id === "sidebar") {
            // Wide, the trigger collapses the column: nothing to promote.
            const wide = await openV13(page, example.id, example.height, WIDTH);
            await resetSamples(page);
            await wide
                .locator(`main [data-slot="${modal.slot}"]`)
                .first()
                .click();
            await page.waitForTimeout(500);
            const messages = (await messagesOf(page)).filter(
                (m) => m.type !== "fragiola:example:resize",
            );
            if (messages.length) {
                say(
                    `wide: the trigger sent ${messages.map((m) => m.type).join(", ")}`,
                );
            }
            if ((await samplesOf(page)).some((x) => x.promoted)) {
                say("wide: the frame was promoted");
            }
        }
    } catch (error) {
        say(error instanceof Error ? error.message : String(error));
    }
    await page.close();
    console.log(
        `${problems.some((p) => p.startsWith(`${example.id} (promotion${name}):`)) ? "✗" : "✓"} ${example.id} (promotion${name})`,
    );
}

await browser.close();
server.close();
await rm(out, { recursive: true, force: true });

if (floors.length) console.log(`\n${floors.join("\n")}`);
for (const path of new Set(outside))
    problems.push(`request outside the base: ${path}`);
if (problems.length) {
    console.error(`\n${problems.length} problem(s):`);
    for (const problem of problems) console.error(`  ✗ ${problem}`);
    process.exit(1);
}
console.log(
    `\n${selected.length} ${FRAMEWORK.title} examples pass in the frame${SHARD ? ` (shard ${SHARD.index}/${SHARD.total})` : ""}.`,
);
