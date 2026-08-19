'use client';

import { PrimeReactProvider } from 'primereact/api';
import { LayoutProvider } from '../layout/context/layoutcontext';
import ThemeHydration from '../layout/ThemeHydration';
import { useEffect, useState } from 'react';

export default function Providers({ children }: { children: React.ReactNode }) {
    const [mounted, setMounted] = useState(false);

    // El useEffect solo se ejecuta en el cliente después del primer renderizado
    useEffect(() => {
        setMounted(true);
    }, []);

    return (
        <PrimeReactProvider>
            <LayoutProvider>
                <ThemeHydration />
                
                {!mounted ? (
                    /* Esta es la "pantalla de seguridad". 
                       Debe ser un div simple que ocupe toda la pantalla 
                       para tapar el salto visual.
                    */
                    <div className="fixed inset-0 z-[9999] flex align-items-center justify-content-center bg-white" 
                         style={{ height: '100vh', width: '100vw', position: 'fixed', top: 0, left: 0, backgroundColor: 'var(--surface-ground, #ffffff)' }}>
                        <i className="pi pi-spin pi-spinner" style={{ fontSize: '2rem', color: 'var(--primary-color)' }}></i>
                    </div>
                ) : (
                    /* Una vez montado, mostramos la app real */
                    children
                )}
            </LayoutProvider>
        </PrimeReactProvider>
    );
}