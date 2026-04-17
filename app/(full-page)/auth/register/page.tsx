/* eslint-disable @next/next/no-img-element */
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useContext, useState } from 'react';
import { Button } from 'primereact/button';
import { Password } from 'primereact/password';
import { InputText } from 'primereact/inputtext';
import { classNames } from 'primereact/utils';
import { Message } from 'primereact/message';
import { LayoutContext } from '../../../../layout/context/layoutcontext';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';

export default function RegisterPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [nombre, setNombre] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [info, setInfo] = useState<string | null>(null);
    const { layoutConfig } = useContext(LayoutContext);
    const router = useRouter();

    const containerClassName = classNames('surface-ground flex align-items-center justify-content-center min-h-screen min-w-screen overflow-hidden', {
        'p-input-filled': layoutConfig.inputStyle === 'filled'
    });

    const signUp = async () => {
        setError(null);
        setInfo(null);
        setLoading(true);
        try {
            const supabase = createBrowserSupabaseClient();
            const { error: signError } = await supabase.auth.signUp({
                email: email.trim(),
                password,
                options: {
                    data: { nombre: nombre.trim() || email.split('@')[0] }
                }
            });
            if (signError) {
                setError(signError.message);
                return;
            }
            setInfo('Revisa tu correo para confirmar la cuenta (si está habilitado en Supabase). Puedes iniciar sesión después.');
            setTimeout(() => router.push('/auth/login'), 2500);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={containerClassName}>
            <div className="flex flex-column align-items-center justify-content-center">
                <img src={`/layout/images/logo-${layoutConfig.colorScheme === 'light' ? 'dark' : 'white'}.svg`} alt="Super Clash" className="mb-5 w-6rem flex-shrink-0" />
                <div
                    style={{
                        borderRadius: '56px',
                        padding: '0.3rem',
                        background: 'linear-gradient(180deg, var(--primary-color) 10%, rgba(33, 150, 243, 0) 30%)'
                    }}
                >
                    <div className="w-full surface-card py-8 px-5 sm:px-8" style={{ borderRadius: '53px' }}>
                        <div className="text-center mb-5">
                            <div className="text-900 text-3xl font-medium mb-3">Crear cuenta</div>
                            <span className="text-600 font-medium">Registro con correo y contraseña</span>
                        </div>
                        {error && <Message className="w-full mb-4" severity="error" text={error} />}
                        {info && <Message className="w-full mb-4" severity="success" text={info} />}
                        <label className="block text-900 font-medium mb-2">Nombre</label>
                        <InputText value={nombre} onChange={(e) => setNombre(e.target.value)} className="w-full md:w-30rem mb-4" style={{ padding: '1rem' }} />
                        <label className="block text-900 font-medium mb-2">Correo</label>
                        <InputText type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full md:w-30rem mb-4" style={{ padding: '1rem' }} />
                        <label className="block text-900 font-medium mb-2">Contraseña</label>
                        <Password value={password} onChange={(e) => setPassword(e.target.value)} className="w-full mb-4" inputClassName="w-full p-3 md:w-30rem" toggleMask />
                        <Button label="Registrarse" className="w-full p-3 text-xl" loading={loading} onClick={() => void signUp()} />
                        <p className="text-center mt-4 mb-0">
                            <Link href="/auth/login" style={{ color: 'var(--primary-color)' }} className="font-medium">
                                Volver al login
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
