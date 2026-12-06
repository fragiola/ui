import Clickable from "./text-clickable.vue";
import TextError from "./text-error.vue";
import Heading from "./text-heading.vue";
import Highlight from "./text-highlight.vue";
import Label from "./text-label.vue";
import Link from "./text-link.vue";
import Paragraph from "./text-paragraph.vue";
import Small from "./text-small.vue";
import Strong from "./text-strong.vue";

// Text — the typography every other part points at, in Vue (React's:
// atoms/text/index.tsx). Text has no colour of its own: it reads the roles of
// the palette it sits in. A part that wears a heading's look renders
// Text.Heading through its `as` or its `#render` slot.

export const Text = {
    Heading,
    Paragraph,
    Link,
    Small,
    Label,
    Error: TextError,
    Strong,
    Highlight,
    Clickable,
};

export { LINK_TEXT, SECONDARY_TEXT } from "./classes";
