import { Component, computed, Directive, inject, input } from "@angular/core";
import {
    RatingHiddenInput as RatingHiddenInputPrimitive,
    RatingItem as RatingItemPrimitive,
    RatingRoot as RatingRootPrimitive,
} from "@fragiola/primitives-angular/rating";
import { LucideStar } from "@lucide/angular";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Rating — a score chosen among stars, in Angular (React's: ui/rating.tsx,
// spec/rating.md, the APG's rating radio group): one tab stop on the
// checked star, the arrows (swapped in RTL), Home and End move the value and
// the focus together; a mouse over the stars previews the value under it; a
// press chooses it. `allowHalf` steps by halves, `allowClear` lets a second
// press clear it, `readOnly` shows a score that stays focusable. A filled
// star is "on", so it is `ring`; an empty one the `line` ground, as a rail.
// No family of its own. Primitives-backed in React (Base UI has none).
//
//   <div fuiRatingTemplateSimple aria-label="Your rating" [(value)]="score"></div>
//
// or the parts, one Item per entry of the Root's `items()`:
//
//   <div fuiRatingRoot #rating="fuiRatingRoot" aria-label="Your rating" [(value)]="score">
//     @for (index of rating.items(); track index) {
//       <button fuiRatingItem [index]="index" [attr.aria-label]="index + ' stars'"></button>
//     }
//     <input fuiRatingHiddenInput />
//   </div>
//
// React's Rating holds a nested namespace (`Rating.Template.Simple`): here
// the parts and the template are the RATING array (frameworks.ts, IDIOMS).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

const ROOT_INPUTS = [
    "value",
    "defaultValue",
    "count",
    "allowHalf",
    "allowClear",
    "readOnly",
    "disabled",
    "required",
    "name",
    "loopFocus",
];
const ROOT_OUTPUTS = ["valueChange", "valueChangeDetails"];

/** The row of stars, dimmed when disabled; the Root's and Template.Simple's. */
@Directive()
abstract class RatingRow {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly rating = inject(RatingRootPrimitive);
    /** The stars' indexes, `1` to `count`: one Item per entry. */
    readonly items = computed(() => this.rating.items());
    /** The score, `0` for none. */
    readonly score = computed(() => this.rating.value());
    protected readonly classes = computed(() =>
        cn(
            foundation.disabled(),
            "inline-flex items-center gap-0.5",
            this.userClass(),
        ),
    );
}

/** Root — a row of stars: `[(value)]`, `count`, `allowHalf`, `allowClear`, `readOnly`, `disabled`, `name`. Name it. */
@Directive({
    selector: "[fuiRatingRoot]",
    exportAs: "fuiRatingRoot",
    hostDirectives: [
        {
            directive: RatingRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: { "data-slot": "rating", "[class]": "classes()" },
})
export class RatingRoot extends RatingRow {}

/**
 * Item — one star (a `radio`), with the standalone focus ring. Its default
 * mark (the consumer's content replaces it) is a star drawn empty (`line`),
 * half or whole (`ring`) from the star's state, the preview included. Name
 * it (`aria-label="3 stars"`).
 */
@Component({
    selector: "[fuiRatingItem]",
    imports: [LucideStar],
    hostDirectives: [{ directive: RatingItemPrimitive, inputs: ["index"] }],
    host: { "data-slot": "rating-item", "[class]": "classes()" },
    template: `<ng-content><svg lucideStar aria-hidden="true" [class]="star"></svg><span aria-hidden="true" [class]="fill()"><svg lucideStar [class]="filled"></svg></span></ng-content>`,
})
export class RatingItem {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    private readonly item = inject(RatingItemPrimitive);
    protected readonly star = "fill-current";
    protected readonly filled = "shrink-0 fill-current";
    protected readonly fill = computed(() => {
        const { half, highlighted } = this.item.state();
        return cn(
            "absolute inset-y-0 start-0 flex overflow-hidden text-palette-ring",
            half ? "w-1/2" : highlighted ? "w-full" : "w-0",
        );
    });
    protected readonly classes = computed(() =>
        cn(
            foundation.focus(),
            `
            relative inline-flex shrink-0 cursor-pointer rounded-sm
            text-palette-line transition-colors duration-150
            data-readonly:cursor-default disabled:cursor-not-allowed
            [&_svg:not([class*='size-'])]:size-icon-lg
            `,
            this.userClass(),
        ),
    );
}

/** HiddenInput — what the form submits: `<input fuiRatingHiddenInput />`. */
@Directive({
    selector: "[fuiRatingHiddenInput]",
    hostDirectives: [RatingHiddenInputPrimitive],
    host: { "data-slot": "rating-hidden-input" },
})
export class RatingHiddenInput {}

/** A star named by its score: 3 stars, or 2.5 stars on the star that holds a half value. */
function starName(index: number, value: number): string {
    const score = value === index - 0.5 ? value : index;
    const unit = score === 1 ? "star" : "stars";
    return `${score} ${unit}`;
}

/**
 * Template.Simple — the common rating: a star per step of `count` (5), each
 * named by its score in English (1 star, 2 stars, and 2.5 stars on the star
 * that holds a half value), and the HiddenInput. Every Root input and
 * `[(value)]` is its own; `class` goes to the row. Name it (`aria-label`).
 */
@Component({
    selector: "[fuiRatingTemplateSimple]",
    imports: [RatingItem, RatingHiddenInput],
    hostDirectives: [
        {
            directive: RatingRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: { "data-slot": "rating", "[class]": "classes()" },
    template: `@for (index of items(); track index) {<button fuiRatingItem [index]="index" [attr.aria-label]="name(index)"></button>}<input fuiRatingHiddenInput />`,
})
export class RatingTemplateSimple extends RatingRow {
    protected name(index: number): string {
        return starName(index, this.score());
    }
}

/** Rating's directives and components, React's Template.Simple included, for a component's `imports`. */
export const RATING = [
    RatingRoot,
    RatingItem,
    RatingHiddenInput,
    RatingTemplateSimple,
] as const;
