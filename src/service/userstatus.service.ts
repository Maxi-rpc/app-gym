import { supabase } from '../utils/supabase';

import {
    CreateUserStatusInput,
    UpdateUserStatusInput,
} from './types/UserStatus';

type UserStatusMutationResponse = {
    data?: { message?: string };
    error: Error | null;
};

async function getAll() {
    const { data: sessionData, error: sessionError } =
        await supabase.auth.getSession();

    if (sessionError) throw sessionError;
    if (!sessionData?.session) throw new Error('No hay sesión activa');

    const session_token = sessionData.session.access_token;

    const { data, error } = await supabase.functions.invoke('user-status-2', {
        headers: {
            Authorization: `Bearer ${session_token}`,
        },
        method: 'GET',
    });

    return { data: data?.data, error: error };
}

async function create(
    formData: CreateUserStatusInput,
): Promise<UserStatusMutationResponse> {
    void formData;
    return {
        data: undefined,
        error: new Error(
            'La administración de estados de usuario estará disponible desde la plataforma.',
        ),
    };
}

async function update(
    formData: UpdateUserStatusInput,
): Promise<UserStatusMutationResponse> {
    void formData;
    return {
        data: undefined,
        error: new Error(
            'La administración de estados de usuario estará disponible desde la plataforma.',
        ),
    };
}

export const userStatusService = {
    getAll,
    create,
    update,
};
