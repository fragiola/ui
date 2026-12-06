import Actions from "./steps-actions.vue";
import CompletedContent from "./steps-completed-content.vue";
import Content from "./steps-content.vue";
import Description from "./steps-description.vue";
import Indicator from "./steps-indicator.vue";
import Item from "./steps-item.vue";
import List from "./steps-list.vue";
import NextTrigger from "./steps-next-trigger.vue";
import PrevTrigger from "./steps-prev-trigger.vue";
import Root from "./steps-root.vue";
import Separator from "./steps-separator.vue";
import TemplateSimple from "./steps-template-simple.vue";
import Text from "./steps-text.vue";
import Title from "./steps-title.vue";
import Trigger from "./steps-trigger.vue";

// Steps — a process in a fixed number of steps (a checkout, an onboarding, a
// setup), in Vue (React's: ui/steps.tsx). Primitives-backed: Fragiola
// Primitives' Steps on every base. With `linear`, a step is reached only once
// the ones before it are valid (`is-step-valid`). The states are the
// foundation's: a completed step's indicator is `checked`, the current one
// `current`, a step to come the control box; horizontal or vertical by
// `orientation`, never by a variant.

/** A step of `Steps.Template.Simple`: its content is text, or the `#step` slot's markup. */
export type Step = {
    title: string;
    description?: string;
    content?: string;
};

export const Steps = {
    Root,
    List,
    Item,
    Trigger,
    Indicator,
    Text,
    Title,
    Description,
    Separator,
    Content,
    CompletedContent,
    PrevTrigger,
    NextTrigger,
    Actions,
    Template: { Simple: TemplateSimple },
};
