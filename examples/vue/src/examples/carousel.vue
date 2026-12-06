<script setup lang="ts">
import { Carousel } from "#/components/ui/carousel";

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
</script>

<template>
    <div class="palette-surface flex w-full flex-col gap-10 bg-palette-base text-palette-contrast">
        <Carousel.Root
            :slide-count="PROJECTS.length"
            aria-label="Featured projects"
            default-playing
            class="max-w-xl"
        >
            <Carousel.Viewport>
                <Carousel.ItemGroup>
                    <Carousel.Item
                        v-for="(project, index) in PROJECTS"
                        :key="project.title"
                        :index="index"
                        :aria-label="`${index + 1} of ${PROJECTS.length}`"
                    >
                        <div class="flex aspect-video flex-col justify-end gap-1 rounded-lg border border-palette-line bg-palette-line/40 p-5">
                            <span class="text-lg font-semibold">{{ project.title }}</span>
                            <span class="text-sm text-palette-accent/85">{{ project.note }}</span>
                        </div>
                    </Carousel.Item>
                </Carousel.ItemGroup>
                <Carousel.PrevTrigger />
                <Carousel.NextTrigger />
            </Carousel.Viewport>
            <div class="flex items-center justify-center gap-2">
                <Carousel.AutoplayTrigger />
                <Carousel.IndicatorGroup aria-label="Choose slide to display">
                    <Carousel.Indicator
                        v-for="(project, index) in PROJECTS"
                        :key="project.title"
                        :index="index"
                        :aria-label="`Slide ${index + 1}`"
                    />
                </Carousel.IndicatorGroup>
            </div>
        </Carousel.Root>

        <div class="flex flex-col gap-2">
            <span class="font-mono text-xs text-palette-accent/85">two slides a page</span>
            <Carousel.Root
                :slide-count="PROJECTS.length"
                :slides-per-page="2"
                spacing="12px"
                aria-label="Projects"
                class="max-w-xl"
            >
                <Carousel.Viewport>
                    <Carousel.ItemGroup>
                        <Carousel.Item
                            v-for="(project, index) in PROJECTS"
                            :key="project.title"
                            :index="index"
                            :aria-label="`${index + 1} of ${PROJECTS.length}`"
                        >
                            <div class="flex aspect-video flex-col justify-end gap-1 rounded-lg border border-palette-line bg-palette-line/40 p-5">
                                <span class="text-lg font-semibold">{{ project.title }}</span>
                                <span class="text-sm text-palette-accent/85">{{ project.note }}</span>
                            </div>
                        </Carousel.Item>
                    </Carousel.ItemGroup>
                    <Carousel.PrevTrigger />
                    <Carousel.NextTrigger />
                </Carousel.Viewport>
            </Carousel.Root>
        </div>
    </div>
</template>
