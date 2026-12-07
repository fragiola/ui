import { Component } from "@angular/core";
import { Authentication01 } from "#/components/blocks/authentication-01/authentication-01";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-authentication-01",
    imports: [Authentication01],
    host: { class: "contents" },
    template: `<div fuiAuthentication01></div>`,
})
export default class Authentication01Demo {}
