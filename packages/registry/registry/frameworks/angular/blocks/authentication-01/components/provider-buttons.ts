import { Component, output } from "@angular/core";
import { LucideDynamicIcon } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { PROVIDERS } from "#/blocks/authentication-01/data";
import { Separator } from "#/ui/separator";

// The other ways in, under a rule that says so: one outline button per
// provider, stacked on a phone and side by side from `sm`. A press emits
// `select` with the provider's label (React's `onSelect`).
@Component({
    selector: "[fuiProviderButtons]",
    imports: [CLICKABLE, LucideDynamicIcon, Separator],
    host: { class: "flex flex-col gap-4" },
    template: `
        <div [class]="rule">
            <div fuiSeparator></div>
            <span [class]="ruleLabel">Or continue with</span>
            <div fuiSeparator></div>
        </div>
        <div [class]="buttons">
            @for (provider of providers; track provider.id) {
                <button fuiClickableButton type="button" variant="outline" (click)="select.emit(provider.label)"><svg [lucideIcon]="provider.icon" aria-hidden="true"></svg>{{ provider.label }}</button>
            }
        </div>
    `,
})
export class ProviderButtons {
    readonly select = output<string>();
    protected readonly providers = PROVIDERS;
    protected readonly rule =
        "grid grid-cols-[1fr_auto_1fr] items-center gap-3";
    protected readonly ruleLabel = "text-xs text-palette-accent/85";
    protected readonly buttons = "grid gap-2 sm:grid-cols-2";
}
