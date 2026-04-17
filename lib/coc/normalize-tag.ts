/** CoC clan tags are uppercase and start with # */
export function normalizeClanTag(raw: string): string {
    const t = raw.trim().toUpperCase().replace(/^#/, '');
    if (!t) return '';
    return `#${t}`;
}

export function clanTagToApiPathSegment(tag: string): string {
    return encodeURIComponent(normalizeClanTag(tag));
}
