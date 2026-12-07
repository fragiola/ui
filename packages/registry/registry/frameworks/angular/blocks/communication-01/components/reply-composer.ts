import {
    afterNextRender,
    Component,
    type ElementRef,
    Injector,
    inject,
    input,
    signal,
    viewChild,
} from "@angular/core";
import { LucideSend } from "@lucide/angular";
import { CLICKABLE } from "#/atoms/clickable";
import { Textarea } from "#/atoms/fields";
import { FIELD } from "#/ui/field";
import { Form } from "#/ui/form";
import { Spinner } from "#/ui/spinner";

// The reply under a message: a text area and Send (Ctrl or ⌘+Enter sends
// too). An empty reply says so under the field; a sent one clears it and
// lands in the thread above. `send` waits on the app's request: it is a
// function input (React's `onSend`), so the composer can await it.
// Recreate it (`@for` over the open message, tracked by its id) for another
// message's draft. The host renders no box of its own: the `<form>` is
// inside.
@Component({
    selector: "[fuiReplyComposer]",
    imports: [CLICKABLE, Textarea, FIELD, Form, Spinner, LucideSend],
    host: { class: "contents" },
    template: `
        <form fuiForm novalidate aria-label="Reply" (submit)="submit($event)">
            <div fuiFieldRoot [invalid]="!!error()">
                <label fuiFieldLabel>Reply to {{ to() }}</label>
                <div fuiFieldRow>
                    <div fuiFieldBody>
                        <textarea
                            #textarea
                            fuiTextarea
                            name="reply"
                            rows="3"
                            placeholder="Write your reply…"
                            [value]="body()"
                            (valueChange)="input($event)"
                            (keydown)="keydown($event)"
                        ></textarea>
                    </div>
                </div>
                @if (error()) {
                    <span *fuiFieldError="true">{{ error() }}</span>
                }
            </div>
            <button fuiClickableButton type="submit" [class]="sendClass" [disabled]="pending()">@if (pending()) {<svg fuiSpinner aria-hidden="true"></svg>} @else {<svg lucideSend [class]="sendIcon"></svg>}{{ pending() ? "Sending…" : "Send" }}</button>
        </form>
    `,
})
export class ReplyComposer {
    /** Whom the reply goes to: their name, for the label. */
    readonly to = input.required<string>();
    /** Sends the reply; the composer waits on it (React's `onSend`). */
    readonly send = input.required<(body: string) => Promise<void>>();
    protected readonly sendClass = "palette-neutral self-end";
    protected readonly sendIcon = "rtl:-scale-x-100";
    protected readonly body = signal("");
    protected readonly error = signal<string | undefined>(undefined);
    protected readonly pending = signal(false);
    private readonly textarea =
        viewChild.required<ElementRef<HTMLTextAreaElement>>("textarea");
    private readonly injector = inject(Injector);

    /** The text area takes the focus once the change has rendered. */
    private focusText() {
        afterNextRender(() => this.textarea().nativeElement.focus(), {
            injector: this.injector,
        });
    }

    private async sendReply() {
        if (this.pending()) return;
        const text = this.body().trim();
        if (!text) {
            this.error.set("Write a reply first.");
            this.textarea().nativeElement.focus();
            return;
        }
        this.pending.set(true);
        try {
            await this.send()(text);
            // What was typed meanwhile stays; the sent text goes.
            this.body.update((current) =>
                current.trim() === text ? "" : current,
            );
        } finally {
            this.pending.set(false);
            // Send was disabled while sending: the focus goes back to the text.
            this.focusText();
        }
    }

    protected submit(event: Event) {
        event.preventDefault();
        this.sendReply();
    }

    protected input(value: string) {
        this.body.set(value);
        this.error.set(undefined);
    }

    protected keydown(event: KeyboardEvent) {
        if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
            event.preventDefault();
            this.sendReply();
        }
    }
}
