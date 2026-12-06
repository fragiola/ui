import {
    type Component,
    createApp,
    defineAsyncComponent,
    defineComponent,
    Fragment,
    h,
    onMounted,
    ref,
    Suspense,
} from "vue";
import { announceReady } from "../../shared/src/embed/messages.ts";
import { keepNavigationInPlace } from "../../shared/src/embed/navigation.ts";
import { promoteOverlays } from "../../shared/src/host/overlay-promotion.ts";
import { EXAMPLES, type ExampleMeta } from "../../shared/src/meta/examples.ts";
import { syncTheme } from "../../shared/src/theme/theme.ts";
import "./styles.css";

// The Vue embed app: the same page as examples/react/src/main.tsx, the same
// markup (`main[data-stage]` around the example's content box) and the same
// messages (examples/shared/src/embed), so the host cannot tell the
// frameworks apart. `index.html?id=<id>&theme=<name>` renders that example
// alone (contract §5.1); without an id, a plain list of the ids.
//
// An example is `src/examples/<id>.vue`, at the same id as React's
// (examples/shared/src/meta/examples.ts); Vue renders the ids it has a file
// for. Each is its own chunk, fetched only when shown.
const FILES = import.meta.glob<{ default: Component }>("./examples/*.vue");

type Example = ExampleMeta & { load: () => Promise<{ default: Component }> };

const examples: Example[] = EXAMPLES.flatMap((meta) => {
    const load = FILES[`./examples/${meta.id}.vue`];
    return load ? [{ ...meta, load }] : [];
});

syncTheme();

const id = new URLSearchParams(window.location.search).get("id");
const example = examples.find((e) => e.id === id);
// The index keeps its own links.
if (example) keepNavigationInPlace();
// A modal overlay covers the site's page, not the frame (contract §5.4).
if (example) promoteOverlays(example.id);

// The stage: padded and centred for a `flow` example, edge to edge for a
// `fill` one (examples/react/src/main.tsx says why). `ready` goes out once
// the lazy example has loaded and mounted.
const Stage = defineComponent({
    name: "ExampleStage",
    props: { example: { type: Object as () => Example, required: true } },
    setup(props) {
        const stage = ref<HTMLElement | null>(null);
        const content = ref<HTMLElement | null>(null);
        const fill = props.example.layout === "fill";
        const Demo = defineAsyncComponent(props.example.load);
        const Ready = defineComponent({
            setup() {
                onMounted(() => {
                    if (stage.value && content.value) {
                        announceReady(
                            props.example.id,
                            props.example.layout,
                            stage.value,
                            content.value,
                        );
                    }
                });
                return () => null;
            },
        });
        return () =>
            h(
                "main",
                {
                    ref: stage,
                    "data-stage": "",
                    class: fill ? "h-svh" : "p-8",
                },
                [
                    h(
                        "div",
                        {
                            ref: content,
                            class: fill ? "h-full" : "flex justify-center",
                        },
                        // Ready mounts after the example, inside the same
                        // Suspense: once the async example has resolved.
                        [
                            h(Suspense, null, {
                                default: () => h(Fragment, [h(Demo), h(Ready)]),
                            }),
                        ],
                    ),
                ],
            );
    },
});

const Index = defineComponent({
    name: "ExampleIndex",
    setup() {
        return () =>
            h("main", { class: "flex flex-col gap-2 p-8" }, [
                id
                    ? h("p", { class: "text-palette-accent/85" }, [
                          "No example with id ",
                          h("code", id),
                          ".",
                      ])
                    : null,
                h(
                    "ul",
                    { class: "flex flex-col gap-1" },
                    examples.map((e) =>
                        h("li", { key: e.id }, [
                            h(
                                "a",
                                {
                                    class: "text-palette-contrast underline",
                                    href: `?id=${encodeURIComponent(e.id)}`,
                                },
                                e.id,
                            ),
                        ]),
                    ),
                ),
            ]);
    },
});

const root = document.getElementById("app");
if (!root) throw new Error("#app is missing from index.html");
(example ? createApp(Stage, { example }) : createApp(Index)).mount(root);
