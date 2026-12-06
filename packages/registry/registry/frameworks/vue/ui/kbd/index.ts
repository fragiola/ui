import KbdGroup from "./kbd-group.vue";
import Kbd from "./kbd-key.vue";

// Kbd — a key, or a combination of keys, to press, in Vue (React's:
// ui/kbd.tsx). No primitive, no family. A menu's or a Command's shortcut is
// not a Kbd: it is the menu family's `shortcut`.
//
//   Kbd       one key (`<kbd>`)
//   KbdGroup  the keys of a combination, side by side

export { Kbd, KbdGroup };
