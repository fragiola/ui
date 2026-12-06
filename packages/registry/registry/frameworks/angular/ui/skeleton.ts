import { computed, Directive, input } from "@angular/core";
import { cn } from "#/lib/cn";

// Skeleton — a placeholder for loading content, in Angular (React's:
// ui/skeleton.tsx). No primitive, no family: `bg-palette-soft` (a role) and
// `animate-pulse`, which Tailwind stops under `prefers-reduced-motion`. The
// consumer's element and class give the shape: `<div fuiSkeleton
// class="h-4 w-32">`.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiSkeleton]",
    host: { "data-slot": "skeleton", "[class]": "classes()" },
})
export class Skeleton {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn("animate-pulse rounded-md bg-palette-soft", this.userClass()),
    );
}
