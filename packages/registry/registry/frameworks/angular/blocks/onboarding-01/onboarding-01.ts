import {
    afterNextRender,
    Component,
    computed,
    ElementRef,
    Injector,
    inject,
    input,
    signal,
} from "@angular/core";
import { DetailsStep } from "#/blocks/onboarding-01/components/details-step";
import { DoneView } from "#/blocks/onboarding-01/components/done-view";
import { InviteStep } from "#/blocks/onboarding-01/components/invite-step";
import { PlanStep } from "#/blocks/onboarding-01/components/plan-step";
import {
    detailsErrors,
    EMPTY_SETUP,
    planErrors,
    type Setup,
} from "#/blocks/onboarding-01/data";
import { cn } from "#/lib/cn";
import { CARD } from "#/ui/card";
import { STEPS } from "#/ui/steps";

const TITLES = ["Details", "Invite team", "Plan"];

// Onboarding 01 — a workspace setup wizard on Steps: the details (a name,
// the URL it suggests, the team's size), the team to invite (a Tags Input
// of addresses and their role), the plan, then a done view. A step moves
// on only when it is valid: Continue says what is missing under each field
// and the steps ahead stay closed. Back, and the steps already reached,
// keep every value. The focus goes to each step's heading. Mount it in the
// app's onboarding route; it scrolls with the page. Narrower than 36rem
// the steps show their numbers only.
//
// A component on the consumer's element (`<div fuiOnboarding01>`), the
// block's root; its one input is `class`, the palette channel
// (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiOnboarding01]",
    imports: [CARD, STEPS, DetailsStep, InviteStep, PlanStep, DoneView],
    host: { "[class]": "classes()" },
    template: `
        <div fuiCardRoot [class]="card">
            <div fuiCardHeader>
                <h1 fuiCardTitle>Set up your workspace</h1>
                <p fuiCardDescription>Three steps, and your team can start.</p>
            </div>
            <div fuiCardContent>
                <div
                    fuiStepsRoot
                    [count]="titles.length"
                    [step]="step()"
                    (stepChange)="go($event)"
                    [linear]="true"
                    [isStepValid]="valid"
                >
                    <ol fuiStepsList aria-label="Workspace setup">
                        @for (title of titles; track title; let index = $index) {
                            <li fuiStepsItem [index]="index">
                                <button fuiStepsTrigger>
                                    <span fuiStepsIndicator></span>
                                    <span fuiStepsText [class]="stepText">
                                        <span fuiStepsTitle>{{ title }}</span>
                                    </span>
                                </button>
                                @if (index < titles.length - 1) {
                                    <div fuiStepsSeparator></div>
                                }
                            </li>
                        }
                    </ol>
                    <div fuiStepsContent [index]="0">
                        <form fuiDetailsStep [setup]="setup()" (change)="update($event)" (done)="go(1)"></form>
                    </div>
                    <div fuiStepsContent [index]="1">
                        <form fuiInviteStep [setup]="setup()" (change)="update($event)" (done)="go(2)"></form>
                    </div>
                    <div fuiStepsContent [index]="2">
                        <form fuiPlanStep [setup]="setup()" (change)="update($event)" (done)="go(3)"></form>
                    </div>
                    <div fuiStepsCompletedContent>
                        <div fuiDoneView [setup]="setup()" (restart)="restart()"></div>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export class Onboarding01 {
    protected readonly card = "w-full max-w-2xl";
    protected readonly stepText = "sr-only @xl:not-sr-only";
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface @container flex min-h-full w-full flex-col items-center bg-palette-base p-4 text-palette-contrast @3xl:p-10",
            this.userClass(),
        ),
    );

    protected readonly titles = TITLES;
    protected readonly setup = signal<Setup>(EMPTY_SETUP);
    protected readonly step = signal(0);
    readonly #root = inject<ElementRef<HTMLElement>>(ElementRef);
    readonly #injector = inject(Injector);

    protected readonly valid = (index: number) =>
        index === 0
            ? Object.keys(detailsErrors(this.setup())).length === 0
            : index === 2
              ? Object.keys(planErrors(this.setup())).length === 0
              : true;

    /** Moves to a step, then the focus to its heading once it rendered (not on mount). */
    protected go(next: number) {
        this.step.set(next);
        afterNextRender(
            () =>
                this.#root.nativeElement
                    .querySelector<HTMLElement>(`[data-step-heading="${next}"]`)
                    ?.focus(),
            { injector: this.#injector },
        );
    }

    protected update(patch: Partial<Setup>) {
        this.setup.update((all) => ({ ...all, ...patch }));
    }

    protected restart() {
        this.setup.set(EMPTY_SETUP);
        this.go(0);
    }
}
