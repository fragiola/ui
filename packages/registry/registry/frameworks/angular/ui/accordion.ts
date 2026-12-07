import {
    booleanAttribute,
    Component,
    computed,
    Directive,
    forwardRef,
    input,
} from "@angular/core";
import {
    AccordionHeader as AccordionHeaderPrimitive,
    AccordionItem as AccordionItemPrimitive,
    AccordionPanel as AccordionPanelPrimitive,
    AccordionRoot as AccordionRootPrimitive,
    AccordionTrigger as AccordionTriggerPrimitive,
} from "@fragiola/primitives-angular/accordion";
import { disclosure } from "#/families/disclosure";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Accordion — a group of expand/collapse items with coordination, in Angular
// (React's: ui/accordion.tsx). It composes the `disclosure` family (trigger,
// panel, content) and declares only Root, Item and Header, the coordination
// points. `multiple` (behaviour, not style) decides whether one or many
// items open at a time. Each part is a directive on the consumer's own
// element:
//
//   <div fuiAccordionRoot [(value)]="open">
//     <div fuiAccordionItem value="plan">         `value` optional: an id of its own without one
//       <h3 fuiAccordionHeader>
//         <button fuiAccordionTrigger>Can I change my plan? <svg lucideChevronDown …></svg></button>
//       </h3>
//       <div fuiAccordionPanel>                    the panel is rendered inside it while open
//         <div fuiAccordionContent>…</div>
//       </div>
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
abstract class AccordionPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Root — the group's box, items divided by the palette's line. */
@Directive({
    selector: "[fuiAccordionRoot]",
    hostDirectives: [
        {
            directive: AccordionRootPrimitive,
            inputs: [
                "value",
                "defaultValue",
                "multiple",
                "disabled",
                "orientation",
                "loopFocus",
            ],
            outputs: ["valueChange", "valueChangeDetails"],
        },
    ],
    host: { "data-slot": "accordion" },
})
export class AccordionRoot extends AccordionPart {
    protected readonly own = cn(
        foundation.panel(),
        "flex flex-col divide-y divide-palette-line overflow-hidden",
    );
}

let nextItem = 0;

/**
 * Item — one section. Its value is optional, as in React: without one the
 * item gets an id of its own. Fragiola Primitives' Item requires a value,
 * and a directive cannot give a host directive's input a default, so this
 * Item extends the primitive (its state, its `data-*`) and provides itself
 * as it, its `value` an optional input.
 */
@Directive({
    selector: "[fuiAccordionItem]",
    providers: [
        {
            provide: AccordionItemPrimitive,
            useExisting: forwardRef(() => AccordionItem),
        },
    ],
    host: { "data-slot": "accordion-item", "[class]": "classes()" },
})
export class AccordionItem extends AccordionItemPrimitive {
    override readonly value = input<string>(`fui-accordion-item-${nextItem++}`);
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() => cn(this.userClass()));
}

/** Header — the heading around the trigger (`<h3 fuiAccordionHeader>`). */
@Directive({
    selector: "[fuiAccordionHeader]",
    hostDirectives: [AccordionHeaderPrimitive],
    host: { "data-slot": "accordion-header" },
})
export class AccordionHeader extends AccordionPart {
    protected readonly own = "flex";
}

/** Trigger — the header's button, a `group` for the chevron. */
@Directive({
    selector: "[fuiAccordionTrigger]",
    hostDirectives: [AccordionTriggerPrimitive],
    host: { "data-slot": "accordion-trigger" },
})
export class AccordionTrigger extends AccordionPart {
    protected readonly own = disclosure.trigger();
}

/**
 * Panel — the part that opens and closes (its height animates). Fragiola
 * Primitives' Panel is structural (a closed panel is not rendered), so the
 * consumer's element holds it: the panel is rendered inside, with the
 * consumer's `class`, while open (`keepMounted`, `hiddenUntilFound` keep it).
 */
@Component({
    selector: "[fuiAccordionPanel]",
    imports: [AccordionPanelPrimitive],
    host: { class: "contents" },
    template: `<div *accordionPanel="options()" data-slot="accordion-panel" [class]="classes()"><ng-content /></div>`,
})
export class AccordionPanel {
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
    selector: "[fuiAccordionContent]",
    host: { "data-slot": "accordion-content" },
})
export class AccordionContent extends AccordionPart {
    protected readonly own = disclosure.content();
}

/** Accordion's directives and components, for a component's `imports`. */
export const ACCORDION = [
    AccordionRoot,
    AccordionItem,
    AccordionHeader,
    AccordionTrigger,
    AccordionPanel,
    AccordionContent,
] as const;
