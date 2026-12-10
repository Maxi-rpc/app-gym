import { supabase } from '../utils/supabase';

import {
    CreateMembershipStatusInput,
    UpdateMembershipStatusInput,
} from './types/MembershipStatus';

type MembershipStatusMutationResponse = {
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
        'membership-status-2',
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
    formData: CreateMembershipStatusInput,
): Promise<MembershipStatusMutationResponse> {
    void formData;
    return {
        data: undefined,
        error: new Error(
            'La administración de estados de membresía estará disponible desde la plataforma.',
        ),
    };
}

async function update(
    formData: UpdateMembershipStatusInput,
): Promise<MembershipStatusMutationResponse> {
    void formData;
    return {
        data: undefined,
        error: new Error(
            'La administración de estados de membresía estará disponible desde la plataforma.',
        ),
    };
}

export const membershipStatusService = {
    getAll,
    create,
    update,
};
