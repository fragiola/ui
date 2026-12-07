import {
    Component,
    computed,
    type ElementRef,
    input,
    output,
    signal,
    viewChild,
} from "@angular/core";
import { LucidePaperclip, LucideSend } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { Textarea } from "#/atoms/fields";
import type { Attachment } from "#/blocks/communication-02/data";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { TagGroupTemplateSimple } from "#/ui/tag-group";
import { TOOLTIP } from "#/ui/tooltip";

// The message being written: a text area (Enter sends, Shift+Enter starts
// a new line), the files attached to it as chips (Delete, Backspace or a
// chip's button removes one) and the attach and send buttons. A message
// needs text or a file; sending clears both and keeps the focus in the
// text area. Recreate it (`@for` over the open conversation, tracked by
// its id) for another conversation's draft. The host renders no box of
// its own: the `<form>` is inside.
@Component({
    selector: "[fuiComposer]",
    imports: [
        CLICKABLE,
        Textarea,
        FIELD,
        Form,
        TagGroupTemplateSimple,
        TOOLTIP,
        LucidePaperclip,
        LucideSend,
    ],
    host: { class: "contents" },
    template: `
        <form fuiForm novalidate [attr.aria-label]="'Message ' + to()" [class]="form" (submit)="send($event)">
            @if (attachments().length > 0) {
                <div
                    fuiTagGroupTemplateSimple
                    aria-label="Attachments"
                    [tags]="tags()"
                    removable
                    (remove)="remove($event.value)"
                ></div>
            }
            <ng-container fuiTooltipProvider>
                <div [class]="row">
                    <input #picker type="file" multiple [hidden]="true" (change)="pick(picker)" />
                    <ng-container fuiTooltipRoot>
                        <button
                            fuiTooltipTrigger
                            fuiClickableButton
                            type="button"
                            variant="outline"
                            shape="square"
                            aria-label="Attach files"
                            (click)="picker.click()"
                        >
                            <svg lucidePaperclip></svg>
                        </button>
                        <ng-template fuiTooltipContent>Attach files</ng-template>
                    </ng-container>
                    <div fuiFieldRoot [class]="field">
                        <label fuiFieldLabel [class]="hidden">Message {{ to() }}</label>
                        <div fuiFieldRow>
                            <div fuiFieldBody>
                                <textarea
                                    #textarea
                                    fuiTextarea
                                    name="message"
                                    rows="1"
                                    placeholder="Write a message…"
                                    [class]="textareaClass"
                                    [value]="text()"
                                    (valueChange)="text.set($event)"
                                    (keydown)="keydown($event)"
                                ></textarea>
                            </div>
                        </div>
                    </div>
                    <ng-container fuiTooltipRoot>
                        <button
                            fuiTooltipTrigger
                            fuiClickableButton
                            type="submit"
                            shape="square"
                            aria-label="Send"
                            [class]="sendClass"
                            [disabled]="empty()"
                        >
                            <svg lucideSend [class]="sendIcon"></svg>
                        </button>
                        <ng-template fuiTooltipContent>Send</ng-template>
                    </ng-container>
                </div>
            </ng-container>
        </form>
    `,
})
export class Composer {
    /** Whom the message goes to: its name, for the labels. */
    readonly to = input.required<string>();
    /** The message to send (React's `onSend`). */
    readonly sent = output<{ text: string; attachments: Attachment[] }>();
    protected readonly form = "gap-2";
    protected readonly row = "flex items-end gap-2";
    protected readonly field = "flex-1";
    protected readonly hidden = "sr-only";
    protected readonly textareaClass = "max-h-32 resize-none";
    protected readonly sendClass = "palette-neutral";
    protected readonly sendIcon = "rtl:-scale-x-100";
    protected readonly text = signal("");
    protected readonly attachments = signal<Attachment[]>([]);
    protected readonly empty = computed(
        () => !this.text().trim() && this.attachments().length === 0,
    );
    protected readonly tags = computed(() =>
        this.attachments().map((file) => ({
            value: file.id,
            label: file.name,
        })),
    );
    private readonly textarea =
        viewChild.required<ElementRef<HTMLTextAreaElement>>("textarea");

    protected send(event?: Event) {
        event?.preventDefault();
        if (this.empty()) return;
        this.sent.emit({
            text: this.text().trim(),
            attachments: this.attachments(),
        });
        this.text.set("");
        this.attachments.set([]);
        this.textarea().nativeElement.focus();
    }

    protected keydown(event: KeyboardEvent) {
        if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
            event.preventDefault();
            this.send();
        }
    }

    protected pick(picker: HTMLInputElement) {
        const files = [...(picker.files ?? [])];
        this.attachments.update((all) => [
            ...all,
            ...files.map((file, index) => ({
                id: `${Date.now()}-${index}`,
                name: file.name,
                size: file.size,
            })),
        ]);
        picker.value = "";
    }

    protected remove(id: string) {
        this.attachments.update((all) => all.filter((file) => file.id !== id));
    }
}
