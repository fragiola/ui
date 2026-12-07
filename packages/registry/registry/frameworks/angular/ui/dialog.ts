import { NgTemplateOutlet } from "@angular/common";
import { Component, Directive, forwardRef, inject } from "@angular/core";
import { Button } from "@fragiola/primitives-angular/button";
import {
    DialogBackdrop as DialogBackdropPrimitive,
    DialogClose as DialogClosePrimitive,
    DialogDescription as DialogDescriptionPrimitive,
    DialogPopup,
    DialogPortal as DialogPortalPrimitive,
    DialogRoot as DialogRootPrimitive,
    DialogTitle as DialogTitlePrimitive,
    DialogTrigger as DialogTriggerPrimitive,
} from "@fragiola/primitives-angular/dialog";
import { LucideX } from "@lucide/angular";
import { ClickableButton } from "#/atoms/clickable";
import {
    LayerBackdropPart,
    LayerBodyPart,
    LayerClosePart,
    LayerContentPart,
    LayerDescriptionPart,
    LayerFooterPart,
    LayerHeaderPart,
    LayerPortalPart,
    LayerTitlePart,
    layerTemplates,
} from "#/families/layer/parts";

// Dialog — a modal layer over the page, in Angular (React's:
// ui/dialog.tsx). Its parts are the layer family's (families/layer/parts.ts)
// over Fragiola Primitives' Dialog; Root, Trigger, Portal and Content are its
// own.
//
//   <ng-container fuiDialogRoot>                   renders no element
//     <button fuiDialogTrigger fuiClickableButton variant="outline">Edit</button>
//     <ng-template fuiDialogPortal>                created when the dialog opens
//       <div fuiDialogBackdrop></div>
//       <div fuiDialogContent>                     the centring wrapper; the popup is inside
//         <div fuiDialogHeader>
//           <h2 fuiDialogTitle>Edit profile</h2>
//           <p fuiDialogDescription>…</p>
//         </div>
//         <div fuiDialogBody>…</div>
//         <div fuiDialogFooter>
//           <button fuiDialogClose variant="outline" size="md">Cancel</button>
//         </div>
//       </div>
//     </ng-template>
//   </ng-container>

const templates = layerTemplates("dialog");

const ROOT_INPUTS = [
    "open",
    "defaultOpen",
    "handle",
    "triggerId",
    "defaultTriggerId",
];
const ROOT_OUTPUTS = ["openChange", "openChangeDetails", "openChangeComplete"];

/** Root — holds the dialog's state (`[(open)]`, `handle`). It renders no element. */
@Directive({
    selector: "[fuiDialogRoot]",
    hostDirectives: [
        {
            directive: DialogRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: { "data-slot": "dialog" },
})
export class DialogRoot {}

/** Trigger — the consumer's button (`fuiClickableButton` beside it for the look). */
@Directive({
    selector: "[fuiDialogTrigger]",
    hostDirectives: [
        {
            directive: DialogTriggerPrimitive,
            inputs: ["disabled", "handle", "payload", "id"],
        },
    ],
    host: { "data-slot": "dialog-trigger" },
})
export class DialogTrigger {}

/** The portal and its wrapper around a Portal's template. */
@Component({
    selector: "fui-dialog-portal-frame",
    imports: [DialogPortalPrimitive, NgTemplateOutlet],
    host: { class: "contents" },
    template: templates.portal,
})
class DialogPortalFrame {
    protected readonly portal = inject(LayerPortalPart);
}

/** Portal — renders the layer in `document.body` (or `container`) while it is open. */
@Directive({
    selector: "[fuiDialogPortal]",
    providers: [
        {
            provide: LayerPortalPart,
            useExisting: forwardRef(() => DialogPortal),
        },
    ],
})
export class DialogPortal extends LayerPortalPart {
    readonly marks = { "data-slot": "dialog-portal" };
    protected readonly frame = DialogPortalFrame;
}

@Directive({
    selector: "[fuiDialogBackdrop]",
    hostDirectives: [
        { directive: DialogBackdropPrimitive, inputs: ["forceRender"] },
    ],
})
export class DialogBackdrop extends LayerBackdropPart {}

/**
 * Content — the popup, centred in the viewport and scrolling with it when
 * taller. The consumer's element is the centring wrapper; the popup (with
 * the consumer's `class`) and its close affordance are inside it.
 */
@Component({
    selector: "[fuiDialogContent]",
    imports: [DialogPopup, DialogClosePrimitive, ClickableButton, LucideX],
    host: {
        class: "fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4",
    },
    template: templates.content,
})
export class DialogContent extends LayerContentPart {
    protected override readonly marks = { "data-slot": "dialog-content" };
    protected override readonly extra = "relative w-full max-w-lg";
}

@Directive({ selector: "[fuiDialogHeader]" })
export class DialogHeader extends LayerHeaderPart {}

@Directive({ selector: "[fuiDialogBody]" })
export class DialogBody extends LayerBodyPart {}

@Directive({ selector: "[fuiDialogFooter]" })
export class DialogFooter extends LayerFooterPart {}

@Directive({
    selector: "[fuiDialogTitle]",
    hostDirectives: [{ directive: DialogTitlePrimitive, inputs: ["id"] }],
})
export class DialogTitle extends LayerTitlePart {}

@Directive({
    selector: "[fuiDialogDescription]",
    hostDirectives: [{ directive: DialogDescriptionPrimitive, inputs: ["id"] }],
})
export class DialogDescription extends LayerDescriptionPart {}

@Directive({
    selector: "[fuiDialogClose]",
    hostDirectives: [
        DialogClosePrimitive,
        { directive: Button, inputs: ["focusableWhenDisabled", "type"] },
    ],
})
export class DialogClose extends LayerClosePart {}

/** Dialog's directives and components, for a component's `imports`. */
export const DIALOG = [
    DialogRoot,
    DialogTrigger,
    DialogPortal,
    DialogBackdrop,
    DialogContent,
    DialogHeader,
    DialogBody,
    DialogFooter,
    DialogTitle,
    DialogDescription,
    DialogClose,
] as const;
