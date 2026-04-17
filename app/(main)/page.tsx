'use client';

import Link from 'next/link';
import { Button } from 'primereact/button';
import React from 'react';

const cards = [
    { title: 'Usuarios', desc: 'CRUD y roles (super admin)', href: '/usuarios', icon: 'pi-users', color: 'bg-blue-100 text-blue-600' },
    { title: 'Clanes', desc: 'CRUD local con tag y límites', href: '/clanes', icon: 'pi-flag', color: 'bg-green-100 text-green-600' },
    { title: 'Guerras', desc: 'Consulta guerra actual (API)', href: '/guerras', icon: 'pi-shield', color: 'bg-orange-100 text-orange-600' },
    { title: 'Ligas', desc: 'Grupo CWL (API)', href: '/ligas', icon: 'pi-star', color: 'bg-purple-100 text-purple-600' },
    { title: 'Capital', desc: 'Temporadas de capital (API)', href: '/capitales', icon: 'pi-building', color: 'bg-cyan-100 text-cyan-600' }
];

export default function DashboardPage() {
    return (
        <div className="grid">
            <div className="col-12">
                <div className="card">
                    <h2 className="mt-0">Bienvenido a Super Clash</h2>
                    <p className="text-600 line-height-3 mb-0">
                        Gestiona usuarios y clanes en Supabase, y consulta datos oficiales de Clash of Clans a través del proxy de{' '}
                        <a href="https://docs.royaleapi.com/proxy.html" target="_blank" rel="noreferrer">
                            RoyaleAPI
                        </a>
                        . El token de la API solo se usa en el servidor (variables de entorno en Vercel).
                    </p>
                </div>
            </div>
            {cards.map((c) => (
                <div key={c.href} className="col-12 md:col-6 lg:col-4">
                    <div className="card h-full flex flex-column">
                        <div className={`flex align-items-center justify-content-center border-circle w-3rem h-3rem ${c.color} mb-3`}>
                            <i className={`pi ${c.icon} text-xl`} />
                        </div>
                        <h4 className="mb-2">{c.title}</h4>
                        <p className="text-600 flex-grow-1">{c.desc}</p>
                        <Link href={c.href}>
                            <Button label="Abrir" icon="pi pi-arrow-right" iconPos="right" className="w-full mt-2" outlined />
                        </Link>
                    </div>
                </div>
            ))}
        </div>
    );
}
