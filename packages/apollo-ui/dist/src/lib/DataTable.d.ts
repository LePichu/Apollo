import { type JSX } from "solid-js";
interface Column<T> {
    key: keyof T;
    header: string;
    render?: (value: T[keyof T], row: T) => JSX.Element;
    sortable?: boolean;
}
interface DataTableProps<T extends Record<string, unknown>> {
    columns: Column<T>[];
    rows: T[];
    class?: string;
}
export declare function DataTable<T extends Record<string, unknown>>(props: DataTableProps<T>): JSX.Element;
export {};
