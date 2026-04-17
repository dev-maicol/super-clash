/* eslint-disable @next/next/no-img-element */
'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import React, { useContext, useState } from 'react';
import { Button } from 'primereact/button';
import { Password } from 'primereact/password';
import { LayoutContext } from '../../../../layout/context/layoutcontext';
import { InputText } from 'primereact/inputtext';
import { classNames } from 'primereact/utils';
import { Message } from 'primereact/message';
import Link from 'next/link';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';

const LoginPage = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { layoutConfig } = useContext(LayoutContext);

    const router = useRouter();
    const searchParams = useSearchParams();
    const nextPath = searchParams.get('next') || '/';

    const containerClassName = classNames('surface-ground flex align-items-center justify-content-center min-h-screen min-w-screen overflow-hidden', {
        'p-input-filled': layoutConfig.inputStyle === 'filled'
    });

    const signIn = async () => {
        setError(null);
        setLoading(true);
        try {
            let supabase;
            try {
                supabase = createBrowserSupabaseClient();
            } catch (e) {
                setError(e instanceof Error ? e.message : 'Configura Supabase en .env');
                return;
            }
            const { error: signError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
            if (signError) {
                setError(signError.message);
                return;
            }
            router.push(nextPath.startsWith('/') ? nextPath : '/');
            router.refresh();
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
                            <div className="text-900 text-3xl font-medium mb-3">Super Clash</div>
                            <span className="text-600 font-medium">Inicia sesión con tu correo</span>
                        </div>

                        {error && <Message className="w-full mb-4" severity="error" text={error} />}

                        <div>
                            <label htmlFor="email1" className="block text-900 text-xl font-medium mb-2">
                                Correo
                            </label>
                            <InputText
                                id="email1"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="correo@dominio.com"
                                className="w-full md:w-30rem mb-5"
                                style={{ padding: '1rem' }}
                            />

                            <label htmlFor="password1" className="block text-900 font-medium text-xl mb-2">
                                Contraseña
                            </label>
                            <Password
                                inputId="password1"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Contraseña"
                                toggleMask
                                className="w-full mb-5"
                                inputClassName="w-full p-3 md:w-30rem"
                                feedback={false}
                                onKeyDown={(e) => e.key === 'Enter' && void signIn()}
                            />

                            <Button label="Entrar" className="w-full p-3 text-xl" loading={loading} onClick={() => void signIn()} />
                            <p className="text-center mt-4 mb-0">
                                <span className="text-600">¿No tienes cuenta? </span>
                                <Link href="/auth/register" style={{ color: 'var(--primary-color)' }} className="font-medium">
                                    Registrarse
                                </Link>
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
