import { Component } from "@angular/core";
import { Data03 } from "#/components/blocks/data-03/data-03";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-data-03",
    imports: [Data03],
    host: { class: "contents" },
    template: `<div fuiData03></div>`,
})
export default class Data03Demo {}
