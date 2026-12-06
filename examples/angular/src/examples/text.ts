import { Component } from "@angular/core";
import { TEXT } from "#/components/atoms/text";

// A release note in the default look: headings, a secondary byline, body
// text with inline emphasis, a link and a clickable phrase. Then a field's
// label and error, and a heading worn by another part. Text has no colour
// of its own: it reads the roles of the palette it sits in.
//
// The floor is palette-surface. Text is the target every other component
// points at: in Angular a part is a directive on your own element, so a
// heading another component's part wears is that part's element with
// fuiTextHeading on it, keeping its a11y wiring while taking Text's
// typography. This is where secondary text (text-palette-accent/85) lives.
@Component({
    selector: "example-text",
    imports: [TEXT],
    template: `
        <div class="palette-surface flex w-full flex-col gap-6 bg-palette-base text-palette-contrast">
            <article class="flex max-w-prose flex-col gap-3">
                <h1 fuiTextHeading>Release 2.4</h1>
                <p class="text-sm text-palette-accent/85">Published March 12 · 4 min read</p>
                <h2 fuiTextHeading>Faster exports</h2>
                <p fuiTextParagraph>
                    Exports now run in the background, so you can keep working while a large
                    report builds. <strong fuiTextStrong>CSV</strong> and
                    <strong fuiTextStrong>PDF</strong> both stream as they go.
                </p>
                <p fuiTextParagraph>
                    Read the <a fuiTextLink href="#">migration guide</a>, or
                    <button fuiTextClickable type="button">try the new export</button>.
                    <small fuiTextSmall>Available on every plan.</small>
                </p>
            </article>

            <!-- a captioned row: the caption is a <span>, not a heading -->
            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">label + error</span>
                <label fuiTextLabel>Project name</label>
                <span fuiTextError>A project with this name already exists.</span>
            </div>

            <div class="flex flex-col gap-2">
                <span class="font-mono text-xs text-palette-accent/85">worn by another part</span>
                <h3 fuiTextHeading>Delete this project?</h3>
            </div>
        </div>
    `,
})
export default class TextExample {}
