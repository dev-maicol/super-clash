'use client';

import { Button } from 'primereact/button';
import { Column } from 'primereact/column';
import { DataTable } from 'primereact/datatable';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { InputNumber } from 'primereact/inputnumber';
import { InputText } from 'primereact/inputtext';
import { Toast } from 'primereact/toast';
import React, { useEffect, useRef, useState } from 'react';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import { clanTagToApiPathSegment, normalizeClanTag } from '@/lib/coc/normalize-tag';
import { log } from 'console';
import { buildCocPath, fetchCocJson } from '@/lib/coc/fetch-coc';
import { CocConsulta } from '@/components/CocConsulta';


type Estado = 'habilitado' | 'deshabilitado';

type ClanRow = {
    id: string;
    nombre: string;
    tag: string;
    estado: Estado;
    limite_consultas: number;
    created_at: string;
};

const estadoOptions = [
    { label: 'Habilitado', value: 'habilitado' as Estado },
    { label: 'Deshabilitado', value: 'deshabilitado' as Estado }
];

const empty: Omit<ClanRow, 'id' | 'created_at'> = {
    nombre: '',
    tag: '',
    estado: 'habilitado',
    limite_consultas: 100
};

export default function ClanesPage() {
    const [rows, setRows] = useState<ClanRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [dialog, setDialog] = useState(false);
    const [editing, setEditing] = useState<ClanRow | null>(null);
    const [form, setForm] = useState(empty);
    const toast = useRef<Toast>(null);

    const [isNombreDisabled, setIsNombreDisabled] = useState(false);
    const [isTagDisabled, setIsTagDisabled] = useState(true);

    const load = async () => {
        setLoading(true);
        const supabase = createBrowserSupabaseClient();
        const { data, error } = await supabase.from('clans').select('*').order('created_at', { ascending: false });
        if (error) {
            toast.current?.show({ severity: 'error', summary: 'Error', detail: error.message, life: 5000 });
        } else {
            setRows((data as ClanRow[]) ?? []);
        }
        setLoading(false);
    };

    useEffect(() => {
        void load();
    }, []);

    const openNew = () => {
        setEditing(null);
        setForm(empty);
        setDialog(true);
        setIsNombreDisabled(false); // <--- Aquí lo deshabilitas
    };

    const openEdit = (r: ClanRow) => {
        setEditing(r);
        setForm({
            nombre: r.nombre,
            tag: r.tag,
            estado: r.estado,
            limite_consultas: r.limite_consultas
        });
        setDialog(true);
    };

    const consultarClan = async () => {
        // setError(null);
        // setPayload(null);
        setLoading(true);
        const tag = normalizeClanTag(form.tag)
        setLoading(true);
        try {
          const res = await fetch('/api/coc/query', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ kind: 'clan', clanTag: tag })
          });
          const json = (await res.json()) as { data?: unknown; error?: string; body?: unknown };
        //   console.log(json.data);
        if (res.ok && json.data) {
            // 1. Extraemos el nombre de la respuesta
            const nombreApi = (json.data as any).name;
        
            // 2. Actualizamos el estado del formulario
            setForm((f) => ({
                ...f,          // Mantiene el tag, estado y limite_consultas intactos
                nombre: nombreApi // Sobreescribe solo el nombre
            }));

            setIsNombreDisabled(true); // <--- Aquí lo deshabilitas
        
            // Opcional: Mostrar un mensaje de éxito
            toast.current?.show({ 
                severity: 'success', 
                summary: 'Clan encontrado', 
                detail: nombreApi 
            });
        }else{
            // Opcional: Mostrar un mensaje de éxito
            toast.current?.show({ 
                severity: 'error', 
                summary: 'Clan no encontrado', 
                detail: 'Verifique el tag del clan' 
            });
        }
          
          if (!res.ok) {
            // setError(json.error ?? 'Error en la consulta');
            // setPayload(json.body ?? null);
            return;
          }
        //   setPayload(json.data ?? null);
        
        } catch (e) {
        //   setError(e instanceof Error ? e.message : 'Error');
        } finally {
            setLoading(false);
            setLoading(false);
        }
      };
    
    const limpiarTagNombre = async () => {
        setLoading(true);
        setForm((f) => ({
            ...f,          // Mantiene el tag, estado y limite_consultas intactos
            nombre: '' // Sobreescribe solo el nombre
        }));
        setForm((f) => ({
            ...f,          // Mantiene el tag, estado y limite_consultas intactos
            tag: '' // Sobreescribe solo el nombre
        }));
        setIsNombreDisabled(false); // <--- Aquí lo deshabilitas
        setLoading(false);
      };

    const save = async () => {
        setLoading(true);
        const supabase = createBrowserSupabaseClient();
        const tag = normalizeClanTag(form.tag);
        if (!form.nombre.trim() || !tag) {
            toast.current?.show({ severity: 'warn', summary: 'Validación', detail: 'Nombre y tag son obligatorios', life: 4000 });
            return;
        }
        if (editing) {
            const { error } = await supabase
                .from('clans')
                .update({
                    nombre: form.nombre.trim(),
                    tag,
                    estado: form.estado,
                    limite_consultas: form.limite_consultas
                })
                .eq('id', editing.id);
            if (error) {
                toast.current?.show({ severity: 'error', summary: 'Error', detail: error.message, life: 5000 });
                return;
            }
            toast.current?.show({ severity: 'success', summary: 'Actualizado', life: 2500 });
        } else {
            const { error } = await supabase.from('clans').insert({
                nombre: form.nombre.trim(),
                tag,
                estado: form.estado,
                limite_consultas: form.limite_consultas
            });
            if (error) {
                toast.current?.show({ severity: 'error', summary: 'Error', detail: error.message, life: 5000 });
                return;
            }
            toast.current?.show({ severity: 'success', summary: 'Creado', life: 2500 });
        }
        setLoading(false);
        setDialog(false);
        await load();
    };

    const remove = async (r: ClanRow) => {
        if (!confirm(`¿Eliminar el clan ${r.tag}?`)) return;
        const supabase = createBrowserSupabaseClient();
        const { error } = await supabase.from('clans').delete().eq('id', r.id);
        if (error) {
            toast.current?.show({ severity: 'error', summary: 'Error', detail: error.message, life: 5000 });
            return;
        }
        toast.current?.show({ severity: 'success', summary: 'Eliminado', life: 2500 });
        await load();
    };

    return (
        <div className="card">
            <Toast ref={toast} />
            <div className="flex justify-content-between align-items-center mb-4">
                <h2 className="m-0">Clanes</h2>
                <Button label="Nuevo clan" icon="pi pi-plus" onClick={openNew} />
            </div>
            <DataTable value={rows} loading={loading} paginator rows={10} emptyMessage="No hay clanes registrados">
                <Column field="nombre" header="Nombre" sortable />
                <Column field="tag" header="Tag" sortable />
                <Column field="estado" header="Estado" sortable />
                <Column field="limite_consultas" header="Límite consultas" sortable />
                <Column
                    header="Acciones"
                    body={(r: ClanRow) => (
                        <div className="flex gap-2">
                            <Button icon="pi pi-pencil" rounded text onClick={() => openEdit(r)} />
                            <Button icon="pi pi-trash" rounded text severity="danger" onClick={() => void remove(r)} />
                        </div>
                    )}
                />
            </DataTable>

            <Dialog
                header={editing ? 'Editar clan' : 'Nuevo clan'}
                visible={dialog}
                style={{ width: '28rem' }}
                onHide={() => setDialog(false)}
                footer={
                    <div>
                        <Button label="Cancelar" text onClick={() => setDialog(false)} />
                        <Button label="Guardar" icon="pi pi-check" onClick={() => void save()} loading={loading} />
                    </div>
                }
            >
                <label className="block mb-2 font-medium">Tag</label>
                <div className="p-inputgroup flex-1 mb-3">
                    {/* <InputText placeholder="Keyword" />
                    <Button icon="pi pi-search" className="p-button-warning" /> */}
                    <InputText value={form.tag} onChange={(e) => setForm((f) => ({ ...f, tag: e.target.value }))} className="" placeholder="2ABC..." readOnly={isNombreDisabled} />
                    <Button label="" className="p-button-success" rounded text icon="pi pi-search" onClick={() => void consultarClan()} tooltip="Buscar clan" tooltipOptions={{ position: 'bottom', mouseTrack: true, mouseTrackTop: 15 }} loading={loading} />
                    <Button label="" className="p-button-danger" rounded text icon="pi pi-trash" onClick={() => void limpiarTagNombre()} tooltip="Limpiar valores" tooltipOptions={{ position: 'bottom', mouseTrack: true, mouseTrackTop: 15 }} />
                </div>
                {/* todo: agregar boton para consultar el tag del clan desde la api de royaleapi y traer el nombre del clan  y agregar el nombre del clan al input nombre*/}
                <label className="block mb-2 font-medium">Nombre</label>
                <InputText value={form.nombre} onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))} className="w-full mb-3" readOnly />
                <label className="block mb-2 font-medium">Estado</label>
                <Dropdown value={form.estado} options={estadoOptions} onChange={(e) => setForm((f) => ({ ...f, estado: e.value }))} className="w-full mb-3" />
                <label className="block mb-2 font-medium">Límite de consultas</label>
                <InputNumber value={form.limite_consultas} onValueChange={(e) => setForm((f) => ({ ...f, limite_consultas: e.value ?? 0 }))} className="w-full" min={0} />
            </Dialog>
        </div>
    );
}
