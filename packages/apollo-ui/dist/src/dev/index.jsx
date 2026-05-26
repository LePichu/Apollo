import "../styles.css";
import { render } from "solid-js/web";
import { createSignal } from "solid-js";
import Logo from "../lib/Logo";
import { Button } from "../lib/Button";
import { IconButton } from "../lib/IconButton";
import { Tag } from "../lib/Tag";
import { Accordion } from "../lib/Accordion";
import { Dialog } from "../lib/Dialog";
import { Tooltip } from "../lib/Tooltip";
import { Search } from "../lib/Search";
import { Tabs } from "../lib/Tabs";
import { List } from "../lib/List";
import { Tile } from "../lib/Tile";
import { FileUploader } from "../lib/FileUploader";
import { DataTable } from "../lib/DataTable";
import { ModalSheet } from "../lib/ModalSheet";
import { Icon } from "../lib/Icon";
import Add16 from "@carbon/icons/es/add/16";
import Search16 from "@carbon/icons/es/search/16";
import Upload16 from "@carbon/icons/es/upload/16";
import CheckmarkFilled16 from "@carbon/icons/es/checkmark--filled/16";
import Warning16 from "@carbon/icons/es/warning/16";
import { createMemo, For } from "solid-js";
const navItems = [
    { value: "overview", label: "Overview", icon: CheckmarkFilled16 },
    { value: "vitals", label: "Vitals", icon: Warning16 },
    { value: "medications", label: "Medications", icon: Add16 },
    { value: "imaging", label: "Imaging", icon: Search16 },
    { value: "labs", label: "Labs", icon: Upload16 },
];
const App = () => {
    const [searchVal, setSearchVal] = createSignal("");
    const [activeNav, setActiveNav] = createSignal("overview");
    const filteredPatients = createMemo(() => {
        const q = searchVal().toLowerCase();
        return [
            {
                name: "Priya Sharma",
                condition: "Type 2 Diabetes",
                status: "Stable",
            },
            {
                name: "James Okafor",
                condition: "Hypertension",
                status: "Critical",
            },
            { name: "Mei Lin", condition: "Asthma", status: "Stable" },
            {
                name: "Carlos Reyes",
                condition: "Post-op Recovery",
                status: "Monitoring",
            },
            {
                name: "Aisha Patel",
                condition: "Cardiac Arrhythmia",
                status: "Critical",
            },
        ].filter((p) => !q || p.name.toLowerCase().includes(q) ||
            p.condition.toLowerCase().includes(q));
    });
    const statusColor = (s) => s === "Stable" ? "green" : s === "Critical" ? "red" : "yellow";
    return (<div class="min-h-screen bg-(--cds-background) flex">
			{/* Navigation Rail */}
			<nav class="w-56 shrink-0 border-r border-(--cds-border-subtle-00) flex flex-col py-6 gap-1 px-2">
				<div class="flex items-center gap-2 px-3 pb-6">
					<Logo class="fill-black w-6 h-6"/>
					<span class="text-sm font-semibold text-(--cds-text-primary)">
						Bodai Health
					</span>
				</div>
				<For each={navItems}>
					{(item) => (<button onClick={() => setActiveNav(item.value)} class={[
                "flex items-center gap-3 px-3 py-2.5 text-sm rounded transition-colors duration-100 cursor-pointer w-full text-left",
                activeNav() === item.value
                    ? "bg-blue-50 text-blue-700 border border-blue-300 font-medium"
                    : "text-(--cds-text-secondary) hover:bg-(--cds-layer-hover-01) hover:text-(--cds-text-primary) border border-transparent",
            ].join(" ")}>
							<Icon icon={item.icon} class={activeNav() === item.value
                ? "text-blue-600"
                : "text-(--cds-icon-secondary)"}/>
							{item.label}
						</button>)}
				</For>
			</nav>

			{/* Main */}
			<div class="flex-1 px-10 py-8 max-w-4xl">
				<div class="mb-8">
					<h1 class="text-xl font-semibold text-(--cds-text-primary) mb-1">
						Patient Records
					</h1>
					<p class="text-sm text-(--cds-text-secondary)">
						Search, review and manage active patient cases.
					</p>
				</div>

				<Search label="Search patients or conditions" onValue={setSearchVal} class="mb-6 max-w-sm"/>

				<DataTable class="mb-8" columns={[
            { key: "name", header: "Patient", sortable: true },
            {
                key: "condition",
                header: "Condition",
                sortable: true,
            },
            {
                key: "status",
                header: "Status",
                render: (v) => (<Tag color={statusColor(v)}>
									<Icon icon={v === "Stable"
                        ? CheckmarkFilled16
                        : Warning16} class="text-current mr-1"/>
									{v}
								</Tag>),
            },
            {
                key: "name",
                header: "Actions",
                render: (_, row) => (<div class="flex gap-2">
									<Tooltip label="View chart" placement="top">
										<IconButton label="View" variant="ghost" size="sm">
											<Icon icon={Search16} class="text-(--cds-icon-primary)"/>
										</IconButton>
									</Tooltip>
									<Tooltip label="Add note" placement="top">
										<IconButton label="Add note" variant="ghost" size="sm">
											<Icon icon={Add16} class="text-(--cds-icon-primary)"/>
										</IconButton>
									</Tooltip>
								</div>),
            },
        ]} rows={filteredPatients()}/>

				<Tabs class="mb-8" items={[
            {
                value: "summary",
                label: "Clinical Summary",
                content: (<List bordered items={[
                        {
                            id: 1,
                            label: "Blood Pressure",
                            description: "128/84 mmHg — reviewed 2h ago",
                            icon: (<Icon icon={CheckmarkFilled16} class="text-green-600"/>),
                        },
                        {
                            id: 2,
                            label: "Blood Glucose",
                            description: "210 mg/dL — above target range",
                            icon: (<Icon icon={Warning16} class="text-red-500"/>),
                        },
                        {
                            id: 3,
                            label: "Oxygen Saturation",
                            description: "97% — within normal limits",
                            icon: (<Icon icon={CheckmarkFilled16} class="text-green-600"/>),
                        },
                        {
                            id: 4,
                            label: "Heart Rate",
                            description: "88 bpm — slightly elevated",
                            icon: (<Icon icon={Warning16} class="text-yellow-500"/>),
                        },
                    ]}/>),
            },
            {
                value: "history",
                label: "Medical History",
                content: (<Accordion items={[
                        {
                            value: "allergies",
                            trigger: "Allergies",
                            content: "Penicillin — severe reaction documented in 2019. Latex — mild contact dermatitis.",
                        },
                        {
                            value: "surgeries",
                            trigger: "Past Surgeries",
                            content: "Appendectomy (2015), Knee arthroscopy (2021). No post-operative complications noted.",
                        },
                        {
                            value: "family",
                            trigger: "Family History",
                            content: "Father: Type 2 Diabetes, Hypertension. Mother: Breast cancer (remission). Sibling: Asthma.",
                        },
                        {
                            value: "lifestyle",
                            trigger: "Lifestyle Factors",
                            content: "Non-smoker. Occasional alcohol use. Sedentary occupation, 20 min daily walking reported.",
                        },
                    ]}/>),
            },
            {
                value: "notes",
                label: "Notes",
                content: (<div class="space-y-3">
									<Tile variant="default" class="w-full">
										<p class="text-xs text-(--cds-text-secondary) mb-1">
											Dr. Meera Iyer · 2 hours ago
										</p>
										<p class="text-sm text-(--cds-text-primary)">
											Patient reports increased fatigue
											over the past week. Glucose levels
											remain poorly controlled despite
											metformin adjustment. Referral to
											endocrinology placed.
										</p>
									</Tile>
									<Tile variant="default" class="w-full">
										<p class="text-xs text-(--cds-text-secondary) mb-1">
											Dr. Samuel Adeyemi · Yesterday
										</p>
										<p class="text-sm text-(--cds-text-primary)">
											Follow-up post discharge. Wound site
											healing well. No signs of infection.
											Continue current antibiotic course
											for 5 more days.
										</p>
									</Tile>
								</div>),
            },
        ]}/>

				<div class="flex gap-3 flex-wrap mb-8">
					<Dialog trigger={<Button variant="primary">
								<Icon icon={Add16} class="text-white mr-2"/>New
								Referral
							</Button>} title="Create Referral" description="Submit a referral to another department or specialist.">
						<div class="space-y-3 mb-4">
							<Search label="Search specialist or department"/>
						</div>
						<div class="flex gap-2 justify-end">
							<Button variant="ghost">Cancel</Button>
							<Button variant="primary">Submit Referral</Button>
						</div>
					</Dialog>

					<ModalSheet trigger={<Button variant="secondary">
								<Icon icon={Upload16} class="text-(--cds-button-primary) mr-2"/>Upload Records
							</Button>} title="Upload Patient Records" description="Accepted formats: PDF, PNG, JPG, DICOM" size="md">
						<FileUploader accept=".pdf, .png, .jpg, .dcm" multiple/>
					</ModalSheet>

					<ModalSheet trigger={<Button variant="ghost">Prescriptions</Button>} title="Active Prescriptions" description="Current medications for Priya Sharma" size="lg">
						<List bordered items={[
            {
                id: 1,
                label: "Metformin 500mg",
                description: "Twice daily with meals",
                icon: (<Icon icon={CheckmarkFilled16} class="text-green-600"/>),
            },
            {
                id: 2,
                label: "Lisinopril 10mg",
                description: "Once daily in the morning",
                icon: (<Icon icon={CheckmarkFilled16} class="text-green-600"/>),
            },
            {
                id: 3,
                label: "Atorvastatin 20mg",
                description: "Once daily at bedtime",
                icon: (<Icon icon={CheckmarkFilled16} class="text-green-600"/>),
            },
            {
                id: 4,
                label: "Aspirin 75mg",
                description: "Once daily — review due",
                icon: (<Icon icon={Warning16} class="text-yellow-500"/>),
            },
        ]}/>
					</ModalSheet>
				</div>

				<div class="flex gap-3 flex-wrap">
					<Tile variant="selectable" class="w-56" onSelect={() => { }}>
						<p class="text-sm font-medium text-(--cds-text-primary)">
							Flag for urgent review
						</p>
						<p class="text-xs text-(--cds-text-secondary) mt-1">
							Notify the on-call physician immediately
						</p>
					</Tile>
					<Tile variant="expandable" class="w-56" expandedContent={<p class="text-sm text-(--cds-text-secondary)">
								DNR order confirmed. Palliative care team
								notified on 04 Mar 2026.
							</p>}>
						<p class="text-sm font-medium text-(--cds-text-primary)">
							Advance Directives
						</p>
					</Tile>
					<Tile variant="clickable" class="w-56" onClick={() => { }}>
						<p class="text-sm font-medium text-(--cds-text-primary)">
							Schedule Follow-up
						</p>
						<p class="text-xs text-(--cds-text-secondary) mt-1">
							Book next appointment slot
						</p>
					</Tile>
				</div>
			</div>
		</div>);
};
render(() => <App />, document.getElementById("root"));
