import { Component, computed, input, signal } from "@angular/core";
import { TEXT } from "#/atoms/text";
import { InvoicesTable } from "#/blocks/settings-02/components/invoices-table";
import { PaymentMethod } from "#/blocks/settings-02/components/payment-method";
import { PlanPicker } from "#/blocks/settings-02/components/plan-picker";
import { UsageCard } from "#/blocks/settings-02/components/usage-card";
import { CURRENT_PLAN, PLANS } from "#/blocks/settings-02/data";
import { cn } from "#/lib/cn";
import { ToastProvider, ToastTemplateSimple } from "#/ui/toast";

// Settings 02 — billing: the usage against the plan as meters, the card on
// file with an edit dialog (a validated form), the plans as cards to choose
// from (the current one marked, a switch confirmed by a toast) and the
// invoices in a table, each downloadable. On the fixtures in `data.ts`.
// Mount it in the app's billing route; it scrolls with the page. Usage
// and payment stack below 48rem, the plans below 42rem.
//
// A component on the consumer's element (`<div fuiSettings02>`), the
// block's root, which is also the toasts' Provider (it renders no element
// of its own); its one input is `class`, the palette channel
// (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

/** The billing page; the host is its column. */
@Component({
    selector: "[fuiBilling]",
    imports: [TEXT, UsageCard, PaymentMethod, PlanPicker, InvoicesTable],
    host: {
        class: "mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 @3xl:p-8",
    },
    template: `
        <header [class]="intro">
            <h1 fuiTextHeading>Billing</h1>
            <p [class]="secondary">
                You are on the {{ current()?.name }} plan, renewed on the 1st of
                every month.
            </p>
        </header>
        <div [class]="pair">
            <div fuiUsageCard></div>
            <div fuiPaymentMethod></div>
        </div>
        <div fuiPlanPicker [(current)]="plan"></div>
        <div fuiInvoicesTable></div>
    `,
})
class Billing {
    protected readonly intro = "flex flex-col gap-1";
    protected readonly secondary = "text-sm text-palette-accent/85";
    protected readonly pair = "grid gap-6 @3xl:grid-cols-2";
    protected readonly plan = signal(CURRENT_PLAN);
    protected readonly current = computed(() =>
        PLANS.find((p) => p.id === this.plan()),
    );
}

@Component({
    selector: "[fuiSettings02]",
    imports: [Billing, ToastTemplateSimple],
    hostDirectives: [ToastProvider],
    host: { "[class]": "classes()" },
    template: `
        <div fuiBilling></div>
        <div fuiToastTemplateSimple></div>
    `,
})
export class Settings02 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "palette-surface @container min-h-full w-full bg-palette-base text-palette-contrast",
            this.userClass(),
        ),
    );
}
