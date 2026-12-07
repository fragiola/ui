import { Component, input, output, signal } from "@angular/core";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import { StepHeading } from "#/blocks/onboarding-01/components/step-heading";
import {
    createWorkspace,
    PLANS,
    planErrors,
    type Setup,
} from "#/blocks/onboarding-01/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { Form } from "#/ui/form";
import { RADIO, RadioGroup } from "#/ui/radio";
import { Spinner } from "#/ui/spinner";
import { STEPS } from "#/ui/steps";

// A plan card is a label around its radio: a press anywhere on it chooses
// the plan, and the chosen one takes the `ring` border.
const card = cn(
    foundation.panel(),
    "flex cursor-pointer items-start gap-3 p-4 transition-colors duration-150 has-data-checked:border-palette-ring",
);

let ids = 0;

// The last step: the plan to start on, one radio card each. Create
// workspace asks for a plan when none is chosen (the focus on the plans),
// then waits on `createWorkspace` and emits `done`. The host is the form
// (`<form fuiPlanStep>`).
@Component({
    selector: "[fuiPlanStep]",
    imports: [CLICKABLE, TEXT, StepHeading, RADIO, RadioGroup, Spinner, STEPS],
    hostDirectives: [Form],
    host: {
        novalidate: "",
        "[attr.aria-labelledby]": "id + '-title'",
        "(submit)": "submit($event)",
    },
    template: `
        <div
            fuiStepHeading
            [index]="2"
            [id]="id + '-title'"
            [title]="'Choose a plan'"
            [description]="'Every plan starts with a 14-day trial of Pro.'"
        ></div>
        <div [class]="group">
            <div
                fuiRadioGroup
                [attr.aria-labelledby]="id + '-title'"
                [attr.aria-describedby]="error() ? id + '-error' : null"
                [attr.aria-invalid]="error() ? true : null"
                [value]="setup().plan"
                (valueChange)="choose($event)"
                [class]="cards"
            >
                @for (plan of plans; track plan.id) {
                    <label [attr.for]="id + '-' + plan.id" [class]="card">
                        <button fuiRadioRoot [id]="id + '-' + plan.id" [value]="plan.id" [class]="radio">
                            <span fuiRadioIndicator></span>
                        </button>
                        <span [class]="planText">
                            <span [class]="name">{{ plan.name }}</span>
                            <span [class]="price">{{ plan.price }}</span>
                            <span [class]="meta">{{ plan.description }}</span>
                        </span>
                    </label>
                }
            </div>
            @if (error(); as message) {
                <span fuiTextError [id]="id + '-error'">{{ message }}</span>
            }
        </div>
        <div fuiStepsActions [class]="actions">
            <button fuiStepsPrevTrigger [disabled]="pending()">Back</button>
            <button fuiClickableButton type="submit" [class]="primary" [disabled]="pending()">
                @if (pending()) {
                    <svg fuiSpinner aria-hidden="true"></svg>
                }
                {{ pending() ? "Creating…" : "Create workspace" }}
            </button>
        </div>
    `,
})
export class PlanStep {
    protected readonly group = "flex flex-col gap-2";
    protected readonly cards = "grid gap-3 @xl:grid-cols-3";
    protected readonly radio = "mt-0.5";
    protected readonly planText = "flex min-w-0 flex-col gap-1";
    protected readonly name = "font-medium";
    protected readonly price = "text-sm";
    protected readonly meta = "text-xs text-palette-accent/85";
    protected readonly actions = "justify-between";
    protected readonly primary = "palette-neutral";
    readonly setup = input.required<Setup>();
    readonly change = output<Partial<Setup>>();
    readonly done = output<void>();

    protected readonly id = `plan-step-${++ids}`;
    protected readonly plans = PLANS;
    protected readonly card = card;
    protected readonly error = signal<string | undefined>(undefined);
    protected readonly pending = signal(false);

    protected choose(plan: string | null) {
        this.change.emit({ plan });
        this.error.set(undefined);
    }

    protected async submit(event: SubmitEvent) {
        event.preventDefault();
        if (this.pending()) return;
        const found = planErrors(this.setup()).plan;
        this.error.set(found);
        if (found) {
            (event.currentTarget as HTMLFormElement)
                .querySelector<HTMLElement>('[role="radio"]')
                ?.focus();
            return;
        }
        this.pending.set(true);
        await createWorkspace(this.setup());
        this.pending.set(false);
        this.done.emit();
    }
}
