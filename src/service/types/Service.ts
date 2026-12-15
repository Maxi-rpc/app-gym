export interface Service {
    id: number;
    created_at: string;
    name: string;
    description: string | null;
    price: number;
    duration_days: number;
    duration_value: number;
    duration_unit: 'DAY' | 'MONTH';
    active: boolean;
    updated_at: string;
}

export interface CreateServiceInput {
    name: string;
    description: string | null;
    price: number;
    duration_value: number;
    duration_unit: 'DAY' | 'MONTH';
    active: boolean;
}

export interface UpdateServiceInput {
    id: number;
    name: string;
    description: string | null;
    price: number;
    duration_value: number;
    duration_unit: 'DAY' | 'MONTH';
    active: boolean;
}
