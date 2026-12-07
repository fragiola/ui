import { Component } from "@angular/core";
import { Settings02 } from "#/components/blocks/settings-02/settings-02";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-settings-02",
    imports: [Settings02],
    host: { class: "contents" },
    template: `<div fuiSettings02></div>`,
})
export default class Settings02Demo {}
