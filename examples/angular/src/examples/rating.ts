import { Component, signal } from "@angular/core";
import { TextLabel } from "#/components/atoms/text";
import { RATING } from "#/components/ui/rating";

// The chromatic palettes. A filled star is "on", so it is the palette's
// `ring`: swapping the class recolours the stars. Literal here because
// examples are published source (the code panel shows this file verbatim,
// with a copy button).
const CHROMATIC = ["blue", "purple", "green", "orange", "rose"] as const;

const LABELS = ["", "Poor", "Fair", "Good", "Very good", "Excellent"];

// A product review in the default look: the simple template
// (`fuiRatingTemplateSimple`), named by its label through
// `aria-labelledby`. The arrows, Home and End move the score, a mouse
// previews the value under it and a press chooses it; each star is named by
// its score. Then the average shown read-only in half steps (still
// focusable, nothing changes it), a half-step picker with a second press
// clearing it, a disabled one, and last the same rating in each chromatic
// palette.
@Component({
    selector: "example-rating",
    imports: [RATING, TextLabel],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-md flex-col gap-4">
                <div class="flex flex-col gap-2">
                    <label fuiTextLabel id="review-label">Your rating</label>
                    <div class="flex items-center gap-3">
                        <div fuiRatingTemplateSimple aria-labelledby="review-label" name="rating" [(value)]="score"></div>
                        <span class="text-sm text-palette-accent/85">{{ labels[score()] || "Not rated" }}</span>
                    </div>
                </div>

                <div class="flex items-center gap-3">
                    <div fuiRatingTemplateSimple aria-label="Average rating" [value]="4.5" allowHalf readOnly></div>
                    <span class="text-sm text-palette-accent/85">4.5 out of 5, from 128 reviews</span>
                </div>
            </div>

            <!-- Row — a captioned row. The caption is a <span>, not a heading. -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">states</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <div fuiRatingTemplateSimple aria-label="Half steps" [defaultValue]="2.5" allowHalf allowClear></div>
                    <div fuiRatingTemplateSimple aria-label="Rating, disabled" [defaultValue]="3" disabled></div>
                </div>
            </div>

            <!-- the same rating, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-center gap-x-6 gap-y-3">
                    @for (palette of chromatic; track palette) {
                        <div fuiRatingTemplateSimple [attr.aria-label]="'Rating, ' + palette" [defaultValue]="2" [count]="3" [class]="'palette-' + palette"></div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class RatingExample {
    protected readonly chromatic = CHROMATIC;
    protected readonly labels = LABELS;
    protected readonly score = signal(4);
}
