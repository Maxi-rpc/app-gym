export interface ProductCategories {
    id: number;
    created_at: string;
    name: string;
    description: string | null;
    active: boolean;
    updated_at: string;
}

export interface CreateProductCategoriesInput {
    name: string;
    description?: string | null;
    active: boolean;
}

export interface UpdateProductCategoriesInput {
    id: number;
    name: string;
    description?: string | null;
    active: boolean;
}
