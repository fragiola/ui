import { Component, signal } from "@angular/core";
import { Input } from "#/components/atoms/fields";
import { FIELD } from "#/components/ui/field";
import { STEPS } from "#/components/ui/steps";

// A workspace setup in three steps, linear: the next step opens only once
// the current one is valid (a workspace name). The list shows each step
// complete, current or to come; Back and Next move, and the steps already
// reached can be pressed. Then the same steps vertical.
@Component({
    selector: "example-steps",
    imports: [FIELD, Input, STEPS],
    host: { class: "contents" },
    template: `
        <ng-template #workspace>
            <div fuiFieldRoot class="max-w-xs">
                <label fuiFieldLabel>Workspace name</label>
                <div fuiFieldRow>
                    <div fuiFieldBody>
                        <input fuiInput [(value)]="name" placeholder="Acme" />
                    </div>
                </div>
            </div>
        </ng-template>
        <ng-template #team>
            <p class="text-sm text-palette-accent/85">Invite your team by email, or skip and do it later.</p>
        </ng-template>
        <ng-template #plan>
            <p class="text-sm text-palette-accent/85">Start on the free plan; upgrade at any time.</p>
        </ng-template>
        <ng-template #completed>
            <p class="text-sm">All set: {{ name() || "your workspace" }} is ready.</p>
        </ng-template>

        <div class="palette-surface flex w-full flex-col gap-10 bg-palette-base text-palette-contrast">
            <div
                fuiStepsTemplateSimple
                ariaLabel="Workspace setup"
                [steps]="[
                    { title: 'Workspace', description: 'Name it', content: workspace },
                    { title: 'Team', description: 'Invite people', content: team },
                    { title: 'Plan', description: 'Choose a plan', content: plan },
                ]"
                [linear]="true"
                [isStepValid]="isStepValid"
                [completed]="completed"
            ></div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">vertical</span>
                <div fuiStepsRoot [count]="3" [defaultStep]="1" orientation="vertical">
                    <ol fuiStepsList aria-label="Order">
                        @for (title of order; track title; let index = $index) {
                            <li fuiStepsItem [index]="index">
                                <button fuiStepsTrigger>
                                    <span fuiStepsIndicator></span>
                                    <span fuiStepsText>
                                        <span fuiStepsTitle>{{ title }}</span>
                                    </span>
                                </button>
                                @if (index < 2) {
                                    <div fuiStepsSeparator></div>
                                }
                            </li>
                        }
                    </ol>
                </div>
            </div>
        </div>
    `,
})
export default class StepsExample {
    protected readonly name = signal("");
    protected readonly order = ["Ordered", "Shipped", "Delivered"];
    protected readonly isStepValid = (index: number) =>
        index !== 0 || this.name().trim() !== "";
}
