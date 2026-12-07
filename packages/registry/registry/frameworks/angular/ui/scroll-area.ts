import {
    booleanAttribute,
    Component,
    computed,
    Directive,
    input,
} from "@angular/core";
import {
    ScrollAreaContent as ScrollAreaContentPrimitive,
    ScrollAreaCorner as ScrollAreaCornerPrimitive,
    ScrollAreaRoot as ScrollAreaRootPrimitive,
    ScrollAreaScrollbar as ScrollAreaScrollbarPrimitive,
    ScrollAreaThumb,
    ScrollAreaViewport as ScrollAreaViewportPrimitive,
} from "@fragiola/primitives-angular/scroll-area";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Scroll Area — a box that scrolls natively (keyboard, wheel, touch, find in
// page) with thin scrollbars of its own in place of the browser's, in
// Angular (React's: ui/scroll-area.tsx, which says how the look composes the
// foundation). The Scrollbar and the Corner are rendered only while their
// axis overflows (Fragiola Primitives' structural directives), so each is a
// component whose host takes no box (`contents`) and whose template holds
// the element React renders.
//
// React's `ScrollArea` object holds `Template: { Simple }`; Angular's parts
// are the SCROLL_AREA array, TemplateSimple among them, a component on the
// consumer's element, which is the Root (frameworks.ts, IDIOMS).
//
//   <div fuiScrollAreaRoot class="h-72 w-48">
//     <div fuiScrollAreaViewport>
//       <div fuiScrollAreaContent>…</div>
//     </div>
//     <div fuiScrollAreaScrollbar orientation="vertical"></div>
//     <div fuiScrollAreaScrollbar orientation="horizontal"></div>
//     <div fuiScrollAreaCorner></div>
//   </div>
//
//   <div fuiScrollAreaTemplateSimple aria-label="Releases" class="h-72 w-48">…</div>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

type Orientation = "vertical" | "horizontal";

const ROOT = "relative min-h-0 overflow-hidden";
const VIEWPORT = cn(
    foundation.focusInset(),
    "size-full max-h-[inherit] rounded-[inherit]",
);
const SCROLLBAR = `
    flex touch-none p-0.5 select-none
    opacity-0 transition-opacity duration-150
    data-hovering:opacity-100 data-scrolling:opacity-100
    motion-reduce:transition-none
    data-[orientation=vertical]:w-2.5
    data-[orientation=horizontal]:h-2.5
    data-[orientation=horizontal]:flex-col
`;
const THUMB = cn(
    foundation.rail(),
    `
    rounded-full
    data-[orientation=vertical]:w-full
    data-[orientation=horizontal]:h-full
    `,
);

/** Root — the box: it clips its viewport and holds the scrollbars. */
@Directive({
    selector: "[fuiScrollAreaRoot]",
    hostDirectives: [
        {
            directive: ScrollAreaRootPrimitive,
            inputs: ["overflowEdgeThreshold"],
        },
    ],
    host: { "data-slot": "scroll-area", "[class]": "classes()" },
})
export class ScrollAreaRoot {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() => cn(ROOT, this.userClass()));
}

/** Viewport — the element that scrolls; its ring is drawn inside (`focusInset`), as the box clips it. */
@Directive({
    selector: "[fuiScrollAreaViewport]",
    hostDirectives: [ScrollAreaViewportPrimitive],
    host: { "data-slot": "scroll-area-viewport", "[class]": "classes()" },
})
export class ScrollAreaViewport {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() => cn(VIEWPORT, this.userClass()));
}

/** Content — the scrolled content, measured when it resizes. */
@Directive({
    selector: "[fuiScrollAreaContent]",
    hostDirectives: [ScrollAreaContentPrimitive],
    host: { "data-slot": "scroll-area-content" },
})
export class ScrollAreaContent {}

/**
 * Scrollbar — a thin transparent track with a `line` pill (`rail`), shown
 * while the pointer is over the area or it scrolls; rendered while its axis
 * overflows (`keepMounted`: always).
 */
@Component({
    selector: "[fuiScrollAreaScrollbar]",
    imports: [ScrollAreaScrollbarPrimitive, ScrollAreaThumb],
    host: { class: "contents" },
    template: `<div *scrollAreaScrollbar="options()" data-slot="scroll-area-scrollbar" [class]="classes()"><div scrollAreaThumb data-slot="scroll-area-thumb" [class]="thumb"></div></div>`,
})
export class ScrollAreaScrollbar {
    readonly orientation = input<Orientation>("vertical");
    readonly keepMounted = input(false, { transform: booleanAttribute });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly options = computed(() => ({
        orientation: this.orientation(),
        keepMounted: this.keepMounted(),
    }));
    protected readonly classes = computed(() =>
        cn(SCROLLBAR, this.userClass()),
    );
    protected readonly thumb = THUMB;
}

/** Corner — the square where the two scrollbars meet, rendered while both axes overflow. */
@Component({
    selector: "[fuiScrollAreaCorner]",
    imports: [ScrollAreaCornerPrimitive],
    host: { class: "contents" },
    template: `<div *scrollAreaCorner data-slot="scroll-area-corner" [class]="userClass()"></div>`,
})
export class ScrollAreaCorner {
    readonly userClass = input<ClassValue>("", { alias: "class" });
}

/**
 * TemplateSimple — React's `ScrollArea.Template.Simple`, the common box: the
 * viewport, its content (the element's own) and both scrollbars. The
 * consumer's element is the Root; `aria-label` names the viewport as a
 * region, when the content needs a name.
 */
@Component({
    selector: "[fuiScrollAreaTemplateSimple]",
    imports: [
        ScrollAreaViewport,
        ScrollAreaContent,
        ScrollAreaScrollbar,
        ScrollAreaCorner,
    ],
    hostDirectives: [ScrollAreaRootPrimitive],
    host: {
        "data-slot": "scroll-area",
        "[class]": "classes()",
        "[attr.aria-label]": "null",
    },
    template: `<div fuiScrollAreaViewport [attr.role]="label() ? 'region' : null" [attr.aria-label]="label() || null"><div fuiScrollAreaContent><ng-content /></div></div><div fuiScrollAreaScrollbar orientation="vertical"></div><div fuiScrollAreaScrollbar orientation="horizontal"></div><div fuiScrollAreaCorner></div>`,
})
export class ScrollAreaTemplateSimple {
    readonly label = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() => cn(ROOT, this.userClass()));
}

/** Scroll Area's directives and components, for a component's `imports`. */
export const SCROLL_AREA = [
    ScrollAreaRoot,
    ScrollAreaViewport,
    ScrollAreaContent,
    ScrollAreaScrollbar,
    ScrollAreaCorner,
    ScrollAreaTemplateSimple,
] as const;
