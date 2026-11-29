"use client";

import { ChevronRightIcon } from "lucide-react";
import { Fragment } from "react";
import { folderLabel, folderPath } from "#/blocks/data-02/data";
import { Breadcrumb } from "#/ui/breadcrumb";

// Where the files are: every folder from the top down to the one shown,
// each a link back to it (an anchor: the app's router decides), the last one the current page.
export function FolderBreadcrumb({
    folder,
    onFolderChange,
}: {
    folder: string;
    onFolderChange: (folder: string) => void;
}) {
    const path = folderPath(folder);
    return (
        <Breadcrumb.Root aria-label="Folder path">
            <Breadcrumb.List>
                {path.map((id, index) => (
                    <Fragment key={id}>
                        {index > 0 && (
                            <Breadcrumb.Separator>
                                <ChevronRightIcon className="rtl:-scale-x-100" />
                            </Breadcrumb.Separator>
                        )}
                        <Breadcrumb.Item>
                            {id === folder ? (
                                <Breadcrumb.Page>
                                    {folderLabel(id)}
                                </Breadcrumb.Page>
                            ) : (
                                <Breadcrumb.Link
                                    href={`#${id}`}
                                    onClick={(event) => {
                                        event.preventDefault();
                                        onFolderChange(id);
                                    }}
                                >
                                    {folderLabel(id)}
                                </Breadcrumb.Link>
                            )}
                        </Breadcrumb.Item>
                    </Fragment>
                ))}
            </Breadcrumb.List>
        </Breadcrumb.Root>
    );
}
