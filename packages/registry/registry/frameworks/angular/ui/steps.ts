import { NgTemplateOutlet } from "@angular/common";
import {
    afterRenderEffect,
    booleanAttribute,
    Component,
    computed,
    Directive,
    ElementRef,
    inject,
    input,
    model,
    numberAttribute,
    output,
    TemplateRef,
} from "@angular/core";
import {
    StepsCompletedContent as StepsCompletedContentPrimitive,
    StepsContent as StepsContentPrimitive,
    StepsIndicator as StepsIndicatorPrimitive,
    StepsItem as StepsItemPrimitive,
    StepsList as StepsListPrimitive,
    StepsNextTrigger as StepsNextTriggerPrimitive,
    StepsPrevTrigger as StepsPrevTriggerPrimitive,
    StepsRoot as StepsRootPrimitive,
    StepsSeparator as StepsSeparatorPrimitive,
    StepsTrigger as StepsTriggerPrimitive,
    type ValueChangeEvent,
} from "@fragiola/primitives-angular/steps";
import { LucideCheck } from "@lucide/angular";
import { clickable } from "#/atoms/clickable";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Steps — a process in a fixed number of steps (a checkout, an onboarding,
// a setup), in Angular (React's: ui/steps.tsx). Primitives-backed: Fragiola
// Primitives' Steps on every base. With `linear`, a step is reached only
// once the ones before it are valid (`isStepValid`). The list is an `ol`
// whose current step carries `aria-current="step"`; its triggers are
// buttons. The states are the foundation's: a completed step's indicator is
// `checked` (the `ring` disc with a check), the current one `current`, a
// step to come the control box; horizontal or vertical by `orientation`,
// never by a variant. Each part is a directive on the consumer's own
// element:
//
//   <div fuiStepsRoot [count]="3" [(step)]="step" linear [isStepValid]="valid">
//     <ol fuiStepsList aria-label="Checkout">
//       <li fuiStepsItem [index]="0">
//         <button fuiStepsTrigger>
//           <span fuiStepsIndicator></span>          its number, or a check once done
//           <span fuiStepsText><span fuiStepsTitle>Cart</span></span>
//         </button>
//         <div fuiStepsSeparator></div>
//       </li>
//     </ol>
//     <div fuiStepsContent [index]="0">…</div>
//     <div fuiStepsCompletedContent>…</div>
//     <div fuiStepsActions>
//       <button fuiStepsPrevTrigger>Back</button>  Clickable's look, outline
//       <button fuiStepsNextTrigger>Next</button>  Clickable's look, solid
//     </div>
//   </div>
//
// React's Steps.Template.Simple is StepsTemplateSimple
// (`<div fuiStepsTemplateSimple [steps]="steps">`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** A part's own classes, merged with the consumer's `class`. */
@Directive({ host: { "[class]": "classes()" } })
abstract class StepsPart {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly own: ClassValue;
    protected readonly classes = computed(() => cn(this.own, this.userClass()));
}

const ROOT_INPUTS = [
    "step",
    "defaultStep",
    "count",
    "linear",
    "isStepValid",
    "orientation",
];
const ROOT_OUTPUTS = ["stepChange", "stepChangeDetails"];

@Directive({
    selector: "[fuiStepsRoot]",
    hostDirectives: [
        {
            directive: StepsRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: { "data-slot": "steps" },
})
export class StepsRoot extends StepsPart {
    protected readonly own = "flex flex-col gap-6";
}

@Directive({
    selector: "[fuiStepsList]",
    hostDirectives: [StepsListPrimitive],
    host: { "data-slot": "steps-list" },
})
export class StepsList extends StepsPart {
    protected readonly own =
        "flex w-full items-start gap-3 data-[orientation=vertical]:flex-col data-[orientation=vertical]:gap-0";
}

@Directive({
    selector: "[fuiStepsItem]",
    hostDirectives: [{ directive: StepsItemPrimitive, inputs: ["index"] }],
    host: { "data-slot": "steps-item" },
})
export class StepsItem extends StepsPart {
    protected readonly own =
        "relative flex flex-1 items-center gap-3 last:flex-none data-[orientation=vertical]:flex-none data-[orientation=vertical]:items-start data-[orientation=vertical]:pb-6 data-[orientation=vertical]:last:pb-0";
}

@Directive({
    selector: "[fuiStepsTrigger]",
    hostDirectives: [StepsTriggerPrimitive],
    host: { "data-slot": "steps-trigger" },
})
export class StepsTrigger extends StepsPart {
    protected readonly own = cn(
        foundation.focus(),
        foundation.disabled(),
        "group/step flex shrink-0 items-start gap-3 rounded-md text-start",
    );
}

/**
 * Indicator — the step's number, or a check once it is done (the
 * consumer's children replace the number). The foundation's members read
 * its state from `data-checked` (done) and `data-active` (current).
 */
@Component({
    selector: "[fuiStepsIndicator]",
    imports: [LucideCheck],
    hostDirectives: [StepsIndicatorPrimitive],
    host: {
        "data-slot": "steps-indicator",
        "[attr.data-checked]": "indicator.state().completed ? '' : null",
        "[attr.data-active]": "indicator.state().current ? '' : null",
        "[class]": "classes()",
    },
    template: `@if (done()) {<svg lucideCheck></svg>} @else {<ng-content>{{ number() }}</ng-content>}`,
})
export class StepsIndicator {
    protected readonly indicator = inject(StepsIndicatorPrimitive);
    protected readonly done = computed(() => this.indicator.state().completed);
    protected readonly number = computed(
        () => this.indicator.state().index + 1,
    );
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            foundation.box(),
            foundation.current(),
            foundation.checked(),
            "flex size-8 shrink-0 items-center justify-center rounded-full text-sm tabular-nums text-palette-accent/85 [&_svg]:size-icon",
            this.userClass(),
        ),
    );
}

@Directive({
    selector: "[fuiStepsTitle]",
    host: { "data-slot": "steps-title" },
})
export class StepsTitle extends StepsPart {
    protected readonly own =
        "block text-sm font-medium text-palette-accent/85 group-aria-[current=step]/step:text-palette-contrast group-data-completed/step:text-palette-contrast";
}

/** Text — the title and description beside the indicator, lined up with its centre. */
@Directive({
    selector: "[fuiStepsText]",
    host: { "data-slot": "steps-text" },
})
export class StepsText extends StepsPart {
    protected readonly own = "flex flex-col gap-0.5 pt-1.5";
}

@Directive({
    selector: "[fuiStepsDescription]",
    host: { "data-slot": "steps-description" },
})
export class StepsDescription extends StepsPart {
    protected readonly own = cn(foundation.secondary(), "block text-sm");
}

/** Separator — the line to the next step: the `ring` fill on the `rail` once its step is done. */
@Directive({
    selector: "[fuiStepsSeparator]",
    hostDirectives: [StepsSeparatorPrimitive],
    host: {
        "data-slot": "steps-separator",
        "[attr.data-checked]": "separator.state().completed ? '' : null",
        "[attr.data-active]": "separator.state().current ? '' : null",
    },
})
export class StepsSeparator extends StepsPart {
    protected readonly separator = inject(StepsSeparatorPrimitive);
    protected readonly own = cn(
        foundation.rail(),
        foundation.checked(),
        "h-px min-w-6 flex-1 rounded-full data-[orientation=vertical]:absolute data-[orientation=vertical]:start-4 data-[orientation=vertical]:top-10 data-[orientation=vertical]:bottom-2 data-[orientation=vertical]:h-auto data-[orientation=vertical]:w-px data-[orientation=vertical]:min-w-0 data-[orientation=vertical]:-translate-x-1/2 rtl:data-[orientation=vertical]:translate-x-1/2",
    );
}

@Directive({
    selector: "[fuiStepsContent]",
    hostDirectives: [{ directive: StepsContentPrimitive, inputs: ["index"] }],
    host: { "data-slot": "steps-content" },
})
export class StepsContent extends StepsPart {
    protected readonly own = "outline-none";
}

@Directive({
    selector: "[fuiStepsCompletedContent]",
    hostDirectives: [StepsCompletedContentPrimitive],
    host: { "data-slot": "steps-completed-content" },
})
export class StepsCompletedContent extends StepsPart {
    protected readonly own = "";
}

/**
 * A Back or Next button: Clickable.Button's surface (React renders it
 * through Clickable.Button), outline for Back, solid for Next, unless
 * `variant` and `size` say otherwise; disabled while the step it moves to
 * cannot be reached, or while `disabled` is set (React's button takes it as
 * a prop; Fragiola Primitives' Angular trigger has no input for it, so the
 * wrapper adds it: its look, and `disabled` / `data-disabled` written after
 * the primitive's own bindings, so a change of either is never lost).
 */
@Directive()
abstract class StepsMoveTrigger {
    readonly variant = input<"solid" | "ghost" | "outline" | "icon">();
    readonly size = input<"xs" | "sm" | "md">();
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected abstract readonly look: "solid" | "outline";
    protected abstract unreachable(): boolean;
    readonly #off = computed(() => this.disabled() || this.unreachable());
    protected readonly classes = computed(() =>
        cn(
            clickable({
                variant: this.variant() ?? this.look,
                size: this.size(),
                disabled: this.#off() || undefined,
            }),
            this.userClass(),
        ),
    );

    constructor() {
        const host = inject<ElementRef<HTMLButtonElement>>(ElementRef);
        afterRenderEffect(() => {
            const off = this.#off();
            host.nativeElement.toggleAttribute("disabled", off);
            host.nativeElement.toggleAttribute("data-disabled", off);
        });
    }
}

@Directive({
    selector: "[fuiStepsPrevTrigger]",
    hostDirectives: [StepsPrevTriggerPrimitive],
    host: { "data-slot": "steps-prev-trigger", "[class]": "classes()" },
})
export class StepsPrevTrigger extends StepsMoveTrigger {
    readonly #trigger = inject(StepsPrevTriggerPrimitive);
    protected readonly look = "outline";
    protected unreachable(): boolean {
        return this.#trigger.state().disabled;
    }
}

@Directive({
    selector: "[fuiStepsNextTrigger]",
    hostDirectives: [StepsNextTriggerPrimitive],
    host: { "data-slot": "steps-next-trigger", "[class]": "classes()" },
})
export class StepsNextTrigger extends StepsMoveTrigger {
    readonly #trigger = inject(StepsNextTriggerPrimitive);
    protected readonly look = "solid";
    protected unreachable(): boolean {
        return this.#trigger.state().disabled;
    }
}

/** Actions — Back and Next, side by side. */
@Directive({
    selector: "[fuiStepsActions]",
    host: { "data-slot": "steps-actions" },
})
export class StepsActions extends StepsPart {
    protected readonly own = "flex gap-2";
}

/** A piece of a template's content: text, or a template to render. */
type Content = string | TemplateRef<unknown>;

/** A step of StepsTemplateSimple: its content is text, or an `<ng-template>` for markup. */
export type Step = {
    title: string;
    description?: string;
    content: Content;
};

/**
 * Template.Simple — the common process: the steps, the current step's
 * content, Back and Next. A component on the consumer's element, around
 * the Root it renders (with the consumer's `class`): `completed` is what
 * shows once every step is done; `ariaLabel` names the list (default
 * "Progress"); `[(step)]`, `defaultStep`, `linear`, `isStepValid` and
 * `orientation` reach the Root.
 */
@Component({
    selector: "[fuiStepsTemplateSimple]",
    imports: [
        NgTemplateOutlet,
        StepsRoot,
        StepsList,
        StepsItem,
        StepsTrigger,
        StepsIndicator,
        StepsText,
        StepsTitle,
        StepsDescription,
        StepsSeparator,
        StepsContent,
        StepsCompletedContent,
        StepsActions,
        StepsPrevTrigger,
        StepsNextTrigger,
    ],
    host: { class: "contents" },
    template: `
        <ng-template #piece let-content
            ><ng-container *ngTemplateOutlet="templateOf(content)" />{{ textOf(content) }}</ng-template
        >
        <div
            fuiStepsRoot
            [count]="steps().length"
            [step]="step()"
            (stepChange)="step.set($event)"
            (stepChangeDetails)="stepChangeDetails.emit($event)"
            [defaultStep]="defaultStep()"
            [linear]="linear()"
            [isStepValid]="isStepValid()"
            [orientation]="orientation()"
            [class]="userClass()"
        >
            <ol fuiStepsList [attr.aria-label]="ariaLabel()">
                @for (item of steps(); track $index; let index = $index, last = $last) {
                    <li fuiStepsItem [index]="index">
                        <button fuiStepsTrigger>
                            <span fuiStepsIndicator></span>
                            <span fuiStepsText>
                                <span fuiStepsTitle>{{ item.title }}</span>
                                @if (item.description) {
                                    <span fuiStepsDescription>{{ item.description }}</span>
                                }
                            </span>
                        </button>
                        @if (!last) {
                            <div fuiStepsSeparator></div>
                        }
                    </li>
                }
            </ol>
            @for (item of steps(); track $index; let index = $index) {
                <div fuiStepsContent [index]="index"
                    ><ng-container *ngTemplateOutlet="piece; context: { $implicit: item.content }"
                /></div>
            }
            @if (completed(); as content) {
                <div fuiStepsCompletedContent
                    ><ng-container *ngTemplateOutlet="piece; context: { $implicit: content }"
                /></div>
            }
            <div fuiStepsActions>
                <button fuiStepsPrevTrigger>Back</button>
                <button fuiStepsNextTrigger class="palette-neutral">Next</button>
            </div>
        </div>
    `,
})
export class StepsTemplateSimple {
    readonly steps = input.required<readonly Step[]>();
    /** What shows once every step is done. */
    readonly completed = input<Content>();
    /** Names the list of steps (default "Progress"). */
    readonly ariaLabel = input("Progress");
    readonly userClass = input<ClassValue>("", { alias: "class" });

    // The Root's own inputs and outputs, forwarded.
    readonly step = model<number | undefined>(undefined);
    readonly stepChangeDetails = output<ValueChangeEvent<number>>();
    readonly defaultStep = input(0, { transform: numberAttribute });
    readonly linear = input(false, { transform: booleanAttribute });
    readonly isStepValid = input<(index: number) => boolean>(() => true);
    readonly orientation = input<"horizontal" | "vertical">("horizontal");

    protected templateOf(content: Content): TemplateRef<unknown> | null {
        return content instanceof TemplateRef ? content : null;
    }

    protected textOf(content: Content): string {
        return content instanceof TemplateRef ? "" : content;
    }
}

/** Steps' directives and components, for a component's `imports`. */
export const STEPS = [
    StepsRoot,
    StepsList,
    StepsItem,
    StepsTrigger,
    StepsIndicator,
    StepsText,
    StepsTitle,
    StepsDescription,
    StepsSeparator,
    StepsContent,
    StepsCompletedContent,
    StepsPrevTrigger,
    StepsNextTrigger,
    StepsActions,
    StepsTemplateSimple,
] as const;
