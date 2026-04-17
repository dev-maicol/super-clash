'use client';

import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputText } from 'primereact/inputtext';
import { Message } from 'primereact/message';
import { Password } from 'primereact/password';
import { Toast } from 'primereact/toast';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';

type Role = 'user' | 'admin' | 'super_admin';

type Row = {
    id: string;
    email: string | undefined;
    nombre: string;
    role: string;
    created_at: string | undefined;
};

const roleOptions = [
    { label: 'Usuario', value: 'user' as Role },
    { label: 'Administrador', value: 'admin' as Role },
    { label: 'Super admin', value: 'super_admin' as Role }
];

export default function UsuariosPage() {
    const [allowed, setAllowed] = useState<boolean | null>(null);
    const [rows, setRows] = useState<Row[]>([]);
    const [loading, setLoading] = useState(false);
    const [dialog, setDialog] = useState(false);
    const [editRow, setEditRow] = useState<Row | null>(null);
    const [nombre, setNombre] = useState('');
    const [role, setRole] = useState<Role>('user');
    const [newEmail, setNewEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [newNombre, setNewNombre] = useState('');
    const [newRole, setNewRole] = useState<Role>('user');
    const toast = useRef<Toast>(null);

    const loadProfile = useCallback(async () => {
        const supabase = createBrowserSupabaseClient();
        const {
            data: { user }
        } = await supabase.auth.getUser();
        if (!user) {
            setAllowed(false);
            return;
        }
        const { data } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle();
        setAllowed(data?.role === 'super_admin');
    }, []);

    const loadUsers = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/admin/users', { credentials: 'include' });
            const json = (await res.json()) as { users?: Row[]; error?: string };
            if (!res.ok) {
                toast.current?.show({ severity: 'error', summary: 'Error', detail: json.error ?? 'No se pudo cargar', life: 5000 });
                return;
            }
            setRows(json.users ?? []);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadProfile();
    }, [loadProfile]);

    useEffect(() => {
        if (allowed) void loadUsers();
    }, [allowed, loadUsers]);

    const openCreate = () => {
        setNewEmail('');
        setNewPassword('');
        setNewNombre('');
        setNewRole('user');
        setDialog(true);
        setEditRow(null);
    };

    const openEdit = (r: Row) => {
        setEditRow(r);
        setNombre(r.nombre);
        setRole((r.role as Role) ?? 'user');
        setDialog(true);
    };

    const save = async () => {
        if (editRow) {
            const res = await fetch(`/api/admin/users/${editRow.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ nombre, role })
            });
            const json = (await res.json()) as { error?: string };
            if (!res.ok) {
                toast.current?.show({ severity: 'error', summary: 'Error', detail: json.error, life: 5000 });
                return;
            }
            toast.current?.show({ severity: 'success', summary: 'Listo', detail: 'Usuario actualizado', life: 3000 });
        } else {
            const res = await fetch('/api/admin/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({
                    email: newEmail,
                    password: newPassword,
                    nombre: newNombre,
                    role: newRole
                })
            });
            const json = (await res.json()) as { error?: string };
            if (!res.ok) {
                toast.current?.show({ severity: 'error', summary: 'Error', detail: json.error, life: 5000 });
                return;
            }
            toast.current?.show({ severity: 'success', summary: 'Listo', detail: 'Usuario creado', life: 3000 });
        }
        setDialog(false);
        await loadUsers();
    };

    const remove = async (r: Row) => {
        if (!confirm(`¿Eliminar a ${r.email}?`)) return;
        const res = await fetch(`/api/admin/users/${r.id}`, { method: 'DELETE', credentials: 'include' });
        const json = (await res.json()) as { error?: string };
        if (!res.ok) {
            toast.current?.show({ severity: 'error', summary: 'Error', detail: json.error, life: 5000 });
            return;
        }
        toast.current?.show({ severity: 'success', summary: 'Eliminado', life: 3000 });
        await loadUsers();
    };

    if (allowed === false) {
        return (
            <div className="card">
                <Message severity="warn" text="Solo los super administradores pueden gestionar usuarios." />
            </div>
        );
    }

    if (allowed === null) {
        return <div className="card">Cargando permisos…</div>;
    }

    return (
        <div className="card">
            <Toast ref={toast} />
            <div className="flex justify-content-between align-items-center mb-4">
                <h2 className="m-0">Usuarios</h2>
                <Button label="Nuevo usuario" icon="pi pi-plus" onClick={openCreate} />
            </div>
            <DataTable value={rows} loading={loading} paginator rows={10} emptyMessage="Sin usuarios">
                <Column field="email" header="Correo" sortable />
                <Column field="nombre" header="Nombre" sortable />
                <Column field="role" header="Rol" sortable />
                <Column
                    header="Acciones"
                    body={(r: Row) => (
                        <div className="flex gap-2">
                            <Button icon="pi pi-pencil" rounded text onClick={() => openEdit(r)} />
                            <Button icon="pi pi-trash" rounded text severity="danger" onClick={() => remove(r)} />
                        </div>
                    )}
                />
            </DataTable>

            <Dialog
                header={editRow ? 'Editar usuario' : 'Nuevo usuario'}
                visible={dialog}
                style={{ width: '32rem' }}
                onHide={() => setDialog(false)}
                footer={
                    <div>
                        <Button label="Cancelar" icon="pi pi-times" text onClick={() => setDialog(false)} />
                        <Button label="Guardar" icon="pi pi-check" onClick={() => void save()} />
                    </div>
                }
            >
                {editRow ? (
                    <>
                        <p className="text-sm text-600 mb-3">{editRow.email}</p>
                        <label className="block mb-2 font-medium">Nombre</label>
                        <InputText value={nombre} onChange={(e) => setNombre(e.target.value)} className="w-full mb-3" />
                        <label className="block mb-2 font-medium">Rol</label>
                        <Dropdown value={role} options={roleOptions} onChange={(e) => setRole(e.value)} className="w-full" />
                    </>
                ) : (
                    <>
                        <label className="block mb-2 font-medium">Correo</label>
                        <InputText value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className="w-full mb-3" type="email" />
                        <label className="block mb-2 font-medium">Contraseña</label>
                        <Password value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full mb-3" inputClassName="w-full" toggleMask feedback={false} />
                        <label className="block mb-2 font-medium">Nombre</label>
                        <InputText value={newNombre} onChange={(e) => setNewNombre(e.target.value)} className="w-full mb-3" />
                        <label className="block mb-2 font-medium">Rol</label>
                        <Dropdown value={newRole} options={roleOptions} onChange={(e) => setNewRole(e.value)} className="w-full" />
                    </>
                )}
            </Dialog>
        </div>
    );
}
