import { Component, computed, Directive, input } from "@angular/core";
import { LucideEllipsis } from "@lucide/angular";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Breadcrumb — a navigation trail, in Angular (React's: ui/breadcrumb.tsx,
// which says why it is a component and not a style family). A semantic
// `<nav>` with an ordered list; the last item is the current page
// (`aria-current="page"`), not a link. Separators are whatever the consumer
// puts in them (a chevron, a slash). Each part is a directive on the
// consumer's own element, which is also where a router link goes:
//
//   <nav fuiBreadcrumbRoot>                     aria-label="breadcrumb"
//     <ol fuiBreadcrumbList>
//       <li fuiBreadcrumbItem><a fuiBreadcrumbLink href="#">Acme</a></li>
//       <li fuiBreadcrumbSeparator><svg lucideChevronRight></svg></li>
//       <li fuiBreadcrumbItem><span fuiBreadcrumbEllipsis></span></li>
//       <li fuiBreadcrumbItem><span fuiBreadcrumbPage>Billing</span></li>
//     </ol>
//   </nav>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class BreadcrumbPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

@Directive({
    selector: "[fuiBreadcrumbRoot]",
    host: { "data-slot": "breadcrumb", "aria-label": "breadcrumb" },
})
export class BreadcrumbRoot extends BreadcrumbPart {
    protected readonly own = "";
}

@Directive({
    selector: "[fuiBreadcrumbList]",
    host: { "data-slot": "breadcrumb-list" },
})
export class BreadcrumbList extends BreadcrumbPart {
    protected readonly own =
        "flex flex-wrap items-center gap-1.5 text-sm text-palette-accent/85";
}

@Directive({
    selector: "[fuiBreadcrumbItem]",
    host: { "data-slot": "breadcrumb-item" },
})
export class BreadcrumbItem extends BreadcrumbPart {
    protected readonly own = "inline-flex items-center gap-1.5";
}

@Directive({
    selector: "[fuiBreadcrumbLink]",
    host: { "data-slot": "breadcrumb-link" },
})
export class BreadcrumbLink extends BreadcrumbPart {
    protected readonly own = cn(
        foundation.secondary(),
        foundation.hover(),
        foundation.focus(),
        "rounded-md px-1 py-0.5 transition-colors duration-150 hover:text-palette-contrast",
    );
}

/** Page — the current page: not a link. */
@Directive({
    selector: "[fuiBreadcrumbPage]",
    host: {
        "data-slot": "breadcrumb-page",
        "aria-current": "page",
        "aria-disabled": "true",
    },
})
export class BreadcrumbPage extends BreadcrumbPart {
    protected readonly own =
        "rounded-md px-1 py-0.5 font-normal text-palette-contrast";
}

/** Separator — a list item hidden from assistive technology, holding the consumer's mark. */
@Directive({
    selector: "[fuiBreadcrumbSeparator]",
    host: { "data-slot": "breadcrumb-separator", "aria-hidden": "true" },
})
export class BreadcrumbSeparator extends BreadcrumbPart {
    protected readonly own = cn(
        foundation.secondary(),
        "inline-flex items-center [&_svg]:size-icon-sm",
    );
}

/**
 * Ellipsis — a marker for collapsed items. The icon is decorative; the
 * sr-only label is what a screen reader announces, so only the icon is
 * hidden.
 */
@Component({
    selector: "[fuiBreadcrumbEllipsis]",
    imports: [LucideEllipsis],
    host: { "data-slot": "breadcrumb-ellipsis", "[class]": "classes()" },
    template: `<svg lucideEllipsis aria-hidden="true" [class]="icon"></svg><span [class]="label">More</span>`,
})
export class BreadcrumbEllipsis {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly icon = "size-icon";
    protected readonly label = "sr-only";
    protected readonly classes = computed(() =>
        cn("flex size-icon items-center justify-center", this.userClass()),
    );
}

/** Breadcrumb's directives and components, for a component's `imports`. */
export const BREADCRUMB = [
    BreadcrumbRoot,
    BreadcrumbList,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbPage,
    BreadcrumbSeparator,
    BreadcrumbEllipsis,
] as const;
