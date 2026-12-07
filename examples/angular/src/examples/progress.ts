import { Component } from "@angular/core";
import { PROGRESS } from "#/components/ui/progress";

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

const UPLOADS = [
    { name: "quarterly-report.pdf", value: 100 },
    { name: "team-photo.jpg", value: 64 },
    { name: "recording.mp4", value: 12 },
] as const;

// An upload list in the default look: the fill is the palette's ring, the
// "on" colour, so with no palette class it is the floor's dark neutral.
// Then the indeterminate state ([value]="null"), for work whose length is
// unknown, and last the same bar in each chromatic palette: the colour is
// the palette class on the Root, there is no colour variant.
@Component({
    selector: "example-progress",
    imports: [PROGRESS],
    host: { class: "contents" },
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div class="flex max-w-sm flex-col gap-4">
                @for (upload of uploads; track upload.name) {
                    <div fuiProgressRoot [value]="upload.value">
                        <div class="flex items-center justify-between">
                            <span fuiProgressLabel>{{ upload.name }}</span>
                            <span fuiProgressValue></span>
                        </div>
                        <div fuiProgressTrack>
                            <div fuiProgressIndicator></div>
                        </div>
                    </div>
                }
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">indeterminate</span>
                <div fuiProgressRoot [value]="null" class="max-w-sm">
                    <span fuiProgressLabel>Connecting…</span>
                    <div fuiProgressTrack>
                        <div fuiProgressIndicator></div>
                    </div>
                </div>
            </div>

            <!-- the same bar, only its palette-* class changed -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">palettes</span>
                <div class="flex flex-wrap items-center gap-4">
                    @for (palette of chromatic; track palette) {
                        <div
                            fuiProgressRoot
                            [value]="65"
                            [attr.aria-label]="palette"
                            [class]="'palette-' + palette + ' w-20'"
                        >
                            <div fuiProgressTrack>
                                <div fuiProgressIndicator></div>
                            </div>
                        </div>
                    }
                </div>
            </div>
        </div>
    `,
})
export default class ProgressExample {
    protected readonly chromatic = CHROMATIC;
    protected readonly uploads = UPLOADS;
}
