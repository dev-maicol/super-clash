import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getSessionUserWithProfile } from '@/lib/auth/get-session-profile';
import type { CocQueryKind } from '@/lib/coc/fetch-coc';
import { fetchCocJson } from '@/lib/coc/fetch-coc';

const KINDS: CocQueryKind[] = ['clan', 'currentwar', 'warlog', 'leaguegroup', 'capitalraidseasons'];

export async function POST(request: Request) {
    try {
        const supabase = createServerSupabaseClient();
        const { user } = await getSessionUserWithProfile(supabase);
        if (!user) {
            return NextResponse.json({ error: 'No autenticado' }, { status: 401 });
        }

        const body = (await request.json()) as { kind?: string; clanTag?: string };
        const kind = body.kind as CocQueryKind;
        const clanTag = typeof body.clanTag === 'string' ? body.clanTag : '';

        // console.log({kind, clanTag});
        

        if (!kind || !KINDS.includes(kind)) {
            return NextResponse.json({ error: 'kind inválido' }, { status: 400 });
        }
        if (!clanTag.trim()) {
            return NextResponse.json({ error: 'clanTag requerido' }, { status: 400 });
        }

        const res = await fetchCocJson(kind, clanTag);
        const text = await res.text();
        let json: unknown = null;
        try {
            json = text ? JSON.parse(text) : null;
        } catch {
            json = { raw: text };
        }

        if (!res.ok) {
            return NextResponse.json(
                {
                    error: 'Error API CoC',
                    status: res.status,
                    body: json
                },
                { status: res.status >= 400 && res.status < 600 ? res.status : 502 }
            );
        }

        return NextResponse.json({ data: json });
    } catch (e) {
        const message = e instanceof Error ? e.message : 'Error desconocido';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}
