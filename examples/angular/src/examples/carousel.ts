import { NgTemplateOutlet } from "@angular/common";
import { Component } from "@angular/core";
import { CAROUSEL } from "#/components/ui/carousel";

// A featured-projects carousel: one slide a page, Previous and Next on the
// slides' edges, the dots under them, and a rotation that stops when the
// focus enters it (the button first, as the APG asks). Swipe, a trackpad or
// a mouse drag scroll it too. Then two slides a page; switch to RTL and the
// first slide starts on the right.
const PROJECTS = [
    { title: "Field notes", note: "A journal app for researchers." },
    { title: "Night trains", note: "Europe's sleeper routes, mapped." },
    { title: "Salt and stone", note: "A cookbook from the coast." },
    { title: "Open water", note: "Swim spots and their tides." },
];

@Component({
    selector: "example-carousel",
    imports: [CAROUSEL, NgTemplateOutlet],
    host: { class: "contents" },
    template: `
        <ng-template #slide let-project>
            <div class="flex aspect-video flex-col justify-end gap-1 rounded-lg border border-palette-line bg-palette-line/40 p-5">
                <span class="text-lg font-semibold">{{ project.title }}</span>
                <span class="text-sm text-palette-accent/85">{{ project.note }}</span>
            </div>
        </ng-template>

        <div class="palette-surface flex w-full flex-col gap-10 bg-palette-base text-palette-contrast">
            <div
                fuiCarouselRoot
                [slideCount]="projects.length"
                aria-label="Featured projects"
                defaultPlaying
                class="max-w-xl"
            >
                <div fuiCarouselViewport>
                    <div fuiCarouselItemGroup>
                        @for (project of projects; track project.title; let index = $index) {
                            <div
                                fuiCarouselItem
                                [index]="index"
                                [attr.aria-label]="index + 1 + ' of ' + projects.length"
                            >
                                <ng-container *ngTemplateOutlet="slide; context: { $implicit: project }" />
                            </div>
                        }
                    </div>
                    <button fuiCarouselPrevTrigger></button>
                    <button fuiCarouselNextTrigger></button>
                </div>
                <div class="flex items-center justify-center gap-2">
                    <button fuiCarouselAutoplayTrigger></button>
                    <div fuiCarouselIndicatorGroup aria-label="Choose slide to display">
                        @for (project of projects; track project.title; let index = $index) {
                            <button fuiCarouselIndicator [index]="index" [attr.aria-label]="'Slide ' + (index + 1)"></button>
                        }
                    </div>
                </div>
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">two slides a page</span>
                <div
                    fuiCarouselRoot
                    [slideCount]="projects.length"
                    [slidesPerPage]="2"
                    spacing="12px"
                    aria-label="Projects"
                    class="max-w-xl"
                >
                    <div fuiCarouselViewport>
                        <div fuiCarouselItemGroup>
                            @for (project of projects; track project.title; let index = $index) {
                                <div
                                    fuiCarouselItem
                                    [index]="index"
                                    [attr.aria-label]="index + 1 + ' of ' + projects.length"
                                >
                                    <ng-container *ngTemplateOutlet="slide; context: { $implicit: project }" />
                                </div>
                            }
                        </div>
                        <button fuiCarouselPrevTrigger></button>
                        <button fuiCarouselNextTrigger></button>
                    </div>
                </div>
            </div>
        </div>
    `,
})
export default class CarouselExample {
    protected readonly projects = PROJECTS;
}
