import { Component, computed, Directive, inject, input } from "@angular/core";
import {
    CarouselAutoplayTrigger as CarouselAutoplayTriggerPrimitive,
    CarouselIndicatorGroup as CarouselIndicatorGroupPrimitive,
    CarouselIndicator as CarouselIndicatorPrimitive,
    CarouselItemGroup as CarouselItemGroupPrimitive,
    CarouselItem as CarouselItemPrimitive,
    CarouselNextTrigger as CarouselNextTriggerPrimitive,
    CarouselPrevTrigger as CarouselPrevTriggerPrimitive,
    CarouselRoot as CarouselRootPrimitive,
} from "@fragiola/primitives-angular/carousel";
import {
    LucideChevronLeft,
    LucideChevronRight,
    LucidePause,
    LucidePlay,
} from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Carousel — slides shown a page at a time, with Previous and Next, the
// slide picker's dots and an optional rotation the user can stop (the APG
// carousel), in Angular (React's: ui/carousel.tsx, which says why the look
// composes what exists). Fragiola Primitives' Carousel scrolls the slides
// natively with CSS snapping; in RTL the first slide is on the right and
// Next goes left. Each part is a directive on the consumer's own element;
// the triggers and the Indicator, which render markup of their own (a
// chevron, Pause or Play, the dot), are components on the consumer's button:
//
//   <div fuiCarouselRoot [slideCount]="4" aria-label="Featured">   `[(page)]`, `[(playing)]`, …
//     <div fuiCarouselViewport>                    the frame the arrows sit on
//       <div fuiCarouselItemGroup>                 the scroller
//         <div fuiCarouselItem [index]="0" aria-label="1 of 4">…</div>
//       </div>
//       <button fuiCarouselPrevTrigger></button>   a chevron unless it has content of its own
//       <button fuiCarouselNextTrigger></button>
//     </div>
//     <button fuiCarouselAutoplayTrigger></button> Pause or Play, with its sr-only name
//     <div fuiCarouselIndicatorGroup aria-label="Choose slide to display">
//       <button fuiCarouselIndicator [index]="0" aria-label="Slide 1"></button>
//     </div>
//   </div>
//
// The triggers are Clickable.Button's surface, computed here with React's
// look (`variant`, `size` and `shape` inputs override it).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

type Variant = "solid" | "ghost" | "outline" | "icon";
type Size = "xs" | "sm" | "md";
type Shape = "auto" | "square";

/** A part's own classes, merged with the consumer's `class`. */
@Directive()
abstract class CarouselPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

@Directive({
    selector: "[fuiCarouselRoot]",
    hostDirectives: [
        {
            directive: CarouselRootPrimitive,
            inputs: [
                "slideCount",
                "page",
                "defaultPage",
                "slidesPerPage",
                "slidesPerMove",
                "loop",
                "orientation",
                "spacing",
                "variant",
                "playing",
                "defaultPlaying",
                "delay",
                "allowMouseDrag",
            ],
            outputs: [
                "pageChange",
                "pageChangeDetails",
                "playingChange",
                "playingChangeDetails",
            ],
        },
    ],
    host: { "data-slot": "carousel", "[class]": "classes()" },
})
export class CarouselRoot extends CarouselPart {
    protected readonly own = "flex flex-col gap-3";
}

/** The frame the slides scroll in and the arrows sit on: no primitive. */
@Directive({
    selector: "[fuiCarouselViewport]",
    host: { "data-slot": "carousel-viewport", "[class]": "classes()" },
})
export class CarouselViewport extends CarouselPart {
    protected readonly own = "relative";
}

@Directive({
    selector: "[fuiCarouselItemGroup]",
    hostDirectives: [CarouselItemGroupPrimitive],
    host: { "data-slot": "carousel-item-group", "[class]": "classes()" },
})
export class CarouselItemGroup extends CarouselPart {
    protected readonly own = cn(
        foundation.focusInset(),
        "rounded-lg data-dragging:cursor-grabbing",
    );
}

@Directive({
    selector: "[fuiCarouselItem]",
    hostDirectives: [{ directive: CarouselItemPrimitive, inputs: ["index"] }],
    host: { "data-slot": "carousel-item", "[class]": "classes()" },
})
export class CarouselItem extends CarouselPart {
    protected readonly own = "min-w-0";
}

const ARROW =
    "absolute top-1/2 z-10 -translate-y-1/2 palette-raised bg-palette-base shadow-sm";

/** A trigger on Clickable.Button's surface, with React's look as its defaults. */
@Directive()
abstract class CarouselButtonPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    abstract readonly variant: () => Variant;
    readonly size = input<Size>("sm");
    readonly shape = input<Shape>("square");
    /** Classes the part adds to the surface, under the consumer's. */
    protected readonly extra: ClassValue = "";
    protected abstract isDisabled(): boolean;
    protected readonly classes = computed(() =>
        cn(
            clickable({
                variant: this.variant(),
                size: this.size(),
                shape: this.shape(),
                disabled: this.isDisabled() || undefined,
            }),
            this.extra,
            this.userClass(),
        ),
    );
}

/** The page before: a small outline icon button over the slides' inline start, dimmed at an end. */
@Component({
    selector: "[fuiCarouselPrevTrigger]",
    imports: [LucideChevronLeft],
    hostDirectives: [CarouselPrevTriggerPrimitive],
    host: {
        "data-slot": "carousel-prev-trigger",
        "aria-label": "Previous slide",
        "[class]": "classes()",
    },
    template: `<ng-content><svg lucideChevronLeft class="rtl:rotate-180"></svg></ng-content>`,
})
export class CarouselPrevTrigger extends CarouselButtonPart {
    readonly variant = input<Variant>("outline");
    protected override readonly extra = cn(ARROW, "start-3");
    readonly #primitive = inject(CarouselPrevTriggerPrimitive);
    protected isDisabled(): boolean {
        return this.#primitive.state().disabled;
    }
}

/** The page after: a small outline icon button over the slides' inline end, dimmed at an end. */
@Component({
    selector: "[fuiCarouselNextTrigger]",
    imports: [LucideChevronRight],
    hostDirectives: [CarouselNextTriggerPrimitive],
    host: {
        "data-slot": "carousel-next-trigger",
        "aria-label": "Next slide",
        "[class]": "classes()",
    },
    template: `<ng-content><svg lucideChevronRight class="rtl:rotate-180"></svg></ng-content>`,
})
export class CarouselNextTrigger extends CarouselButtonPart {
    readonly variant = input<Variant>("outline");
    protected override readonly extra = cn(ARROW, "end-3");
    readonly #primitive = inject(CarouselNextTriggerPrimitive);
    protected isDisabled(): boolean {
        return this.#primitive.state().disabled;
    }
}

@Directive({
    selector: "[fuiCarouselIndicatorGroup]",
    hostDirectives: [CarouselIndicatorGroupPrimitive],
    host: { "data-slot": "carousel-indicator-group", "[class]": "classes()" },
})
export class CarouselIndicatorGroup extends CarouselPart {
    protected readonly own =
        "flex items-center justify-center gap-1 data-[orientation=vertical]:flex-col";
}

/**
 * A dot in a 24px target: the button carries the focus ring, the dot inside
 * it the `rail` or, on the current page, `checked` (the `ring`). The
 * consumer's content (an sr-only name) stays beside the dot.
 */
@Component({
    selector: "[fuiCarouselIndicator]",
    hostDirectives: [
        { directive: CarouselIndicatorPrimitive, inputs: ["index"] },
    ],
    host: { "data-slot": "carousel-indicator", "[class]": "classes()" },
    template: `<span aria-hidden="true" [attr.data-checked]="current() ? '' : null" [class]="dot"></span><ng-content />`,
})
export class CarouselIndicator extends CarouselPart {
    protected readonly own = cn(
        foundation.focus(),
        "flex size-6 cursor-pointer items-center justify-center rounded-full",
    );
    protected readonly dot = cn(
        foundation.rail(),
        foundation.checked(),
        "size-2 rounded-full transition-colors duration-150",
    );
    readonly #primitive = inject(CarouselIndicatorPrimitive);
    protected readonly current = computed(
        () => this.#primitive.state().current,
    );
}

/** Stops and starts the rotation: a ghost icon button, Pause or Play with its sr-only name, unless it has content of its own. */
@Component({
    selector: "[fuiCarouselAutoplayTrigger]",
    imports: [LucidePause, LucidePlay],
    hostDirectives: [CarouselAutoplayTriggerPrimitive],
    host: { "data-slot": "carousel-autoplay-trigger", "[class]": "classes()" },
    template: `<ng-content>
        @if (playing()) {
            <svg lucidePause></svg>
            <span class="sr-only">Stop slide rotation</span>
        } @else {
            <svg lucidePlay></svg>
            <span class="sr-only">Start slide rotation</span>
        }
    </ng-content>`,
})
export class CarouselAutoplayTrigger extends CarouselButtonPart {
    readonly variant = input<Variant>("ghost");
    readonly #primitive = inject(CarouselAutoplayTriggerPrimitive);
    protected readonly playing = computed(
        () => this.#primitive.state().playing,
    );
    protected isDisabled(): boolean {
        return false;
    }
}

/** Carousel's directives and components, for a component's `imports`. */
export const CAROUSEL = [
    CarouselRoot,
    CarouselViewport,
    CarouselItemGroup,
    CarouselItem,
    CarouselPrevTrigger,
    CarouselNextTrigger,
    CarouselIndicatorGroup,
    CarouselIndicator,
    CarouselAutoplayTrigger,
] as const;
