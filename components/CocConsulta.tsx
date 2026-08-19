'use client';

import { Button } from 'primereact/button';
import { InputText } from 'primereact/inputtext';
import { Message } from 'primereact/message';
import { Panel } from 'primereact/panel';
import { Toast } from 'primereact/toast';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createBrowserSupabaseClient } from '@/lib/supabase/client';
import type { CocQueryKind } from '@/lib/coc/fetch-coc';
import { Dropdown } from 'primereact/dropdown';
import { Tag } from 'primereact/tag';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Badge } from 'primereact/badge';

type TableName = 'wars' | 'leagues' | 'capitals';

const columnByTable: Record<TableName, string> = {
  wars: 'info_guerra',
  leagues: 'info_liga',
  capitals: 'info_capital'
};

type Props = {
  title: string;
  description: string;
  kind: CocQueryKind;
  persistTable: TableName;
};

export function CocConsulta({ title, description, kind, persistTable }: Props) {
  const [tag, setTag] = useState('');
  const [loading, setLoading] = useState(false);
  const [payload, setPayload] = useState<unknown>(null);
  const [error, setError] = useState<string | null>(null);
  const toast = useRef<Toast>(null);

  const consultar = async () => {
    setError(null);
    setPayload(null);
    setLoading(true);
    try {
      const res = await fetch('/api/coc/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ kind, clanTag: tag })
      });
      const json = (await res.json()) as { data?: unknown; error?: string; body?: unknown };
      if (!res.ok) {
        setError(json.error ?? 'Error en la consulta');
        setPayload(json.body ?? null);
        return;
      }
      // setPayload(json.data ?? null);
      if (res.ok) {
        let data = json.data as any;

        // Si la respuesta tiene la estructura de guerra
        if (data?.clan?.members) {
            // Ordenamos los miembros del clan por posición en el mapa
            data.clan.members.sort((a: any, b: any) => a.mapPosition - b.mapPosition);
        }
        
        if (data?.opponent?.members) {
            // También ordenamos los del oponente por si acaso
            data.opponent.members.sort((a: any, b: any) => a.mapPosition - b.mapPosition);
        }

        setPayload(data);
    }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error');
    } finally {
      setLoading(false);
    }
  };

  const guardar = async () => {
    if (payload == null) {
      toast.current?.show({ severity: 'warn', summary: 'Sin datos', detail: 'Consulta primero la API', life: 3000 });
      return;
    }
    const supabase = createBrowserSupabaseClient();
    const {
      data: { user }
    } = await supabase.auth.getUser();
    if (!user) {
      toast.current?.show({ severity: 'error', summary: 'Sesión', detail: 'No hay usuario', life: 3000 });
      return;
    }
    const col = columnByTable[persistTable];
    const row = { usuario_id: user.id, [col]: payload } as Record<string, unknown>;
    const { error: insErr } = await supabase.from(persistTable).insert(row);
    if (insErr) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: insErr.message, life: 5000 });
      return;
    }
    toast.current?.show({ severity: 'success', summary: 'Guardado', detail: 'Registro creado en el historial', life: 3000 });
  };
  const [clans, setClans] = useState<{ nombre: string; tag: string }[]>([]);
  const load = async () => {
    setLoading(true);
    const supabase = createBrowserSupabaseClient();
    const { data, error } = await supabase.from('clans').select('*').order('created_at', { ascending: false });
    // console.log(data);
    if (error) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: error.message, life: 5000 });
    } else {
      setClans((data as { nombre: string; tag: string }[] | undefined) ?? []);
    }
    setLoading(false);
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="grid">
      <Toast ref={toast} />
      <div className="col-12">
        <div className="card">
          <h4>{title}</h4>
          <p className="text-600 mb-4">{description}</p>
          <div className="flex flex-column md:flex-row gap-3 align-items-end">
            <div className="flex-auto">
              <label htmlFor="coc-tag" className="block text-900 font-medium mb-2">
                Tag del clan
              </label>
              {/* <InputText id="coc-tag" value={tag} onChange={(e) => setTag(e.target.value)} placeholder="#2ABCD..." className="w-full" /> */}
              {/* TODO: Dropdown de clanes y traer los clanes desde supabase */}
              <Dropdown value={tag} options={clans.map((clan) => ({ label: clan.nombre, value: clan.tag }))} optionLabel="label" optionValue="value" className="w-full" placeholder="Selecciona un clan" onChange={(e) => setTag(e.value)} />
            </div>
            <Button label="Consultar API" icon="pi pi-search" loading={loading} onClick={consultar} />
            <Button label="Guardar en historial" icon="pi pi-save" severity="secondary" onClick={guardar} />
          </div>
          {error && (
            <Message className="mt-3 w-full" severity="error" text={error} />
          )}
          {payload != null && (
            <div>
              {/* Renderizado Visual Pro - Solo para Guerra por ahora */}
              {persistTable === 'wars' && <GuerraVisual data={payload} />}

              {/* Aquí podrías añadir otros como:
            persistTable === 'leagues' && <LigaVisual data={payload} /> 
        */}

              {/* Mantenemos el JSON en un Panel colapsable para debug */}
              <Panel header="Datos Crudos (JSON)" className="mt-4" toggleable collapsed>
                <pre className="text-sm overflow-auto surface-ground p-3 border-round" style={{ maxHeight: '20rem' }}>
                  {JSON.stringify(payload, null, 2)}
                </pre>
              </Panel>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Crea esto en un archivo separado o dentro del mismo si prefieres
function GuerraVisual({ data }: { data: any }) {
  if (!data || data.state === 'notInWar') {
    return <Message severity="info" text="El clan no está en guerra actualmente." className="w-full mt-3" />;
  }

  return (
    <div className="mt-4">
      {/* Cabecera Versus */}
      <div className="surface-card p-4 shadow-2 border-round flex flex-column md:flex-row justify-content-between align-items-center mb-4 gap-3">
        <div className="flex align-items-center gap-3 w-full md:w-5">
          <img src={data.clan.badgeUrls.medium} alt="aliado" style={{ width: '60px' }} />
          <div>
            <h2 className="m-0 text-primary">{data.clan.name}</h2>
            <span className="text-500 font-medium">Nivel {data.clan.clanLevel}</span>
          </div>
        </div>

        <div className="text-center w-full md:w-2">
          <div className="text-2xl font-bold mb-2 text-900">VS</div>
          <Tag value={data.state.toUpperCase()} severity={data.state === 'inWar' ? 'danger' : 'warning'} />
        </div>

        <div className="flex align-items-center flex-row-reverse gap-3 text-right w-full md:w-5">
          <img src={data.opponent.badgeUrls.medium} alt="oponente" style={{ width: '60px' }} />
          <div>
            <h2 className="m-0 text-pink-500">{data.opponent.name}</h2>
            <span className="text-500 font-medium">Nivel {data.opponent.clanLevel}</span>
          </div>
        </div>
      </div>

      {/* Estadísticas de Guerra */}
      <div className="grid mb-4">
        <div className="col-12 md:col-6">
          <div className="card mb-0 shadow-1 border-1 surface-border">
            <div className="flex justify-content-between mb-3">
              <div>
                <span className="block text-500 font-medium mb-3">Tamaño</span>
                <div className="text-900 font-bold text-xl">{data.teamSize} vs {data.teamSize}</div>
              </div>
              <div className="flex align-items-center justify-content-center bg-blue-100 border-round" style={{ width: '2.5rem', height: '2.5rem' }}>
                <i className="pi pi-users text-blue-500 text-xl"></i>
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 md:col-6">
          <div className="card mb-0 shadow-1 border-1 surface-border">
            <div className="flex justify-content-between mb-3">
              <div>
                <span className="block text-500 font-medium mb-3">Ataques por Miembro</span>
                <div className="text-900 font-bold text-xl">{data.attacksPerMember}</div>
              </div>
              <div className="flex align-items-center justify-content-center bg-orange-100 border-round" style={{ width: '2.5rem', height: '2.5rem' }}>
                <i className="pi pi-bolt text-orange-500 text-xl"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de Emparejamientos */}
      <div className="card shadow-2 col-12 md:col-8">
        <h5>Informacion de guerra</h5>
        <DataTable value={data.clan.members} responsiveLayout="scroll" className="p-datatable-sm">
          <Column field="mapPosition" header="#" style={{ width: '3rem' }} />
          <Column header="Clan Aliado" body={(m) => (
            <div className="flex align-items-center flex-row-reverse gap-2">
              <span className="font-bold text-blue-600">{m.name}</span>
              <Badge value={`TH ${m.townhallLevel}`} severity="info" />
            </div>
          )} />
          <Column header="vs" className="text-center" body={() => <span className="text-400 font-italic">vs</span>} />
          <Column header="Clan Oponente" body={(m) => {
            const opp = data.opponent.members.find((o: any) => o.mapPosition === m.mapPosition);
            return (
              <div className="flex align-items-center flex-row gap-2 text-right">
                <span className="font-bold text-pink-600">{opp?.name}</span>
                <Badge value={`TH ${opp?.townhallLevel}`} severity="danger" />
              </div>
            );
          }} />
        </DataTable>
      </div>
    </div>
  );
}
