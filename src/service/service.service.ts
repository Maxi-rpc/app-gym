import { supabase } from '../utils/supabase';

import { CreateServiceInput, UpdateServiceInput } from './types/Service';

async function getAll(includeInactive = false) {
    const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

    if (sessionError) throw sessionError;
    if (!sessionData?.session) throw new Error('No hay sesión activa');

    const session_token = sessionData.session.access_token;

    // 2) Invocar la Edge Function
    const { data, error } = await supabase.functions.invoke(
        includeInactive ? 'services-2?include_inactive=true' : 'services-2',
        {
            headers: {
                Authorization: `Bearer ${session_token}`,
            },
            method: 'GET',
        },
    );

    return { data: data?.data, error: error };
}

async function create(formData: CreateServiceInput) {
    const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

    if (sessionError) throw sessionError;
    if (!sessionData?.session) throw new Error('No hay sesión activa');

    const session_token = sessionData.session.access_token;

    // 2) Invocar la Edge Function
    const { data, error } = await supabase.functions.invoke('services-2', {
        body: formData,
        headers: {
            Authorization: `Bearer ${session_token}`,
        },
        method: 'POST',
    });

    return { data: data, error: error };
}

async function update(formData: UpdateServiceInput) {
    const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

    if (sessionError) throw sessionError;
    if (!sessionData?.session) throw new Error('No hay sesión activa');

    const session_token = sessionData.session.access_token;

    // 2) Invocar la Edge Function
    const { data, error } = await supabase.functions.invoke('services-2', {
        body: formData,
        headers: {
            Authorization: `Bearer ${session_token}`,
        },
        method: 'PUT',
    });

    return { data: data, error: error };
}

export const serviceService = {
    getAll,
    create,
    update,
};
