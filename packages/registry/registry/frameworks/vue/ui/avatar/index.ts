import Fallback from "./avatar-fallback.vue";
import Image from "./avatar-image.vue";
import Root from "./avatar-root.vue";

// Avatar — a profile picture with a fallback, in Vue (React's:
// ui/avatar.tsx). Fragiola Primitives' Avatar drives the loading status
// (idle → loading → loaded → error); no family, only palette roles.

export const Avatar = {
    Root,
    Image,
    Fallback,
};
