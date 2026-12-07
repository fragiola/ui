import { Component } from "@angular/core";
import { LucideChevronRight } from "@lucide/angular";
import { TEXT } from "#/components/atoms/text";
import { BREADCRUMB } from "#/components/ui/breadcrumb";

// A page header in the default look: the trail above the page's title. The
// links are secondary text and the current page reads in contrast; the
// breadcrumb carries no palette class and takes the floor's. Then a deep
// trail collapsed with an ellipsis, and a custom separator.
@Component({
    selector: "example-breadcrumb",
    imports: [BREADCRUMB, LucideChevronRight, TEXT],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <header class="flex flex-col gap-2">
                <nav fuiBreadcrumbRoot>
                    <ol fuiBreadcrumbList>
                        <li fuiBreadcrumbItem><a fuiBreadcrumbLink href="#">Acme</a></li>
                        <li fuiBreadcrumbSeparator><svg lucideChevronRight></svg></li>
                        <li fuiBreadcrumbItem><a fuiBreadcrumbLink href="#">Settings</a></li>
                        <li fuiBreadcrumbSeparator><svg lucideChevronRight></svg></li>
                        <li fuiBreadcrumbItem><span fuiBreadcrumbPage>Billing</span></li>
                    </ol>
                </nav>
                <h2 fuiTextHeading>Billing</h2>
            </header>

            <!-- the middle of a deep trail, collapsed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">collapsed</span>
                <nav fuiBreadcrumbRoot>
                    <ol fuiBreadcrumbList>
                        <li fuiBreadcrumbItem><a fuiBreadcrumbLink href="#">Acme</a></li>
                        <li fuiBreadcrumbSeparator><svg lucideChevronRight></svg></li>
                        <li fuiBreadcrumbItem><span fuiBreadcrumbEllipsis></span></li>
                        <li fuiBreadcrumbSeparator><svg lucideChevronRight></svg></li>
                        <li fuiBreadcrumbItem><a fuiBreadcrumbLink href="#">Invoices</a></li>
                        <li fuiBreadcrumbSeparator><svg lucideChevronRight></svg></li>
                        <li fuiBreadcrumbItem><span fuiBreadcrumbPage>INV-2041</span></li>
                    </ol>
                </nav>
            </div>

            <!-- the separator is whatever you put in it -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">custom separator</span>
                <nav fuiBreadcrumbRoot>
                    <ol fuiBreadcrumbList>
                        <li fuiBreadcrumbItem><a fuiBreadcrumbLink href="#">Projects</a></li>
                        <li fuiBreadcrumbSeparator><span class="text-palette-accent/85">/</span></li>
                        <li fuiBreadcrumbItem><span fuiBreadcrumbPage>Website redesign</span></li>
                    </ol>
                </nav>
            </div>
        </div>
    `,
})
export default class BreadcrumbExample {}
