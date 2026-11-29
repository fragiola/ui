import { CheckIcon } from "lucide-react";
import { HIGHLIGHTS, TESTIMONIAL } from "#/blocks/authentication-02/data";

// The cover beside the form: a panel in palette-blue, its text in the
// palette's `contrast` (the content on a ground you painted). It is
// complementary, so it is an `aside`, and it is hidden on a phone, where
// the form takes the whole column.
export function CoverPanel() {
    return (
        <aside
            aria-label="Why teams use Acme"
            className="palette-blue hidden flex-col justify-between gap-10 bg-palette-base p-10 text-palette-contrast md:flex"
        >
            <ul className="flex flex-col gap-3 text-sm font-medium">
                {HIGHLIGHTS.map((highlight) => (
                    <li key={highlight} className="flex items-center gap-2">
                        <CheckIcon aria-hidden className="size-icon" />
                        {highlight}
                    </li>
                ))}
            </ul>
            <figure className="flex flex-col gap-4">
                <blockquote className="text-lg font-medium leading-relaxed">
                    <p>“{TESTIMONIAL.quote}”</p>
                </blockquote>
                <figcaption className="text-sm">
                    <span className="font-semibold">{TESTIMONIAL.name}</span>
                    <span aria-hidden> · </span>
                    <span>{TESTIMONIAL.role}</span>
                </figcaption>
            </figure>
        </aside>
    );
}
