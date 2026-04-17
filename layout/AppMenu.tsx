/* eslint-disable @next/next/no-img-element */

import React, { useContext } from 'react';
import AppMenuitem from './AppMenuitem';
import { LayoutContext } from './context/layoutcontext';
import { MenuProvider } from './context/menucontext';
import { AppMenuItem } from '@/types';

const AppMenu = () => {
    const { layoutConfig } = useContext(LayoutContext);

    const model: AppMenuItem[] = [
        {
            label: 'Inicio',
            items: [{ label: 'Dashboard', icon: 'pi pi-fw pi-home', to: '/' }]
        },
        {
            label: 'Administración',
            items: [
                { label: 'Usuarios', icon: 'pi pi-fw pi-users', to: '/usuarios' },
                { label: 'Clanes', icon: 'pi pi-fw pi-flag', to: '/clanes' }
            ]
        },
        {
            label: 'Clash of Clans (API)',
            items: [
                { label: 'Guerras', icon: 'pi pi-fw pi-shield', to: '/guerras' },
                { label: 'Ligas', icon: 'pi pi-fw pi-star', to: '/ligas' },
                { label: 'Capital', icon: 'pi pi-fw pi-building', to: '/capitales' }
            ]
        },
        // {
        //     label: 'Cuenta',
        //     items: [
        //         { label: 'Iniciar sesión', icon: 'pi pi-fw pi-sign-in', to: '/auth/login' },
        //         { label: 'Registro', icon: 'pi pi-fw pi-user-plus', to: '/auth/register' }
        //     ]
        // }
    ];

    return (
        <MenuProvider>
            <ul className="layout-menu">
                {model.map((item, i) => {
                    return !item?.seperator ? <AppMenuitem item={item} root={true} index={i} key={item.label} /> : <li className="menu-separator" key={`sep-${i}`}></li>;
                })}

                {/* <a href="https://developer.clashofclans.com" target="_blank" rel="noreferrer" style={{ cursor: 'pointer' }}>
                    <img
                        alt="CoC API"
                        className="w-full mt-3"
                        src={`/layout/images/banner-primeblocks${layoutConfig.colorScheme === 'light' ? '' : '-dark'}.png`}
                    />
                </a> */}
            </ul>
        </MenuProvider>
    );
};

export default AppMenu;
