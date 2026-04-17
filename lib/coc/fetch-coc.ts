import { clanTagToApiPathSegment } from './normalize-tag';

export type CocQueryKind = 'clan' | 'currentwar' | 'warlog' | 'leaguegroup' | 'capitalraidseasons';

const BASE = process.env.COC_API_BASE_URL ?? 'https://cocproxy.royaleapi.dev';

export function buildCocPath(kind: CocQueryKind, clanTag: string): string {
    const enc = clanTagToApiPathSegment(clanTag);
    switch (kind) {
        case 'clan':
            return `/v1/clans/${enc}`;
        case 'currentwar':
            return `/v1/clans/${enc}/currentwar`;
        case 'warlog':
            return `/v1/clans/${enc}/warlog`;
        case 'leaguegroup':
            return `/v1/clans/${enc}/currentwar/leaguegroup`;
        case 'capitalraidseasons':
            return `/v1/clans/${enc}/capitalraidseasons`;
        default:
            throw new Error('Unsupported kind');
    }
}

export async function fetchCocJson(kind: CocQueryKind, clanTag: string): Promise<Response> {
    const token = process.env.COC_API_TOKEN;
    if (!token) {
        throw new Error('Missing COC_API_TOKEN');
    }
    const path = buildCocPath(kind, clanTag);
    const url = `${BASE.replace(/\/$/, '')}${path}`;
    return fetch(url, {
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json'
        },
        next: { revalidate: 0 }
    });
}
