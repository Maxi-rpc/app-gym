import { supabase } from '../utils/supabase';

import {
    CreateProductCategoriesInput,
    UpdateProductCategoriesInput,
} from './types/ProductCategories';

async function getAll(includeInactive = false) {
    const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

    if (sessionError) throw sessionError;
    if (!sessionData?.session) throw new Error('No hay sesión activa');

    const session_token = sessionData.session.access_token;

    // 2) Invocar la Edge Function
    const { data, error } = await supabase.functions.invoke(
        includeInactive ? 'product-categories-2' : 'get-product-categories-2',
        {
            headers: {
                Authorization: `Bearer ${session_token}`,
            },
            method: 'GET',
        },
    );

    return { data: data?.data, error: error };
}

async function create(formData: CreateProductCategoriesInput) {
    const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

    if (sessionError) throw sessionError;
    if (!sessionData?.session) throw new Error('No hay sesión activa');

    const session_token = sessionData.session.access_token;

    // 2) Invocar la Edge Function
    const { data, error } = await supabase.functions.invoke(
        'product-categories-2',
        {
            body: {
                name: formData.name,
                description: formData.description,
                active: formData.active,
            },
            headers: {
                Authorization: `Bearer ${session_token}`,
            },
            method: 'POST',
        },
    );

    return { data: data, error: error };
}

async function update(formData: UpdateProductCategoriesInput) {
    const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

    if (sessionError) throw sessionError;
    if (!sessionData?.session) throw new Error('No hay sesión activa');

    const session_token = sessionData.session.access_token;

    // 2) Invocar la Edge Function
    const { data, error } = await supabase.functions.invoke(
        'product-categories-2',
        {
            body: {
                id: formData.id || 0,
                name: formData.name || '',
                description: formData.description || '',
                active: formData.active,
            },
            headers: {
                Authorization: `Bearer ${session_token}`,
            },
            method: 'PUT',
        },
    );

    return { data: data, error: error };
}

export const productCategoriesService = {
    getAll,
    create,
    update,
};
