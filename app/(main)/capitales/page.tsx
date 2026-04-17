'use client';

import { CocConsulta } from '@/components/CocConsulta';

export default function CapitalesPage() {
    return (
        <CocConsulta
            title="Capital"
            description="Consulta temporadas de asaltos a la capital del clan (capital raid seasons)."
            kind="capitalraidseasons"
            persistTable="capitals"
        />
    );
}
