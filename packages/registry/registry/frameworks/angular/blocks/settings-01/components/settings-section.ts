import { Component, input } from "@angular/core";
import { TEXT } from "#/atoms/text";
import type { SectionId } from "#/blocks/settings-01/components/section-nav";

let next = 0;

// One section of the settings: its heading (where the nav moves the focus)
// and a sentence, then its cards (the content). The nav finds it by
// `data-section`. The host is the `<section>`.
@Component({
    selector: "[fuiSettingsSection]",
    imports: [TEXT],
    host: {
        "[attr.data-section]": "section()",
        "[attr.aria-labelledby]": "titleId",
        class: "flex scroll-mt-1 flex-col gap-4",
    },
    template: `
        <div [class]="intro">
            <h2 fuiTextHeading [id]="titleId" tabindex="-1" [class]="unringed">{{ heading() }}</h2>
            <p [class]="secondary">{{ description() }}</p>
        </div>
        <ng-content />
    `,
})
export class SettingsSection {
    protected readonly intro = "flex flex-col gap-1";
    protected readonly unringed = "outline-none";
    protected readonly secondary = "text-sm text-palette-accent/85";
    readonly section = input.required<SectionId>();
    readonly heading = input.required<string>();
    readonly description = input.required<string>();
    protected readonly titleId = `settings-section-${next++}`;
}
