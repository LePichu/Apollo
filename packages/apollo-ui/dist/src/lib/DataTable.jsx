import { createSignal, For } from "solid-js";
export function DataTable(props) {
    const [sortKey, setSortKey] = createSignal(null);
    const [sortDir, setSortDir] = createSignal("asc");
    const toggleSort = (key) => {
        if (sortKey() === key) {
            setSortDir((d) => (d === "asc" ? "desc" : "asc"));
        }
        else {
            setSortKey(() => key);
            setSortDir("asc");
        }
    };
    const sorted = () => {
        const key = sortKey();
        if (!key)
            return props.rows;
        return [...props.rows].sort((a, b) => {
            const av = a[key], bv = b[key];
            const cmp = av < bv ? -1 : av > bv ? 1 : 0;
            return sortDir() === "asc" ? cmp : -cmp;
        });
    };
    return (<div class={["w-full overflow-x-auto", props.class].join(" ")}>
			<table class="w-full text-sm border-collapse">
				<thead>
					<tr class="border-b border-(--cds-border-subtle-01) bg-(--cds-layer-02)">
						<For each={props.columns}>
							{(col) => (<th class={[
                "px-4 py-3 text-left text-xs font-semibold text-(--cds-text-secondary) tracking-wide select-none",
                col.sortable
                    ? "cursor-pointer hover:text-(--cds-text-primary) transition-colors duration-100"
                    : "",
            ].join(" ")} onClick={() => col.sortable && toggleSort(col.key)}>
									<span class="flex items-center gap-1">
										{col.header}
										{col.sortable && (<span class="text-(--cds-icon-secondary)">
												{sortKey() === col.key
                    ? (sortDir() === "asc"
                        ? "↑"
                        : "↓")
                    : "↕"}
											</span>)}
									</span>
								</th>)}
						</For>
					</tr>
				</thead>
				<tbody>
					<For each={sorted()}>
						{(row) => (<tr class="border-b border-(--cds-border-subtle-00) hover:bg-(--cds-layer-hover-01) transition-colors duration-100">
								<For each={props.columns}>
									{(col) => (<td class="px-4 py-3 text-(--cds-text-primary)">
											{col.render
                    ? col.render(row[col.key], row)
                    : String(row[col.key])}
										</td>)}
								</For>
							</tr>)}
					</For>
				</tbody>
			</table>
		</div>);
}
