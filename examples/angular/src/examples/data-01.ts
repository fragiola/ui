import { Component } from "@angular/core";
import { Data01 } from "#/components/blocks/data-01/data-01";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-data-01",
    imports: [Data01],
    host: { class: "contents" },
    template: `<div fuiData01></div>`,
})
export default class Data01Demo {}
