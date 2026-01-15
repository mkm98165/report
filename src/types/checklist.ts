export type ChecklistStatus = "NOT_STARTED" | "IN_PROGRESS" | "SUBMITTED";

export interface ChecklistItemDefinition {
    id: number;
    sequence_order: number;
    section?: string;
    label: string;
    field_type: "BOOLEAN" | "NUMERIC" | "TEXT" | "CHOICE" | "GRID";
    unit?: string;
    min_value?: number;
    max_value?: number;
    allowed_values?: string;
    grid_schema_json?: string; // JSON string: { rows: string[], cols: string[] }
    is_mandatory: boolean;
}

export interface ChecklistItemPhoto {
    id: number;
    file_url: string;
    caption?: string;
    uploaded_by?: string;
    uploaded_at: string;
}

export interface ChecklistItemValue {
    id: number;                          // runtime result id
    item_definition_id: number;          // link to definition
    value_boolean?: boolean;
    value_numeric?: number;
    value_text?: string;
    value_json?: string;                 // For GRID data
    is_checked?: boolean; // For backward compatibility if needed, but prefer value_boolean
    remarks?: string;
    photos?: ChecklistItemPhoto[];       // Array of uploaded photos
}

export interface ChecklistRuntime {
    id: number;
    job_stage_id: number;
    template_key: string;
    template_version: number;
    status: ChecklistStatus;
    snapshot_json: string | Record<string, any>; // JSON string or object
    remarks?: string;
    filled_by_id?: number;
    filled_at?: string;
    verified_by_id?: number;
    verified_at?: string;
    rejection_reason?: string;
    scope?: {
        is_shared: boolean;
        group_key: string;
        indices?: number[]; // start, end indices (deprecated in favor of prefix for flexibility?)
        prefix?: string[]; // list of field prefixes
    };
    created_at: string;
    updated_at: string;
}

// Keep legacy interfaces if needed for migration, otherwise remove or mark deprecated
export interface LegacyChecklistItemValue {
    id: number;
    item_definition_id: number;
    value_boolean?: boolean;
    value_numeric?: number;
    value_text?: string;
    is_checked?: boolean;
    remarks?: string;
}
