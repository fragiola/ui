"use client";

import type { Segment } from "#/blocks/data-03/data";
import { Select } from "#/ui/select";

// The saved segments: choosing one loads its name and its query into the
// builder. A new segment, not saved yet, shows the placeholder.
export function SavedSegments({
    segments,
    value,
    onLoad,
}: {
    segments: readonly Segment[];
    value: string | null;
    onLoad: (segment: Segment) => void;
}) {
    const items = Object.fromEntries(
        segments.map((segment) => [segment.id, segment.name]),
    );
    return (
        <Select.Root
            items={items}
            value={value}
            onValueChange={(id) => {
                const segment = segments.find((each) => each.id === id);
                if (segment) onLoad(segment);
            }}
        >
            <Select.Trigger
                aria-label="Saved segments"
                className="w-full @xl:w-72"
            >
                <Select.Value placeholder="Saved segments" />
            </Select.Trigger>
            <Select.Content>
                {segments.map((segment) => (
                    <Select.Item key={segment.id} value={segment.id}>
                        {segment.name}
                    </Select.Item>
                ))}
            </Select.Content>
        </Select.Root>
    );
}
