import { Component } from "@angular/core";
import { LucideCheck } from "@lucide/angular";
import { HIGHLIGHTS, TESTIMONIAL } from "#/blocks/authentication-02/data";

// The cover beside the form: a panel in palette-blue, its text in the
// palette's `contrast` (the content on a ground you painted). It is
// complementary, so it is an `aside` (`<aside fuiCoverPanel>`), and it is
// hidden on a phone, where the form takes the whole column.
@Component({
    selector: "[fuiCoverPanel]",
    imports: [LucideCheck],
    host: {
        "aria-label": "Why teams use Acme",
        class: "palette-blue hidden flex-col justify-between gap-10 bg-palette-base p-10 text-palette-contrast md:flex",
    },
    template: `
        <ul [class]="list">
            @for (highlight of highlights; track highlight) {
                <li [class]="item"><svg lucideCheck aria-hidden="true" [class]="icon"></svg>{{ highlight }}</li>
            }
        </ul>
        <figure [class]="figure">
            <blockquote [class]="quote">
                <p>“{{ testimonial.quote }}”</p>
            </blockquote>
            <figcaption [class]="caption">
                <span [class]="name">{{ testimonial.name }}</span>
                <span aria-hidden="true"> · </span>
                <span>{{ testimonial.role }}</span>
            </figcaption>
        </figure>
    `,
})
export class CoverPanel {
    protected readonly highlights = HIGHLIGHTS;
    protected readonly testimonial = TESTIMONIAL;
    protected readonly list = "flex flex-col gap-3 text-sm font-medium";
    protected readonly item = "flex items-center gap-2";
    protected readonly icon = "size-icon";
    protected readonly figure = "flex flex-col gap-4";
    protected readonly quote = "text-lg font-medium leading-relaxed";
    protected readonly caption = "text-sm";
    protected readonly name = "font-semibold";
}
