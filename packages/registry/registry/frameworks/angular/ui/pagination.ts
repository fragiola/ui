import {
    booleanAttribute,
    Component,
    computed,
    Directive,
    input,
} from "@angular/core";
import {
    LucideChevronLeft,
    LucideChevronRight,
    LucideEllipsis,
} from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Pagination — a strip of links where one is the current page, in Angular
// (React's: ui/pagination.tsx). No primitive: semantic HTML plus
// Clickable's look. Every page is a ghost Clickable.Link; the current one
// carries `aria-current="page"` (`active`), which `foundation.current()`
// styles. The previous/next chevrons turn under RTL (`rtl:rotate-180`).
// Which pages to render is the consumer's decision. Each part is a
// directive on the consumer's own element (a router link's too):
//
//   <nav fuiPaginationRoot>                      aria-label="Pagination"
//     <ul fuiPaginationContent>
//       <li fuiPaginationItem><a fuiPaginationPrevious href="?page=8"></a></li>
//       <li fuiPaginationItem><a fuiPaginationLink href="?page=9" active>9</a></li>
//       <li fuiPaginationItem><span fuiPaginationEllipsis></span></li>
//       <li fuiPaginationItem><a fuiPaginationNext href="?page=10"></a></li>
//     </ul>
//   </nav>
//
// Link, Previous and Next take Clickable's `variant`, `size`, `shape` and
// `disabled` (React passes them to Clickable.Link), over their own look.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class PaginationPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Clickable.Link's axes, with the part's own defaults. */
@Directive({ host: { "[class]": "classes()" } })
abstract class PaginationClickable {
    readonly variant = input<"solid" | "ghost" | "outline" | "icon">("ghost");
    readonly size = input<"xs" | "sm" | "md">("sm");
    readonly shape = input<"auto" | "square">();
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    /** The part's own classes, between Clickable's and the consumer's. */
    protected abstract readonly own: ClassValue;
    protected readonly defaultShape: "auto" | "square" = "auto";
    protected readonly classes = computed(() =>
        cn(
            clickable({
                variant: this.variant(),
                size: this.size(),
                shape: this.shape() ?? this.defaultShape,
                disabled: this.disabled() || undefined,
            }),
            this.own,
            this.userClass(),
        ),
    );
}

@Directive({
    selector: "[fuiPaginationRoot]",
    host: { "data-slot": "pagination", "aria-label": "Pagination" },
})
export class PaginationRoot extends PaginationPart {
    protected readonly own = "flex flex-col gap-2";
}

@Directive({
    selector: "[fuiPaginationContent]",
    host: { "data-slot": "pagination-content" },
})
export class PaginationContent extends PaginationPart {
    protected readonly own = "flex flex-row items-center gap-1";
}

@Directive({
    selector: "[fuiPaginationItem]",
    host: { "data-slot": "pagination-item" },
})
export class PaginationItem extends PaginationPart {
    protected readonly own = "list-none";
}

/** Link — a page: a square ghost link; `active` marks the current one (`aria-current="page"`). */
@Directive({
    selector: "[fuiPaginationLink]",
    host: {
        "data-slot": "pagination-link",
        "[attr.aria-current]": "active() ? 'page' : null",
    },
})
export class PaginationLink extends PaginationClickable {
    /** Whether this is the current page. Sets aria-current and the fill. */
    readonly active = input(false, { transform: booleanAttribute });
    protected override readonly defaultShape = "square";
    protected readonly own = foundation.current();
}

/** Previous — a chevron, then the consumer's text ("Previous" by default). */
@Component({
    selector: "[fuiPaginationPrevious]",
    imports: [LucideChevronLeft],
    host: {
        "data-slot": "pagination-previous",
        "aria-label": "Go to previous page",
    },
    template: `<svg lucideChevronLeft [class]="icon"></svg><ng-content>Previous</ng-content>`,
})
export class PaginationPrevious extends PaginationClickable {
    protected readonly own = "gap-1.5 px-2.5";
    protected readonly icon = "size-icon rtl:rotate-180";
}

/** Next — the consumer's text ("Next" by default), then a chevron. */
@Component({
    selector: "[fuiPaginationNext]",
    imports: [LucideChevronRight],
    host: {
        "data-slot": "pagination-next",
        "aria-label": "Go to next page",
    },
    template: `<ng-content>Next</ng-content><svg lucideChevronRight [class]="icon"></svg>`,
})
export class PaginationNext extends PaginationClickable {
    protected readonly own = "gap-1.5 px-2.5";
    protected readonly icon = "size-icon rtl:rotate-180";
}

/**
 * Ellipsis — a gap in the pages. The icon is decorative; the sr-only label
 * is what a screen reader announces, so only the icon is hidden.
 */
@Component({
    selector: "[fuiPaginationEllipsis]",
    imports: [LucideEllipsis],
    host: { "data-slot": "pagination-ellipsis", "[class]": "classes()" },
    template: `<svg lucideEllipsis aria-hidden="true" [class]="icon"></svg><span [class]="label">More pages</span>`,
})
export class PaginationEllipsis {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly icon = "size-icon";
    protected readonly label = "sr-only";
    protected readonly classes = computed(() =>
        cn(
            "flex size-8 items-center justify-center text-palette-accent/85",
            this.userClass(),
        ),
    );
}

/** Pagination's directives and components, for a component's `imports`. */
export const PAGINATION = [
    PaginationRoot,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationPrevious,
    PaginationNext,
    PaginationEllipsis,
] as const;
