import { Component, input } from "@angular/core";
import { AppShell } from "#/blocks/application-shell-01/components/app-shell";
import { PagePlaceholder } from "#/blocks/application-shell-01/components/page-placeholder";
import type { cn } from "#/lib/cn";

// Application Shell 01 — a sidebar that collapses to icons (its trigger,
// the rail or Ctrl/⌘+B), a header with the breadcrumb of the current page,
// the user menu at the foot of the column, and a drawer in its place on a
// narrow page. Choosing a page updates the breadcrumb and the title, which
// takes the focus. Mount it around the app's routes: `AppShell` takes the
// page to draw as a template of the current one (`let-page`).
//
//   <div fuiApplicationShell01></div>
//
// The one input is `class`, the palette channel of the page beside the
// sidebar (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiApplicationShell01]",
    imports: [AppShell, PagePlaceholder],
    host: { class: "contents" },
    template: `
        <div fuiAppShell [class]="userClass()">
            <ng-template let-page><div fuiPagePlaceholder [page]="page"></div></ng-template>
        </div>
    `,
})
export class ApplicationShell01 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
}
