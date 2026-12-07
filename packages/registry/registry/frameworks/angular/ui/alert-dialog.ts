import { NgTemplateOutlet } from "@angular/common";
import {
    booleanAttribute,
    Component,
    Directive,
    forwardRef,
    inject,
    input,
} from "@angular/core";
import {
    AlertDialogBackdrop as AlertDialogBackdropPrimitive,
    AlertDialogClose as AlertDialogClosePrimitive,
    AlertDialogDescription as AlertDialogDescriptionPrimitive,
    AlertDialogPopup,
    AlertDialogPortal as AlertDialogPortalPrimitive,
    AlertDialogRoot as AlertDialogRootPrimitive,
    AlertDialogTitle as AlertDialogTitlePrimitive,
    AlertDialogTrigger as AlertDialogTriggerPrimitive,
} from "@fragiola/primitives-angular/alert-dialog";
import { Button } from "@fragiola/primitives-angular/button";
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

// Alert Dialog — a modal confirmation, in Angular (React's:
// ui/alert-dialog.tsx). It declares only what differs from Dialog: the
// primitive namespace (AlertDialog), no close affordance (an alert dialog is
// dismissed by an explicit action, not a corner X), and the action/cancel
// pair, which is Clickable.Button in the footer, not a new part. Every other
// part is the layer family's (families/layer/parts.ts). A destructive
// confirmation is `class="palette-danger"` on the action, never a prop.
//
//   <ng-container fuiAlertDialogRoot>              renders no element
//     <button fuiAlertDialogTrigger fuiClickableButton variant="outline">Delete</button>
//     <ng-template fuiAlertDialogPortal>           created when the dialog opens
//       <div fuiAlertDialogBackdrop></div>
//       <div fuiAlertDialogContent>                the centring wrapper; the popup is inside
//         <div fuiAlertDialogHeader>
//           <h2 fuiAlertDialogTitle>Delete project?</h2>
//           <p fuiAlertDialogDescription>…</p>
//         </div>
//         <div fuiAlertDialogFooter>
//           <button fuiAlertDialogClose variant="outline" size="md">Cancel</button>
//           <button fuiAlertDialogClose variant="solid" size="md" class="palette-danger">Delete</button>
//         </div>
//       </div>
//     </ng-template>
//   </ng-container>

const templates = layerTemplates("alertDialog");

const ROOT_INPUTS = [
    "open",
    "defaultOpen",
    "handle",
    "triggerId",
    "defaultTriggerId",
];
const ROOT_OUTPUTS = ["openChange", "openChangeDetails", "openChangeComplete"];

/** Root — holds the alert dialog's state (`[(open)]`, `handle`). It renders no element. */
@Directive({
    selector: "[fuiAlertDialogRoot]",
    hostDirectives: [
        {
            directive: AlertDialogRootPrimitive,
            inputs: ROOT_INPUTS,
            outputs: ROOT_OUTPUTS,
        },
    ],
    host: { "data-slot": "alert-dialog" },
})
export class AlertDialogRoot {}

/** Trigger — the consumer's button (`fuiClickableButton` beside it for the look). */
@Directive({
    selector: "[fuiAlertDialogTrigger]",
    hostDirectives: [
        {
            directive: AlertDialogTriggerPrimitive,
            inputs: ["disabled", "handle", "payload", "id"],
        },
    ],
    host: { "data-slot": "alert-dialog-trigger" },
})
export class AlertDialogTrigger {}

/** The portal and its wrapper around a Portal's template. */
@Component({
    selector: "fui-alert-dialog-portal-frame",
    imports: [AlertDialogPortalPrimitive, NgTemplateOutlet],
    host: { class: "contents" },
    template: templates.portal,
})
class AlertDialogPortalFrame {
    protected readonly portal = inject(LayerPortalPart);
}

/** Portal — renders the layer in `document.body` (or `container`) while it is open. */
@Directive({
    selector: "[fuiAlertDialogPortal]",
    providers: [
        {
            provide: LayerPortalPart,
            useExisting: forwardRef(() => AlertDialogPortal),
        },
    ],
})
export class AlertDialogPortal extends LayerPortalPart {
    readonly marks = { "data-slot": "alert-dialog-portal" };
    protected readonly frame = AlertDialogPortalFrame;
}

@Directive({
    selector: "[fuiAlertDialogBackdrop]",
    hostDirectives: [
        { directive: AlertDialogBackdropPrimitive, inputs: ["forceRender"] },
    ],
})
export class AlertDialogBackdrop extends LayerBackdropPart {}

/**
 * Content — the popup, centred in the viewport and scrolling with it when
 * taller, with no close affordance: an alert dialog is dismissed by an
 * explicit action, not a corner X (`showClose` turns it back on). The
 * consumer's element is the centring wrapper; the popup is inside it.
 */
@Component({
    selector: "[fuiAlertDialogContent]",
    imports: [
        AlertDialogPopup,
        AlertDialogClosePrimitive,
        ClickableButton,
        LucideX,
    ],
    host: {
        class: "fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4",
    },
    template: templates.content,
})
export class AlertDialogContent extends LayerContentPart {
    override readonly showClose = input(false, { transform: booleanAttribute });
    protected override readonly marks = { "data-slot": "alert-dialog-content" };
    protected override readonly extra = "w-full max-w-lg";
}

@Directive({ selector: "[fuiAlertDialogHeader]" })
export class AlertDialogHeader extends LayerHeaderPart {}

@Directive({ selector: "[fuiAlertDialogBody]" })
export class AlertDialogBody extends LayerBodyPart {}

@Directive({ selector: "[fuiAlertDialogFooter]" })
export class AlertDialogFooter extends LayerFooterPart {}

@Directive({
    selector: "[fuiAlertDialogTitle]",
    hostDirectives: [{ directive: AlertDialogTitlePrimitive, inputs: ["id"] }],
})
export class AlertDialogTitle extends LayerTitlePart {}

@Directive({
    selector: "[fuiAlertDialogDescription]",
    hostDirectives: [
        { directive: AlertDialogDescriptionPrimitive, inputs: ["id"] },
    ],
})
export class AlertDialogDescription extends LayerDescriptionPart {}

@Directive({
    selector: "[fuiAlertDialogClose]",
    hostDirectives: [
        AlertDialogClosePrimitive,
        { directive: Button, inputs: ["focusableWhenDisabled", "type"] },
    ],
})
export class AlertDialogClose extends LayerClosePart {}

/** Alert Dialog's directives and components, for a component's `imports`. */
export const ALERT_DIALOG = [
    AlertDialogRoot,
    AlertDialogTrigger,
    AlertDialogPortal,
    AlertDialogBackdrop,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogBody,
    AlertDialogFooter,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogClose,
] as const;
