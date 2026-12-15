export interface GymPaymentMethod {
    payment_method_id: number;
    name: string;
    description: string | null;
    enabled: boolean;
    updated_at: string | null;
}
