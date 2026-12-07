import { Component } from "@angular/core";
import { Authentication03 } from "#/components/blocks/authentication-03/authentication-03";

// The block as an app mounts it: one component in its route, filling the
// height it is given. Its files are in the tabs beside this one.
@Component({
    selector: "example-authentication-03",
    imports: [Authentication03],
    host: { class: "contents" },
    template: `<div fuiAuthentication03></div>`,
})
export default class Authentication03Demo {}
