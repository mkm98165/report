export interface Worker {
    id: number;
    name: string;
    work_area_id: number;
    work_area_name?: string;
    work_line_id: number;
    work_line_name?: string;
    is_active: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface WorkerCreateRequest {
    name: string;
    work_area_id: number;
    work_line_id: number;
}

export interface WorkerUpdateRequest {
    name?: string;
    work_area_id?: number;
    work_line_id?: number;
    is_active?: boolean;
}
