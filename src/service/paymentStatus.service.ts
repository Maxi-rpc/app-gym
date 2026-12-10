import { supabase } from '../utils/supabase';

import {
    CreatePaymentStatusInput,
    UpdatePaymentStatusInput,
} from './types/PaymentsStatus';

type PaymentStatusMutationResponse = {
    data?: { message?: string };
    error: Error | null;
};

async function getAll() {
    const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

    if (sessionError) throw sessionError;
    if (!sessionData?.session) throw new Error('No hay sesión activa');

    const session_token = sessionData.session.access_token;

    const { data, error } = await supabase.functions.invoke(
        'payment-status-2',
        {
            headers: {
                Authorization: `Bearer ${session_token}`,
            },
            method: 'GET',
        },
    );

    return { data: data?.data, error: error };
}

async function create(
    formData: CreatePaymentStatusInput,
): Promise<PaymentStatusMutationResponse> {
    void formData;
    return {
        data: undefined,
        error: new Error(
            'La administración de estados de pago estará disponible desde la plataforma.',
        ),
    };
}

async function update(
    formData: UpdatePaymentStatusInput,
): Promise<PaymentStatusMutationResponse> {
    void formData;
    return {
        data: undefined,
        error: new Error(
            'La administración de estados de pago estará disponible desde la plataforma.',
        ),
    };
}

export const paymentStatusService = {
    getAll,
    create,
    update,
};
