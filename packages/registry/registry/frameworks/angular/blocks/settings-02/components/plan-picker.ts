import {
    Component,
    computed,
    ElementRef,
    model,
    type OnInit,
    signal,
    viewChild,
} from "@angular/core";
import { LucideCheck, LucideCircleCheck } from "@lucide/angular";
import { Badge } from "#/atoms/badge";
import { CLICKABLE } from "#/atoms/clickable";
import { changePlan, money, PLANS } from "#/blocks/settings-02/data";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";
import { CARD, CardRoot } from "#/ui/card";
import { RADIO, RadioGroup } from "#/ui/radio";
import { Spinner } from "#/ui/spinner";
import { injectToastManager, type ToastData } from "#/ui/toast";

// A plan card is a label around its radio: a press anywhere on it chooses
// the plan, the arrows move between them, and the chosen one takes the
// `ring` border.
const card = cn(
    foundation.panel(),
    "flex cursor-pointer flex-col gap-3 p-4 transition-colors duration-150 has-data-checked:border-palette-ring",
);

let next = 0;

// The plans, one radio card each with its price and what it includes, the
// current one badged. Choosing another brings up the switch, which waits on
// `changePlan`, makes it the current plan (`[(current)]`) and ends in a
// toast. The host is the card (`<div fuiPlanPicker>`).
@Component({
    selector: "[fuiPlanPicker]",
    imports: [LucideCheck, Badge, CLICKABLE, CARD, RADIO, RadioGroup, Spinner],
    hostDirectives: [CardRoot],
    template: `
        <div fuiCardHeader>
            <h2 fuiCardTitle [id]="id + '-title'">Plan</h2>
            <p fuiCardDescription>Change it at any time; the difference is prorated.</p>
        </div>
        <div #box fuiCardContent>
            <div
                fuiRadioGroup
                [attr.aria-labelledby]="id + '-title'"
                [value]="chosen()"
                (valueChange)="chosen.set(String($event))"
                [class]="grid"
            >
                @for (plan of plans; track plan.id) {
                    <label [attr.for]="id + '-' + plan.id" [class]="card">
                        <span [class]="top">
                            <span [class]="name">
                                <button fuiRadioRoot [id]="id + '-' + plan.id" [value]="plan.id">
                                    <span fuiRadioIndicator></span>
                                </button>
                                {{ plan.name }}
                            </span>
                            @if (plan.id === current()) {
                                <span fuiBadge variant="soft">Current</span>
                            }
                        </span>
                        <span [class]="price">
                            {{ money(plan.price) }}<span [class]="period">{{ " " }}a month</span>
                        </span>
                        <span [class]="secondary">{{ plan.description }}</span>
                        <ul [class]="features">
                            @for (feature of plan.features; track feature) {
                                <li [class]="featureItem">
                                    <svg lucideCheck aria-hidden="true" [class]="check"></svg>
                                    {{ feature }}
                                </li>
                            }
                        </ul>
                    </label>
                }
            </div>
        </div>
        @if (chosen() !== current() && next(); as plan) {
            <div fuiCardFooter [class]="actions">
                <button fuiClickableButton variant="outline" [disabled]="pending()" (click)="keep()">Keep current plan</button>
                <button fuiClickableButton [class]="primary" [disabled]="pending()" (click)="confirm()">
                    @if (pending()) {
                        <svg fuiSpinner aria-hidden="true"></svg>
                    }
                    {{ pending() ? "Switching…" : "Switch to " + plan.name }}
                </button>
            </div>
        }
    `,
})
export class PlanPicker implements OnInit {
    protected readonly grid = "grid gap-4 @2xl:grid-cols-3";
    protected readonly top = "flex items-center justify-between gap-2";
    protected readonly name = "flex items-center gap-2 font-medium";
    protected readonly price = "text-2xl font-semibold";
    protected readonly period = "text-sm font-normal text-palette-accent/85";
    protected readonly secondary = "text-sm text-palette-accent/85";
    protected readonly features = "flex flex-col gap-1.5 text-sm";
    protected readonly featureItem = "flex items-center gap-2";
    protected readonly check = "size-icon-sm shrink-0";
    protected readonly actions = "flex-wrap justify-end";
    protected readonly primary = "palette-neutral";
    /** The current plan; a confirmed switch writes it (`[(current)]`). */
    readonly current = model.required<string>();
    private readonly toasts = injectToastManager<ToastData>();
    // The switch's buttons leave with the decision: the focus goes back to
    // the plan that is now chosen.
    private readonly plansBox = viewChild.required("box", { read: ElementRef });
    protected readonly id = `plan-picker-${next++}`;
    protected readonly plans = PLANS;
    protected readonly card = card;
    protected readonly money = money;
    protected readonly String = String;
    protected readonly chosen = signal("");
    protected readonly pending = signal(false);
    protected readonly next = computed(() =>
        PLANS.find((plan) => plan.id === this.chosen()),
    );

    ngOnInit() {
        this.chosen.set(this.current());
    }

    private focusChosen() {
        requestAnimationFrame(() =>
            (this.plansBox().nativeElement as HTMLElement)
                .querySelector<HTMLElement>(
                    '[role="radio"][aria-checked="true"]',
                )
                ?.focus(),
        );
    }

    protected keep() {
        this.chosen.set(this.current());
        this.focusChosen();
    }

    protected async confirm() {
        const next = this.next();
        if (!next) return;
        this.pending.set(true);
        await changePlan(next.id);
        this.pending.set(false);
        this.current.set(next.id);
        this.focusChosen();
        this.toasts.add({
            title: "Plan changed",
            description: `You are now on ${next.name}, ${money(next.price)} a month.`,
            data: { icon: LucideCircleCheck, palette: "palette-green" },
        });
    }
}
