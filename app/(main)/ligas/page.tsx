'use client';

import { CocConsulta } from '@/components/CocConsulta';

export default function LigasPage() {
    return (
        <CocConsulta
            title="Ligas (CWL)"
            description="Consulta el grupo de liga de guerra del clan (league group). Requiere que el clan esté en guerra de liga."
            kind="leaguegroup"
            persistTable="leagues"
        />
    );
}
