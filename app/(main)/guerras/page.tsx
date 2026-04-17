'use client';

import { CocConsulta } from '@/components/CocConsulta';

export default function GuerrasPage() {
    return (
        <CocConsulta
            title="Guerras"
            description="Consulta la guerra en curso de un clan (current war). Los resultados se pueden guardar en el historial."
            kind="currentwar"
            persistTable="wars"
        />
    );
}
