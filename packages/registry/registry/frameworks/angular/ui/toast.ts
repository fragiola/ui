import { NgTemplateOutlet } from "@angular/common";
import { Component, computed, Directive, inject, input } from "@angular/core";
import { Button } from "@fragiola/primitives-angular/button";
import {
    createToastManager,
    injectToastManager,
    ToastAction as ToastActionPrimitive,
    ToastClose as ToastClosePrimitive,
    ToastDescription as ToastDescriptionPrimitive,
    ToastPortal,
    ToastProvider as ToastProviderPrimitive,
    ToastRoot as ToastRootPrimitive,
    ToastTitle as ToastTitlePrimitive,
    ToastViewport as ToastViewportPrimitive,
} from "@fragiola/primitives-angular/toast";
import {
    LucideDynamicIcon,
    type LucideIconInput,
    LucideX,
} from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { toast as family } from "#/families/toast";
import { TemplatePart } from "#/lib/base";
import { cn } from "#/lib/cn";

// Toast — brief notifications in a stack at the page's corner, in Angular
// (React's: ui/toast.tsx): announced to assistive technology, closed by
// their timer, a swipe, Escape or Close, and reached with F6. The queue
// lives outside the components (`createToastManager()`, handed to the
// Provider's `[toastManager]`, or the Provider's own, `injectToastManager()`
// below it); the Viewport renders one Root per toast. The look is the
// `toast` family: a neutral card whose status is the palette class on its
// Icon. Not promoted over fragiola.com's page: a toast is no modal layer.
//
// React's `Toast` object holds the parts, the two manager functions and
// `Template.Simple`; Angular's are the TOAST array (its directives and
// components, TemplateSimple's among them), `injectToastManager` and
// `createToastManager` (frameworks.ts, IDIOMS).
//
//   <ng-container fuiToastProvider [toastManager]="toasts">   renders no element
//     <div fuiToastTemplateSimple></div>                      the whole stack, or:
//     <ng-template fuiToastViewport aria-label="Notifications">
//       @for (toast of toasts.toasts(); track toast.id) {
//         <div fuiToastRoot [toast]="toast">
//           <div fuiToastContent>
//             <span fuiToastIcon class="palette-green"><svg lucideCircleCheck></svg></span>
//             <div fuiToastBody>
//               <h2 fuiToastTitle></h2>                       the toast's title
//               <p fuiToastDescription></p>
//             </div>
//             <button fuiToastClose></button>                 an X
//           </div>
//         </div>
//       }
//     </ng-template>
//   </ng-container>

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** What `TemplateSimple` reads from a toast's `data`. */
export type ToastData = {
    /** The status mark: a Lucide icon (its component, such as LucideCircleCheck, or its data). */
    icon?: LucideIconInput;
    /** The icon's palette class (`palette-green`, `palette-danger`, …). */
    palette?: string;
    /** One action under the text; pressing it also closes the toast. */
    action?: { label: string; onClick?: () => void };
};

export { createToastManager, injectToastManager };

/** A styled part: the consumer's `class` merged with the part's own. */
@Directive({ host: { "[class]": "classes()" } })
abstract class ToastStyledPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

/** Provider — gives its parts the queue (`[toastManager]`, else one of its own). It renders no element. */
@Directive({
    selector: "[fuiToastProvider]",
    hostDirectives: [
        {
            directive: ToastProviderPrimitive,
            inputs: ["toastManager", "limit", "timeout"],
        },
    ],
})
export class ToastProvider {}

/** The portal and the viewport around a Viewport's template. */
@Component({
    selector: "fui-toast-viewport-frame",
    imports: [ToastPortal, ToastViewportPrimitive, NgTemplateOutlet],
    host: { class: "contents" },
    template: `<ng-container *toastPortal><div toastViewport data-slot="toast-viewport" [class]="viewport.classes()" [attr.aria-label]="viewport.label()"><ng-container [ngTemplateOutlet]="viewport.template" /></div></ng-container>`,
})
class ToastViewportFrame {
    protected readonly viewport = inject(ToastViewport);
}

/**
 * Viewport — the stack in the page's corner, through a portal (F6 reaches
 * it), around the consumer's `<ng-template>`; name it with `aria-label`.
 */
@Directive({ selector: "[fuiToastViewport]" })
export class ToastViewport extends TemplatePart {
    readonly label = input<string | undefined>(undefined, {
        alias: "aria-label",
    });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    readonly classes = computed(() => cn(family.viewport(), this.userClass()));
    protected readonly frame = ToastViewportFrame;
}

/** Root — one toast of the queue (`[toast]`): the swipe, the timer and the announcement are the primitive's. */
@Directive({
    selector: "[fuiToastRoot]",
    hostDirectives: [
        {
            directive: ToastRootPrimitive,
            inputs: ["toast", "swipeDirection"],
        },
    ],
    host: { "data-slot": "toast" },
})
export class ToastRoot extends ToastStyledPart {
    protected readonly own = family.root();
}

/**
 * Content — the card's row (icon, body, close); `data-behind` marks a toast
 * behind the frontmost one (Fragiola Primitives marks none: the Root knows
 * its toast's index).
 */
@Directive({
    selector: "[fuiToastContent]",
    host: {
        "data-slot": "toast-content",
        "[attr.data-behind]": "behind() ? '' : null",
    },
})
export class ToastContent extends ToastStyledPart {
    protected readonly own = family.content();
    readonly #root = inject(ToastRootPrimitive);
    protected readonly behind = computed(() => this.#root.toast().index > 0);
}

/** Icon — the status mark; its colour is the palette class it carries. */
@Directive({
    selector: "[fuiToastIcon]",
    host: { "data-slot": "toast-icon", "aria-hidden": "true" },
})
export class ToastIcon extends ToastStyledPart {
    protected readonly own = family.icon();
}

@Directive({
    selector: "[fuiToastBody]",
    host: { "data-slot": "toast-body" },
})
export class ToastBody extends ToastStyledPart {
    protected readonly own = family.body();
}

/** Title — the toast's `title` (or the element's own content), in the label type. */
@Component({
    selector: "[fuiToastTitle]",
    hostDirectives: [{ directive: ToastTitlePrimitive, inputs: ["id"] }],
    host: { "data-slot": "toast-title" },
    template: `<ng-content>{{ root.toast().title }}</ng-content>`,
})
export class ToastTitle extends ToastStyledPart {
    protected readonly own = family.title();
    protected readonly root = inject(ToastRootPrimitive);
}

/** Description — the toast's `description` (or the element's own content), secondary. */
@Component({
    selector: "[fuiToastDescription]",
    hostDirectives: [{ directive: ToastDescriptionPrimitive, inputs: ["id"] }],
    host: { "data-slot": "toast-description" },
    template: `<ng-content>{{ root.toast().description }}</ng-content>`,
})
export class ToastDescription extends ToastStyledPart {
    protected readonly own = family.description();
    protected readonly root = inject(ToastRootPrimitive);
}

@Directive({
    selector: "[fuiToastActions]",
    host: { "data-slot": "toast-actions" },
})
export class ToastActions extends ToastStyledPart {
    protected readonly own = family.actions();
}

/** A button part's Clickable.Button look, which `variant` and `size` override. */
@Directive({ host: { "[class]": "classes()" } })
abstract class ToastButtonPart {
    abstract readonly variant: () => "solid" | "ghost" | "outline" | "icon";
    abstract readonly size: () => "xs" | "sm" | "md";
    abstract readonly shape: () => "auto" | "square";
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly own: ClassValue = "";
    readonly #button = inject(Button);
    protected readonly classes = computed(() =>
        cn(
            clickable({
                variant: this.variant(),
                size: this.size(),
                shape: this.shape(),
                disabled: this.#button.disabled() || undefined,
            }),
            this.own,
            this.userClass(),
        ),
    );
}

/** Action — a button the app wires: Clickable.Button, outline and small unless `variant` and `size` say otherwise. */
@Directive({
    selector: "[fuiToastAction]",
    hostDirectives: [
        ToastActionPrimitive,
        {
            directive: Button,
            inputs: ["disabled", "focusableWhenDisabled", "type"],
        },
    ],
    host: { "data-slot": "toast-action" },
})
export class ToastAction extends ToastButtonPart {
    readonly variant = input<"solid" | "ghost" | "outline" | "icon">("outline");
    readonly size = input<"xs" | "sm" | "md">("sm");
    readonly shape = input<"auto" | "square">("auto");
}

/** Close — the corner button (Clickable.Button, icon, small), an X unless the element has content. */
@Component({
    selector: "[fuiToastClose]",
    imports: [LucideX],
    hostDirectives: [
        ToastClosePrimitive,
        {
            directive: Button,
            inputs: ["disabled", "focusableWhenDisabled", "type"],
        },
    ],
    host: { "data-slot": "toast-close", "aria-label": "Close" },
    template: `<ng-content><svg lucideX></svg></ng-content>`,
})
export class ToastClose extends ToastButtonPart {
    readonly variant = input<"solid" | "ghost" | "outline" | "icon">("icon");
    readonly size = input<"xs" | "sm" | "md">("sm");
    readonly shape = input<"auto" | "square">("square");
    protected override readonly own: ClassValue = family.close();
}

/**
 * TemplateSimple — React's `Toast.Template.Simple`, the whole stack: every
 * toast of the Provider's queue, in the Viewport, with the icon, its
 * palette and one action taken from the toast's `data` (ToastData).
 * Pressing the action also closes the toast. A component on the consumer's
 * element, which renders nothing itself (`contents`); its `class` goes to
 * the Viewport.
 *
 *   <div fuiToastTemplateSimple></div>
 */
@Component({
    selector: "[fuiToastTemplateSimple]",
    imports: [
        LucideDynamicIcon,
        ToastViewport,
        ToastRoot,
        ToastContent,
        ToastIcon,
        ToastBody,
        ToastTitle,
        ToastDescription,
        ToastActions,
        ToastAction,
        ToastClose,
    ],
    host: { class: "contents", "[attr.aria-label]": "null" },
    template: `
        <ng-template fuiToastViewport [aria-label]="label()" [class]="userClass()">
            @for (toast of manager.toasts(); track toast.id) {
                <div fuiToastRoot [toast]="toast">
                    <div fuiToastContent>
                        @if (toast.data?.icon; as icon) {
                            <span fuiToastIcon [class]="toast.data?.palette"><svg [lucideIcon]="icon"></svg></span>
                        }
                        <div fuiToastBody>
                            @if (toast.title) {
                                <h2 fuiToastTitle></h2>
                            }
                            @if (toast.description) {
                                <p fuiToastDescription></p>
                            }
                            @if (toast.data?.action; as action) {
                                <div fuiToastActions>
                                    <button fuiToastAction (click)="act(toast.id, action)">{{ action.label }}</button>
                                </div>
                            }
                        </div>
                        <button fuiToastClose></button>
                    </div>
                </div>
            }
        </ng-template>
    `,
})
export class ToastTemplateSimple {
    readonly label = input("Notifications", { alias: "aria-label" });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly manager = injectToastManager<ToastData>();

    protected act(id: string, action: NonNullable<ToastData["action"]>): void {
        action.onClick?.();
        this.manager.close(id);
    }
}

/** Toast's directives and components, for a component's `imports`. */
export const TOAST = [
    ToastProvider,
    ToastViewport,
    ToastRoot,
    ToastContent,
    ToastIcon,
    ToastBody,
    ToastTitle,
    ToastDescription,
    ToastActions,
    ToastAction,
    ToastClose,
    ToastTemplateSimple,
] as const;
