import { Component } from "@angular/core";
import { Skeleton } from "#/components/ui/skeleton";

// A post card while it loads, in the default look: the skeleton reads the
// floor's soft role, so it takes whatever palette it sits in. Each block is
// sized like the content it stands in for (an avatar, a name, a line of
// text, an image), so nothing jumps when the content arrives.
@Component({
    selector: "example-skeleton",
    imports: [Skeleton],
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <div
                class="flex w-full max-w-sm flex-col gap-4"
                role="status"
                aria-busy="true"
                aria-label="Loading post"
            >
                <div class="flex items-center gap-3">
                    <div fuiSkeleton class="size-10 rounded-full"></div>
                    <div class="flex flex-col gap-2">
                        <div fuiSkeleton class="h-4 w-32"></div>
                        <div fuiSkeleton class="h-3 w-20"></div>
                    </div>
                </div>
                <div fuiSkeleton class="h-40 w-full rounded-lg"></div>
                <div class="flex flex-col gap-2">
                    <div fuiSkeleton class="h-4 w-full"></div>
                    <div fuiSkeleton class="h-4 w-5/6"></div>
                    <div fuiSkeleton class="h-4 w-2/3"></div>
                </div>
            </div>
        </div>
    `,
})
export default class SkeletonExample {}
