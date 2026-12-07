import { Component, input, output } from "@angular/core";
import {
    LucideBell,
    LucideDynamicIcon,
    LucideShieldCheck,
    LucideTriangleAlert,
    LucideUser,
} from "@lucide/angular";
import { menu } from "#/families/menu";

export const SECTIONS = [
    { id: "profile", label: "Profile", icon: LucideUser },
    { id: "notifications", label: "Notifications", icon: LucideBell },
    { id: "security", label: "Security", icon: LucideShieldCheck },
    { id: "danger", label: "Danger zone", icon: LucideTriangleAlert },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];

// The sections, the one in view marked current. A press scrolls to its
// section (`(select)`). A column beside the sections from 48rem, a row that
// wraps above them below. The host is the `<nav>`.
@Component({
    selector: "[fuiSectionNav]",
    imports: [LucideDynamicIcon],
    host: { "aria-label": "Settings sections" },
    template: `
        <ul [class]="list">
            @for (section of sections; track section.id) {
                <li>
                    <button
                        type="button"
                        [attr.aria-current]="section.id === current() || null"
                        [class]="item"
                        (click)="select.emit(section.id)"
                    >
                        <svg [lucideIcon]="section.icon" aria-hidden="true"></svg>
                        {{ section.label }}
                    </button>
                </li>
            }
        </ul>
    `,
})
export class SectionNav {
    protected readonly list = "flex flex-wrap gap-1 @3xl:flex-col @3xl:gap-0.5";
    readonly current = input.required<SectionId>();
    readonly select = output<SectionId>();
    protected readonly sections = SECTIONS;
    // The registry's navigation row; as wide as its label while the
    // sections are a wrapping row.
    protected readonly item = menu.navItem({ class: "w-auto @3xl:w-full" });
}
