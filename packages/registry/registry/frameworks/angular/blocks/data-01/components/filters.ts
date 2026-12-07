// The filters above the grid and their empty state (React's
// users-filters.tsx exports them beside its component; here a component
// file exports only its component).

export type Filters = { query: string; role: string; status: string };

export const NO_FILTERS: Filters = { query: "", role: "all", status: "all" };
