import { Component } from "@angular/core";
import { Link } from "#/components/ui/link";

// A docs page's navigation: the page you are on is the current link, a
// section not published yet is a disabled link (still reachable with Tab
// and announced as unavailable; its press goes nowhere), and the rest are
// plain links, all with Text.Link's look. A router's link is the same
// directive on the router's anchor: <a fuiLink routerLink="/docs">.
const PAGES = [
    { href: "#introduction", label: "Introduction" },
    { href: "#installation", label: "Installation", current: true },
    { href: "#theming", label: "Theming" },
    { href: "#migration", label: "Migration guide", disabled: true },
];

@Component({
    selector: "example-link",
    imports: [Link],
    template: `
        <div class="palette-surface flex w-full flex-col gap-4 bg-palette-base text-palette-contrast">
            <nav aria-label="Documentation">
                <ul class="flex flex-wrap gap-x-6 gap-y-2">
                    @for (page of pages; track page.href) {
                        <li>
                            <a
                                fuiLink
                                [href]="page.href"
                                [current]="page.current ?? false"
                                [disabled]="page.disabled ?? false"
                                >{{ page.label }}</a
                            >
                        </li>
                    }
                </ul>
            </nav>
        </div>
    `,
})
export default class LinkExample {
    protected readonly pages = PAGES;
}
