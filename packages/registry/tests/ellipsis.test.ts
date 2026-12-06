import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Breadcrumb } from "../registry/ui/breadcrumb";
import { Pagination } from "../registry/ui/pagination";

// ─── The ellipsis is announced ──────────────────────────────────────────────
// Pagination's and Breadcrumb's ellipsis stand for pages or items that are
// not shown. The icon says nothing to a screen reader, so the part carries an
// sr-only label, and that label has to be in the accessibility tree: it used
// to sit inside `aria-hidden="true"`, where nothing reads it. Only the icon
// is hidden. (The data grid's pager draws Pagination's ellipsis.)

// The markup of every element that is hidden from the accessibility tree,
// with what it contains: `renderToStaticMarkup` closes every element, so an
// element's end is the matching close of its tag.
function hidden(markup: string): string[] {
    const found: string[] = [];
    const open = /<([a-z]+)\b[^>]*\baria-hidden="true"[^>]*>/g;
    for (const match of markup.matchAll(open)) {
        const tag = match[1];
        let depth = 1;
        let at = match.index + match[0].length;
        const next = new RegExp(`<${tag}\\b[^>]*>|</${tag}>`, "g");
        next.lastIndex = at;
        for (let step = next.exec(markup); step; step = next.exec(markup)) {
            depth += step[0].startsWith("</") ? -1 : 1;
            at = step.index + step[0].length;
            if (depth === 0) break;
        }
        found.push(markup.slice(match.index, at));
    }
    return found;
}

const cases = [
    {
        name: "Pagination.Ellipsis",
        slot: "pagination-ellipsis",
        label: "More pages",
        markup: () => renderToStaticMarkup(createElement(Pagination.Ellipsis)),
    },
    {
        name: "Breadcrumb.Ellipsis",
        slot: "breadcrumb-ellipsis",
        label: "More",
        markup: () => renderToStaticMarkup(createElement(Breadcrumb.Ellipsis)),
    },
];

describe("the ellipsis' label", () => {
    for (const { name, slot, label, markup } of cases) {
        it(`${name} announces "${label}"`, () => {
            const html = markup();
            expect(html).toContain(`data-slot="${slot}"`);
            expect(html).toContain(`<span class="sr-only">${label}</span>`);
            for (const subtree of hidden(html)) {
                expect(subtree, "the label is hidden").not.toContain(label);
            }
        });

        it(`${name} hides its icon, and only it`, () => {
            const subtrees = hidden(markup());
            expect(subtrees).toHaveLength(1);
            expect(subtrees[0]).toMatch(/^<svg\b/);
        });
    }
});
