import { NgComponentOutlet } from "@angular/common";
import {
    afterNextRender,
    Component,
    ElementRef,
    Injector,
    inject,
    provideZonelessChangeDetection,
    signal,
    type Type,
    viewChild,
} from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { announceReady } from "../../shared/src/embed/messages.ts";
import { keepNavigationInPlace } from "../../shared/src/embed/navigation.ts";
import { promoteOverlays } from "../../shared/src/host/overlay-promotion.ts";
import { EXAMPLES, type ExampleMeta } from "../../shared/src/meta/examples.ts";
import { syncTheme } from "../../shared/src/theme/theme.ts";
import "./styles.css";

// The Angular embed app: the same page as examples/react/src/main.tsx, the
// same markup (`main[data-stage]` around the example's content box) and the
// same messages (examples/shared/src/embed), so the host cannot tell the
// frameworks apart. `index.html?id=<id>&theme=<name>` renders that example
// alone (contract §5.1); without an id, a plain list of the ids. Zoneless.
//
// An example is `src/examples/<id>.ts`, a standalone component exported as
// default, at the same id as React's (examples/shared/src/meta/examples.ts);
// Angular renders the ids it has a file for. Each is its own chunk, fetched
// only when shown.
const FILES = import.meta.glob<{ default: Type<unknown> }>("./examples/*.ts");

type Example = ExampleMeta & {
    load: () => Promise<{ default: Type<unknown> }>;
};

const examples: Example[] = EXAMPLES.flatMap((meta) => {
    const load = FILES[`./examples/${meta.id}.ts`];
    return load ? [{ ...meta, load }] : [];
});

syncTheme();

const id = new URLSearchParams(window.location.search).get("id");
const example = examples.find((e) => e.id === id);
// The index keeps its own links.
if (example) keepNavigationInPlace();
// A modal overlay covers the site's page, not the frame (contract §5.4).
if (example) promoteOverlays(example.id);

// The stage is index.html's `main[data-stage]`: padded and centred for a
// `flow` example, edge to edge for a `fill` one (examples/react/src/main.tsx
// says why). `ready` goes out after the loaded example's first render.
@Component({
    selector: "main[data-stage]",
    imports: [NgComponentOutlet],
    host: { "[class]": "stageClass" },
    template: `
        @if (example) {
            <div #content [class]="contentClass">
                @if (component(); as demo) {
                    <ng-container *ngComponentOutlet="demo" />
                }
            </div>
        } @else {
            <div class="flex flex-col gap-2">
                @if (id) {
                    <p class="text-palette-accent/85">
                        No example with id <code>{{ id }}</code>.
                    </p>
                }
                <ul class="flex flex-col gap-1">
                    @for (e of examples; track e.id) {
                        <li>
                            <a
                                class="text-palette-contrast underline"
                                [href]="'?id=' + e.id"
                                >{{ e.id }}</a
                            >
                        </li>
                    }
                </ul>
            </div>
        }
    `,
})
class Stage {
    protected readonly id = id;
    protected readonly example = example;
    protected readonly examples = examples;
    protected readonly stageClass =
        example?.layout === "fill" ? "h-svh" : "p-8";
    protected readonly contentClass =
        example?.layout === "fill" ? "h-full" : "flex justify-center";
    protected readonly component = signal<Type<unknown> | undefined>(undefined);
    private readonly content = viewChild<ElementRef<HTMLElement>>("content");
    private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
    private readonly injector = inject(Injector);

    constructor() {
        if (!example) return;
        void example.load().then(({ default: demo }) => {
            this.component.set(demo);
            afterNextRender(
                () => {
                    const content = this.content()?.nativeElement;
                    if (content) {
                        announceReady(
                            example.id,
                            example.layout,
                            this.host.nativeElement,
                            content,
                        );
                    }
                },
                { injector: this.injector },
            );
        });
    }
}

bootstrapApplication(Stage, {
    providers: [provideZonelessChangeDetection()],
}).catch((error: unknown) => console.error(error));
