import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getSessionUserWithProfile } from '@/lib/auth/get-session-profile';
import { createServiceRoleClient } from '@/lib/supabase/admin';

async function requireSuperAdmin() {
    const supabase = createServerSupabaseClient();
    const { user, profile } = await getSessionUserWithProfile(supabase);
    if (!user) {
        return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }
    if (!profile || profile.role !== 'super_admin') {
        return NextResponse.json({ error: 'Solo super administradores' }, { status: 403 });
    }
    return { user, profile, supabase };
}

export async function GET() {
    const gate = await requireSuperAdmin();
    if (gate instanceof NextResponse) return gate;

    try {
        const admin = createServiceRoleClient();
        const { data, error } = await admin.auth.admin.listUsers({ perPage: 200 });
        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }

        const ids = data.users.map((u) => u.id);
        const { data: profiles } = await admin.from('profiles').select('id, nombre, role').in('id', ids);

        const profileById = new Map((profiles ?? []).map((p) => [p.id, p]));

        const users = data.users.map((u) => {
            const p = profileById.get(u.id);
            return {
                id: u.id,
                email: u.email,
                created_at: u.created_at,
                nombre: p?.nombre ?? '',
                role: (p?.role as string) ?? 'user'
            };
        });

        return NextResponse.json({ users });
    } catch (e) {
        const message = e instanceof Error ? e.message : 'Error';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function POST(request: Request) {
    const gate = await requireSuperAdmin();
    if (gate instanceof NextResponse) return gate;

    try {
        const body = (await request.json()) as {
            email?: string;
            password?: string;
            nombre?: string;
            role?: string;
        };
        const email = body.email?.trim();
        const password = body.password ?? '';
        const nombre = body.nombre?.trim() ?? '';
        const role = (body.role as 'user' | 'admin' | 'super_admin') ?? 'user';

        if (!email || !password) {
            return NextResponse.json({ error: 'email y password son obligatorios' }, { status: 400 });
        }

        const admin = createServiceRoleClient();
        const { data, error } = await admin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: { nombre }
        });
        if (error || !data.user) {
            return NextResponse.json({ error: error?.message ?? 'No se pudo crear el usuario' }, { status: 400 });
        }

        const { error: upErr } = await admin.from('profiles').update({ nombre: nombre || email.split('@')[0], role }).eq('id', data.user.id);
        if (upErr) {
            return NextResponse.json({ error: upErr.message }, { status: 500 });
        }

        return NextResponse.json({ id: data.user.id });
    } catch (e) {
        const message = e instanceof Error ? e.message : 'Error';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
