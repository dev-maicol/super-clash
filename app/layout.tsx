import type { Metadata } from 'next';
import Providers from './providers';
import 'primereact/resources/primereact.css';
import 'primeflex/primeflex.css';
import 'primeicons/primeicons.css';
import '../styles/layout/layout.scss';
import '../styles/demo/Demos.scss';

export const metadata: Metadata = {
    title: 'Super Clash',
    description: 'Panel Clash of Clans + Supabase'
};

interface RootLayoutProps {
    children: React.ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
    return (
        <html lang="es" suppressHydrationWarning>
            <head>
                {/* PrimeReact changeTheme() requiere #theme-css; no usar solo metadata API */}
                {/* eslint-disable-next-line @next/next/no-css-tags */}
                
                <link id="theme-css" href="/themes/lara-light-indigo/theme.css" rel="stylesheet" />
            </head>
            <body>
                <Providers>{children}</Providers>
            </body>
        </html>
    );
}
