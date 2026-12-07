import { Component } from "@angular/core";
import { Scheduling01 } from "#/components/blocks/scheduling-01/scheduling-01";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-scheduling-01",
    imports: [Scheduling01],
    host: { class: "contents" },
    template: `<div fuiScheduling01></div>`,
})
export default class Scheduling01Demo {}
