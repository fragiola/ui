import { Component, computed, input, output } from "@angular/core";
import { LucidePartyPopper } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { TEXT } from "#/atoms/text";
import { DOMAIN, PLANS, type Setup } from "#/blocks/onboarding-01/data";
import { FeaturedIcon } from "#/ui/featured-icon";

// The done view: what was set up (the name, the URL, the team's size, who
// was invited and the plan), and a way to start over. The wizard moves the
// focus to its heading. The host is the column (`<div fuiDoneView>`).
@Component({
    selector: "[fuiDoneView]",
    imports: [CLICKABLE, TEXT, FeaturedIcon, LucidePartyPopper],
    host: { class: "flex flex-col items-center gap-4 text-center" },
    template: `
        <span fuiFeaturedIcon [class]="mark">
            <svg lucidePartyPopper></svg>
        </span>
        <div [class]="titles">
            <h2 fuiTextHeading data-step-heading="3" tabindex="-1" [class]="heading">{{ setup().name }} is ready</h2>
            <p [class]="lead">
                {{
                    setup().invites.length === 0
                        ? "Invite your team from the workspace's settings."
                        : "Your invitations are on their way."
                }}
            </p>
        </div>
        <dl [class]="summary">
            @for (row of rows(); track row[0]) {
                <div [class]="entry">
                    <dt [class]="term">{{ row[0] }}</dt>
                    <dd [class]="value">{{ row[1] }}</dd>
                </div>
            }
        </dl>
        <button fuiClickableButton variant="outline" (click)="restart.emit()">Set up another workspace</button>
    `,
})
export class DoneView {
    protected readonly mark = "palette-green size-12";
    protected readonly titles = "flex flex-col gap-1";
    protected readonly heading = "outline-none";
    protected readonly lead = "text-sm text-palette-accent/85";
    protected readonly summary =
        "grid w-full max-w-sm grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-start text-sm";
    protected readonly entry = "contents";
    protected readonly term = "text-palette-accent/85";
    protected readonly value = "min-w-0 break-words font-medium";
    readonly setup = input.required<Setup>();
    readonly restart = output<void>();

    protected readonly rows = computed<[string, string][]>(() => {
        const setup = this.setup();
        const plan = PLANS.find((p) => p.id === setup.plan);
        return [
            ["Name", setup.name],
            ["URL", `${DOMAIN}${setup.slug}`],
            ["Team size", setup.size ?? ""],
            [
                "Invited",
                setup.invites.length === 0
                    ? "No one yet"
                    : `${setup.invites.length} as ${setup.role}`,
            ],
            ["Plan", plan ? `${plan.name}, ${plan.price}` : ""],
        ];
    });
}
