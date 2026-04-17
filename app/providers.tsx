'use client';

import { PrimeReactProvider } from 'primereact/api';
import { LayoutProvider } from '../layout/context/layoutcontext';
import ThemeHydration from '../layout/ThemeHydration';

export default function Providers({ children }: { children: React.ReactNode }) {
    return (
        <PrimeReactProvider>
            <LayoutProvider>
                <ThemeHydration />
                {children}
            </LayoutProvider>
        </PrimeReactProvider>
    );
}
