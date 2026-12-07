import {
    ApplicationRef,
    Component,
    computed,
    inject,
    input,
    signal,
} from "@angular/core";
import { DoneStep } from "#/blocks/authentication-05/components/done-step";
import { NewPasswordStep } from "#/blocks/authentication-05/components/new-password-step";
import { RequestStep } from "#/blocks/authentication-05/components/request-step";
import { cn } from "#/lib/cn";
import { CARD } from "#/ui/card";

type Step =
    | { name: "request"; moved: boolean }
    | { name: "set"; email: string }
    | { name: "done" };

// Authentication 05 — reset a password, one block with three states:
// request a link by email, set the new password (what the link opens), and
// the success view back to sign in. Each move gives the focus to the new
// step's heading. Mount it in the app's reset route; the app splits the
// steps across the email round trip with its own state.
//
//   <div fuiAuthentication05></div>
//
// The one input is `class`, the palette channel (`palette-surface-blue`).

/** What a consumer's `class` may be: what cn() takes. */
type ClassValue = Parameters<typeof cn>[number];

@Component({
    selector: "[fuiAuthentication05]",
    imports: [CARD, DoneStep, NewPasswordStep, RequestStep],
    host: { "[class]": "classes()" },
    template: `
        <div fuiCardRoot [class]="card">
            @switch (step().name) {
                @case ("request") {
                    <div fuiRequestStep [focus]="moved()" (sent)="go({ name: 'set', email: $event })"></div>
                }
                @case ("set") {
                    <div
                        fuiNewPasswordStep
                        [email]="email()"
                        (back)="go({ name: 'request', moved: true })"
                        (done)="go({ name: 'done' })"
                    ></div>
                }
                @case ("done") {
                    <div fuiDoneStep (signIn)="go({ name: 'request', moved: true })"></div>
                }
            }
        </div>
    `,
})
export class Authentication05 {
    readonly userClass = input<ClassValue>("", { alias: "class" });
    private readonly app = inject(ApplicationRef);
    protected readonly step = signal<Step>({ name: "request", moved: false });
    protected readonly moved = computed(() => {
        const step = this.step();
        return step.name === "request" && step.moved;
    });
    protected readonly email = computed(() => {
        const step = this.step();
        return step.name === "set" ? step.email : "";
    });
    protected readonly card = "w-full max-w-sm";

    // Rendered at once, as React renders a discrete event's update: the new
    // step's heading has the focus when the handler returns.
    protected go(step: Step): void {
        this.step.set(step);
        this.app.tick();
    }

    protected readonly classes = computed(() =>
        cn(
            "palette-surface flex min-h-full w-full flex-col items-center justify-center bg-palette-base p-4 text-palette-contrast sm:p-10",
            this.userClass(),
        ),
    );
}
