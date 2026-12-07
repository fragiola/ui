import { Component } from "@angular/core";
import {
    LucideBell,
    LucideCheck,
    LucideLock,
    LucideShieldCheck,
    LucideUsers,
} from "@lucide/angular";
import { FeaturedIcon } from "#/components/ui/featured-icon";

// The chromatic palettes. Literal here because examples are published source
// (the code panel shows this file verbatim, with a copy button).
const CHROMATIC = [
    "blue",
    "purple",
    "green",
    "orange",
    "rose",
    "danger",
] as const;

const FEATURES = [
    {
        icon: "users",
        title: "Shared workspaces",
        text: "Invite your team and work on the same projects.",
    },
    {
        icon: "lock",
        title: "Single sign-on",
        text: "Members sign in with your identity provider.",
    },
    {
        icon: "bell",
        title: "Activity alerts",
        text: "Hear about changes as soon as they happen.",
    },
] as const;

// A plan's feature list, in the default look: each feature led by a
// featured icon, a circle in the floor's soft tint with the icon in its
// accent. It is decorative (the text says what it means). Then a larger one
// set by a class, and last the same icon in each chromatic palette: the
// colour is the palette class on the icon, there is no colour variant.
@Component({
    selector: "example-featured-icon",
    imports: [
        FeaturedIcon,
        LucideBell,
        LucideCheck,
        LucideLock,
        LucideShieldCheck,
        LucideUsers,
    ],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <ul class="flex max-w-md flex-col gap-4">
                @for (feature of features; track feature.title) {
                    <li class="flex gap-3">
                        <span fuiFeaturedIcon>
                            @switch (feature.icon) {
                                @case ("users") { <svg lucideUsers></svg> }
                                @case ("lock") { <svg lucideLock></svg> }
                                @case ("bell") { <svg lucideBell></svg> }
                            }
                        </span>
                        <div class="flex flex-col gap-0.5 text-sm">
                            <span class="font-medium">{{ feature.title }}</span>
                            <span class="text-palette-accent/85">{{ feature.text }}</span>
                        </div>
                    </li>
                }
            </ul>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">size-14</span>
                <div class="flex flex-wrap items-center gap-2">
                    <span fuiFeaturedIcon class="size-14">
                        <svg lucideShieldCheck></svg>
                    </span>
                </div>
            </div>

            <!-- the same icon, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-center gap-2">
                    @for (palette of chromatic; track palette) {
                        <span fuiFeaturedIcon role="img" [aria-label]="palette" [class]="'palette-' + palette">
                            <svg lucideCheck></svg>
                        </span>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class FeaturedIconExample {
    protected readonly chromatic = CHROMATIC;
    protected readonly features = FEATURES;
}
