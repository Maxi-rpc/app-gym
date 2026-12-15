import { supabase } from '../utils/supabase';
import { GymPaymentMethod } from './types/GymPaymentMethods';

async function headers() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    if (!data.session) throw new Error('No hay sesión activa');
    return { Authorization: `Bearer ${data.session.access_token}` };
}

async function getAll(): Promise<GymPaymentMethod[]> {
    const { data, error } = await supabase.functions.invoke(
        'gym-payment-methods-2',
        { method: 'GET', headers: await headers() },
    );
    if (error) throw error;
    if (!Array.isArray(data?.data)) throw new Error('Respuesta inválida');
    return data.data;
}

async function setEnabled(
    paymentMethodId: number,
    enabled: boolean,
): Promise<GymPaymentMethod> {
    const { data, error } = await supabase.functions.invoke(
        'gym-payment-methods-2',
        {
            method: 'PUT',
            headers: await headers(),
            body: { payment_method_id: paymentMethodId, enabled },
        },
    );
    if (error) throw error;
    if (
        data?.data?.payment_method_id !== paymentMethodId ||
        typeof data.data.enabled !== 'boolean'
    )
        throw new Error('Respuesta inválida');
    return data.data;
}

export const gymPaymentMethodsService = { getAll, setEnabled };
