import { Component } from "@angular/core";
import { Communication02 } from "#/components/blocks/communication-02/communication-02";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-communication-02",
    imports: [Communication02],
    host: { class: "contents" },
    template: `<div fuiCommunication02></div>`,
})
export default class Communication02Demo {}
