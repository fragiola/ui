import { computed, Directive, input } from "@angular/core";
import { Link as LinkPrimitive } from "@fragiola/primitives-angular/link";
import { LINK_TEXT } from "#/atoms/text";
import { foundation } from "#/families/foundation";
import { cn } from "#/lib/cn";

// Link — a link that knows the two states an app's navigation gives it, in
// Angular (React's: ui/link.tsx): `current` (the page the app is on,
// `aria-current="page"`) and `disabled` (still in the tab order and
// announced, its press navigating nowhere and reaching no handler). The
// element is the consumer's anchor, or its router link:
// `<a fuiLink href="/docs" current>`, `<a fuiLink routerLink="/docs">`.
//
// Primitives-backed: Fragiola Primitives' Link on every base. The look is
// Text.Link's (`LINK_TEXT`); the current page keeps the underline in the
// text's colour and the label weight; a disabled link is the foundation's
// `disabled`.

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Directive({
    selector: "[fuiLink]",
    hostDirectives: [
        { directive: LinkPrimitive, inputs: ["disabled", "current"] },
    ],
    host: { "data-slot": "link", "[class]": "classes()" },
})
export class Link {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    protected readonly classes = computed(() =>
        cn(
            LINK_TEXT,
            foundation.disabled(),
            "data-current:font-medium data-current:decoration-current",
            this.userClass(),
        ),
    );
}
