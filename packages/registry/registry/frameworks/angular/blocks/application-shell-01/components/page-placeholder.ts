import { Component, input } from "@angular/core";
import { TEXT } from "#/atoms/text";
import type { Page } from "#/blocks/application-shell-01/data";
import { foundation } from "#/families/foundation";

// A page's title and description. The title is the page's `h1`, focusable
// from script (`tabindex="-1"`): the shell moves the focus to it when
// another page is chosen, so the keyboard lands on the news.
@Component({
    selector: "[fuiPageHeading]",
    imports: [TEXT],
    host: { class: "flex flex-col gap-1" },
    template: `
        <h1 fuiTextHeading tabindex="-1" [class]="title">{{ page().title }}</h1>
        <p [class]="lead">{{ page().description }}</p>
    `,
})
export class PageHeading {
    readonly page = input.required<Page>();
    protected readonly title = "outline-none";
    protected readonly lead = "text-sm text-palette-accent/85";
}

// Where a page's content goes: its heading and empty panels in the shape of
// a page. Replace it with the app's route. A component that renders its
// pieces in the consumer's column (`contents`).
@Component({
    selector: "[fuiPagePlaceholder]",
    imports: [PageHeading],
    host: { class: "contents" },
    template: `
        <div fuiPageHeading [page]="page()"></div>
        <div [class]="grid">
            <div [class]="tile"></div>
            <div [class]="tile"></div>
            <div [class]="tile"></div>
        </div>
        <div [class]="body"></div>
    `,
})
export class PagePlaceholder {
    readonly page = input.required<Page>();
    protected readonly grid = "grid gap-4 @xl:grid-cols-3";
    protected readonly tile = foundation.panel({ class: "aspect-video" });
    protected readonly body = foundation.panel({ class: "min-h-64 flex-1" });
}
