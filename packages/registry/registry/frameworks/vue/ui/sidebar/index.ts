import Content from "./sidebar-content.vue";
import Footer from "./sidebar-footer.vue";
import Group from "./sidebar-group.vue";
import GroupAction from "./sidebar-group-action.vue";
import GroupContent from "./sidebar-group-content.vue";
import GroupLabel from "./sidebar-group-label.vue";
import Header from "./sidebar-header.vue";
import Input from "./sidebar-input.vue";
import Inset from "./sidebar-inset.vue";
import Menu from "./sidebar-menu.vue";
import MenuAction from "./sidebar-menu-action.vue";
import MenuBadge from "./sidebar-menu-badge.vue";
import MenuButton from "./sidebar-menu-button.vue";
import MenuItem from "./sidebar-menu-item.vue";
import MenuSkeleton from "./sidebar-menu-skeleton.vue";
import MenuSub from "./sidebar-menu-sub.vue";
import MenuSubButton from "./sidebar-menu-sub-button.vue";
import MenuSubItem from "./sidebar-menu-sub-item.vue";
import Provider, { useSidebar } from "./sidebar-provider.vue";
import Rail from "./sidebar-rail.vue";
import Root from "./sidebar-root.vue";
import Separator from "./sidebar-separator.vue";
import Trigger from "./sidebar-trigger.vue";

// Sidebar — the app shell's navigation column, in Vue (React's:
// ui/sidebar.tsx, which explains the whole design). No primitive has a
// sidebar: it is a recombination. The behaviour comes from Drawer (mobile),
// Tooltip (icon mode) and renderPart (polymorphic parts); the appearance
// from existing families: menu.navItem / navSubItem for the buttons,
// menu.label, Clickable for the icon buttons, Badge, Skeleton, Separator,
// a Field row for the input. What is left here is structure: the layout,
// the collapse modes, and where each borrowed piece sits.

export const Sidebar = {
    Provider,
    Root,
    Trigger,
    Rail,
    Inset,
    Header,
    Footer,
    Content,
    Separator,
    Input,
    Group,
    GroupLabel,
    GroupAction,
    GroupContent,
    Menu,
    MenuItem,
    MenuButton,
    MenuAction,
    MenuBadge,
    MenuSkeleton,
    MenuSub,
    MenuSubItem,
    MenuSubButton,
};

export { useSidebar };
