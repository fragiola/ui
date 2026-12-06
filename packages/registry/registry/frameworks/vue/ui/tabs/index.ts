import Indicator from "./tabs-indicator.vue";
import List from "./tabs-list.vue";
import Panel from "./tabs-panel.vue";
import Root from "./tabs-root.vue";
import Tab from "./tabs-tab.vue";

// Tabs — a strip of triggers where one is current, with an animated
// indicator, in Vue (React's: ui/tabs.tsx). Orientation, keyboard and
// activation mode are the primitive's behaviour; the active state is a role
// (`bg-palette-soft`), the focus ring `palette-ring`.

export const Tabs = {
    Root,
    List,
    Tab,
    Indicator,
    Panel,
};
