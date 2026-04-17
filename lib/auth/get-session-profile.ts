import type { SupabaseClient } from '@supabase/supabase-js';

export type ProfileRow = {
    id: string;
    nombre: string;
    role: 'user' | 'admin' | 'super_admin';
};

export async function getSessionUserWithProfile(supabase: SupabaseClient) {
    const {
        data: { user },
        error: userError
    } = await supabase.auth.getUser();
    if (userError || !user) {
        return { user: null as null, profile: null as null };
    }
    const { data: profile, error: profileError } = await supabase.from('profiles').select('id, nombre, role').eq('id', user.id).maybeSingle();
    if (profileError || !profile) {
        return { user, profile: null as null };
    }
    return { user, profile: profile as ProfileRow };
}
