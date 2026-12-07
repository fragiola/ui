import { Component } from "@angular/core";
import { Communication01 } from "#/components/blocks/communication-01/communication-01";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-communication-01",
    imports: [Communication01],
    host: { class: "contents" },
    template: `<div fuiCommunication01></div>`,
})
export default class Communication01Demo {}
