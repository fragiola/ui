import {
    booleanAttribute,
    Component,
    computed,
    Directive,
    input,
} from "@angular/core";
import {
    CollapsiblePanel as CollapsiblePanelPrimitive,
    CollapsibleRoot as CollapsibleRootPrimitive,
    CollapsibleTrigger as CollapsibleTriggerPrimitive,
} from "@fragiola/primitives-angular/collapsible";
import { disclosure } from "#/families/disclosure";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Collapsible — a single expand/collapse section, in Angular (React's:
// ui/collapsible.tsx). It composes the `disclosure` family (trigger, panel,
// content) with the accordion; the only thing it declares for itself is
// Root, the coordination point for a single section. Each part is a
// directive on the consumer's own element:
//
//   <div fuiCollapsibleRoot [(open)]="open">
//     <button fuiCollapsibleTrigger>Order #4821 <svg lucideChevronDown …></svg></button>
//     <div fuiCollapsiblePanel>                  the panel is rendered inside it while open
//       <div fuiCollapsibleContent>…</div>
//     </div>
//   </div>
//
// The trigger is a `group`: a chevron inside with
// `transition-transform group-data-[panel-open]:rotate-180` turns when the
// panel opens.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class CollapsiblePart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — the section's box (`[(open)]`, `defaultOpen`, `disabled`). */
@Directive({
    selector: "[fuiCollapsibleRoot]",
    hostDirectives: [
        {
            directive: CollapsibleRootPrimitive,
            inputs: ["open", "defaultOpen", "disabled"],
            outputs: ["openChange", "openChangeDetails"],
        },
    ],
    host: { "data-slot": "collapsible" },
})
export class CollapsibleRoot extends CollapsiblePart {
    protected readonly own = cn(foundation.panel(), "overflow-hidden");
}

/** Trigger — the consumer's button, a `group` for the chevron. */
@Directive({
    selector: "[fuiCollapsibleTrigger]",
    hostDirectives: [CollapsibleTriggerPrimitive],
    host: { "data-slot": "collapsible-trigger" },
})
export class CollapsibleTrigger extends CollapsiblePart {
    protected readonly own = disclosure.trigger();
}

/**
 * Panel — the part that opens and closes (its height animates). Fragiola
 * Primitives' Panel is structural (a closed panel is not rendered), so the
 * consumer's element holds it: the panel is rendered inside, with the
 * consumer's `class`, while open (`keepMounted`, `hiddenUntilFound` keep it).
 */
@Component({
    selector: "[fuiCollapsiblePanel]",
    imports: [CollapsiblePanelPrimitive],
    host: { class: "contents" },
    template: `<div *collapsiblePanel="options()" data-slot="collapsible-panel" [class]="classes()"><ng-content /></div>`,
})
export class CollapsiblePanel {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly keepMounted = input(false, { transform: booleanAttribute });
    readonly hiddenUntilFound = input(false, { transform: booleanAttribute });
    protected readonly options = computed(() => ({
        keepMounted: this.keepMounted(),
        hiddenUntilFound: this.hiddenUntilFound(),
    }));
    protected readonly classes = computed(() =>
        cn(disclosure.panel(), this.userClass()),
    );
}

/** Content — the padded body inside the panel. */
@Directive({
    selector: "[fuiCollapsibleContent]",
    host: { "data-slot": "collapsible-content" },
})
export class CollapsibleContent extends CollapsiblePart {
    protected readonly own = disclosure.content();
}

/** Collapsible's directives and components, for a component's `imports`. */
export const COLLAPSIBLE = [
    CollapsibleRoot,
    CollapsibleTrigger,
    CollapsiblePanel,
    CollapsibleContent,
] as const;
