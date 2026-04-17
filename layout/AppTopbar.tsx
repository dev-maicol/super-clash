/* eslint-disable @next/next/no-img-element */

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { classNames } from 'primereact/utils';
import React, { forwardRef, useContext, useImperativeHandle, useRef, useState } from 'react';
import { AppTopbarRef } from '@/types';
import { LayoutContext } from './context/layoutcontext';
import { PrimeReactContext } from 'primereact/api';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';

const AppTopbar = forwardRef<AppTopbarRef>((props, ref) => {
    const { layoutConfig, layoutState, onMenuToggle, showProfileSidebar, setLayoutConfig } = useContext(LayoutContext);
    const { changeTheme } = useContext(PrimeReactContext);
    const menubuttonRef = useRef(null);
    const topbarmenuRef = useRef(null);
    const topbarmenubuttonRef = useRef(null);
    const router = useRouter();
    const [loggingOut, setLoggingOut] = useState(false);

    useImperativeHandle(ref, () => ({
        menubutton: menubuttonRef.current,
        topbarmenu: topbarmenuRef.current,
        topbarmenubutton: topbarmenubuttonRef.current
    }));

    const toggleColorScheme = () => {
        const goDark = layoutConfig.colorScheme !== 'dark';
        const t = layoutConfig.theme;
        let next = t;
        if (t.includes('lara-light')) {
            next = t.replace('lara-light', 'lara-dark');
        } else if (t.includes('lara-dark')) {
            next = t.replace('lara-dark', 'lara-light');
        } else if (t.includes('-light')) {
            next = t.replace('-light', '-dark');
        } else if (t.includes('-dark')) {
            next = t.replace('-dark', '-light');
        }
        changeTheme?.(layoutConfig.theme, next, 'theme-css', () => {
            setLayoutConfig((prev) => ({
                ...prev,
                theme: next,
                colorScheme: goDark ? 'dark' : 'light'
            }));
        });
    };

    const logout = async () => {
        setLoggingOut(true);
        try {
            const supabase = createBrowserSupabaseClient();
            await supabase.auth.signOut();
        } finally {
            setLoggingOut(false);
            router.push('/auth/login');
            router.refresh();
        }
    };

    return (
        <div className="layout-topbar">
            <Link href="/" className="layout-topbar-logo">
                <img src={`/layout/images/logo-${layoutConfig.colorScheme !== 'light' ? 'white' : 'dark'}.svg`} width="47.22px" height={'35px'} alt="logo" />
                <span>Super Clash</span>
            </Link>

            <button ref={menubuttonRef} type="button" className="p-link layout-menu-button layout-topbar-button" onClick={onMenuToggle}>
                <i className="pi pi-bars" />
            </button>

            <button ref={topbarmenubuttonRef} type="button" className="p-link layout-topbar-menu-button layout-topbar-button" onClick={showProfileSidebar}>
                <i className="pi pi-ellipsis-v" />
            </button>

            <div ref={topbarmenuRef} className={classNames('layout-topbar-menu', { 'layout-topbar-menu-mobile-active': layoutState.profileSidebarVisible })}>
                <button type="button" className="p-link layout-topbar-button" onClick={toggleColorScheme} title="Cambiar tema claro/oscuro">
                    <i className={layoutConfig.colorScheme === 'dark' ? 'pi pi-sun' : 'pi pi-moon'}></i>
                    <span>{layoutConfig.colorScheme === 'dark' ? 'Claro' : 'Oscuro'}</span>
                </button>
                <button type="button" className="p-link layout-topbar-button" onClick={() => logout()} disabled={loggingOut}>
                    <i className="pi pi-sign-out"></i>
                    <span>{loggingOut ? 'Saliendo…' : 'Cerrar sesión'}</span>
                </button>
            </div>
        </div>
    );
});

AppTopbar.displayName = 'AppTopbar';

export default AppTopbar;
