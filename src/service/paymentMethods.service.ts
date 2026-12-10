import { supabase } from '../utils/supabase';

import {
    CreatePaymentMethodsInput,
    UpdatePaymentMethodsInput,
} from './types/PaymentMethods';

type PaymentMethodsMutationResponse = {
    data?: { message?: string };
    error: Error | null;
};

async function getAll() {
    const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

    if (sessionError) throw sessionError;
    if (!sessionData?.session) throw new Error('No hay sesión activa');

    const session_token = sessionData.session.access_token;

    // 2) Invocar la Edge Function
    const { data, error } = await supabase.functions.invoke(
        'get-payment-methods-2',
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
    formData: CreatePaymentMethodsInput,
): Promise<PaymentMethodsMutationResponse> {
    void formData;
    return {
        data: undefined,
        error: new Error(
            'La administración de métodos de pago estará disponible desde la plataforma.',
        ),
    };
}

async function update(
    formData: UpdatePaymentMethodsInput,
): Promise<PaymentMethodsMutationResponse> {
    void formData;
    return {
        data: undefined,
        error: new Error(
            'La administración de métodos de pago estará disponible desde la plataforma.',
        ),
    };
}

export const paymentMethodsService = {
    getAll,
    create,
    update,
};
