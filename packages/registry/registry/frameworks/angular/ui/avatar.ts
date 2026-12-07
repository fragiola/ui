import { Component, computed, Directive, input, output } from "@angular/core";
import {
    AvatarFallback as AvatarFallbackPrimitive,
    type AvatarImageCrossOrigin,
    AvatarImage as AvatarImagePrimitive,
    AvatarRoot as AvatarRootPrimitive,
} from "@fragiola/primitives-angular/avatar";
import { cn } from "#/lib/cn";

// Avatar — a profile picture with a fallback, in Angular (React's:
// ui/avatar.tsx). Fragiola Primitives' Avatar holds the loading status
// (idle → loading → loaded → error). No family, no new style — just palette
// roles and layout. The size is the consumer's class (`size-10` by
// default). The image fades in on load; the fallback shows until it has
// loaded.
//
//   <span fuiAvatarRoot class="size-12">
//     <span fuiAvatarImage [src]="photo" alt="Ada Lovelace"></span>   the `img` is rendered inside, once loaded
//     <span fuiAvatarFallback>AL</span>                               the fallback is rendered inside, until then
//   </span>
//
// Fragiola Primitives' Image and Fallback are structural (each renders its
// element only in its state), so the consumer's element holds them: the
// `img` and the fallback's `span` are rendered inside it, with the
// consumer's `class`.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiAvatarRoot]",
    hostDirectives: [AvatarRootPrimitive],
    host: { "data-slot": "avatar", "[class]": "classes()" },
})
export class AvatarRoot {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "relative flex size-10 shrink-0 overflow-hidden rounded-full",
            this.userClass(),
        ),
    );
}

/** Image — the picture, rendered once it has loaded; it fills the root. */
@Component({
    selector: "[fuiAvatarImage]",
    imports: [AvatarImagePrimitive],
    host: { class: "contents" },
    template: `<ng-template
        [avatarImage]="src()"
        [avatarImageSrcSet]="srcSet()"
        [avatarImageSizes]="sizes()"
        [avatarImageCrossOrigin]="crossOrigin()"
        [avatarImageReferrerPolicy]="referrerPolicy()"
        (loadingStatusChange)="loadingStatusChange.emit($event)"
        ><img data-slot="avatar-image" [attr.alt]="alt()" [class]="classes()"
    /></ng-template>`,
})
export class AvatarImage {
    readonly src = input<string>();
    readonly srcSet = input<string>();
    readonly sizes = input<string>();
    readonly crossOrigin = input<AvatarImageCrossOrigin>();
    readonly referrerPolicy = input<string>();
    readonly alt = input<string>();
    /** Each new status but `idle`. */
    readonly loadingStatusChange = output<"loading" | "loaded" | "error">();
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "aspect-square size-full object-cover",
            "transition-opacity duration-150 data-starting-style:opacity-0",
            this.userClass(),
        ),
    );
}

/** Fallback — centred text on the soft role, while the image has not loaded (`delay` in ms). */
@Component({
    selector: "[fuiAvatarFallback]",
    imports: [AvatarFallbackPrimitive],
    host: { class: "contents" },
    template: `<span *avatarFallback="delay()" data-slot="avatar-fallback" [class]="classes()"><ng-content /></span>`,
})
export class AvatarFallback {
    readonly delay = input<number | undefined>(undefined);
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            "absolute inset-0 flex size-full items-center justify-center rounded-full bg-palette-soft text-sm font-medium text-palette-contrast",
            this.userClass(),
        ),
    );
}

/** Avatar's directives and components, for a component's `imports`. */
export const AVATAR = [AvatarRoot, AvatarImage, AvatarFallback] as const;
