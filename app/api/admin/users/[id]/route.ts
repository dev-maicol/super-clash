import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getSessionUserWithProfile } from '@/lib/auth/get-session-profile';
import { createServiceRoleClient } from '@/lib/supabase/admin';

type Ctx = { params: { id: string } };

async function requireSuperAdmin() {
    const supabase = createServerSupabaseClient();
    const { user, profile } = await getSessionUserWithProfile(supabase);
    if (!user) {
        return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
    }
    if (!profile || profile.role !== 'super_admin') {
        return NextResponse.json({ error: 'Solo super administradores' }, { status: 403 });
    }
    return { user, profile };
}

export async function PATCH(request: Request, { params }: Ctx) {
    const gate = await requireSuperAdmin();
    if (gate instanceof NextResponse) return gate;

    const id = params.id;
    if (!id) {
        return NextResponse.json({ error: 'id requerido' }, { status: 400 });
    }

    try {
        const body = (await request.json()) as { nombre?: string; role?: string };
        const admin = createServiceRoleClient();
        const patch: Record<string, string> = {};
        if (typeof body.nombre === 'string') patch.nombre = body.nombre;
        if (body.role === 'user' || body.role === 'admin' || body.role === 'super_admin') patch.role = body.role;

        if (Object.keys(patch).length === 0) {
            return NextResponse.json({ error: 'Sin cambios' }, { status: 400 });
        }

        const { error } = await admin.from('profiles').update(patch).eq('id', id);
        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }
        return NextResponse.json({ ok: true });
    } catch (e) {
        const message = e instanceof Error ? e.message : 'Error';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

export async function DELETE(_request: Request, { params }: Ctx) {
    const gate = await requireSuperAdmin();
    if (gate instanceof NextResponse) return gate;

    const id = params.id;
    if (!id) {
        return NextResponse.json({ error: 'id requerido' }, { status: 400 });
    }
    if (id === gate.user.id) {
        return NextResponse.json({ error: 'No puedes eliminarte a ti mismo' }, { status: 400 });
    }

    try {
        const admin = createServiceRoleClient();
        const { error } = await admin.auth.admin.deleteUser(id);
        if (error) {
            return NextResponse.json({ error: error.message }, { status: 500 });
        }
        return NextResponse.json({ ok: true });
    } catch (e) {
        const message = e instanceof Error ? e.message : 'Error';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
