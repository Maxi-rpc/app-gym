import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import Carousel from '../../../components/ui/carousel/Carousel';
import PageBreadcrumb from '../../../components/common/PageBreadCrumb';
import { supabase } from '../../../utils/supabase';

type Banner = {
    id: string;
    name: string;
    url: string;
    show_in_terminal: boolean;
    terminal_position: number | null;
};
type Result = { gymId: string; version: number; banners: Banner[] };

export default function TerminalBanners() {
    const [data, setData] = useState<Result | null>(null);
    const [ids, setIds] = useState<string[]>([]);
    const [saved, setSaved] = useState<string[]>([]);
    const [message, setMessage] = useState('');
    const [busy, setBusy] = useState(false);
    const [mobile, setMobile] = useState(false);
    const [staleDraft, setStaleDraft] = useState(false);
    const dirty = JSON.stringify(ids) !== JSON.stringify(saved);
    const load = async () => {
        setBusy(true);
        try {
            const { data: response, error } = await supabase.functions.invoke<{
                data: Result;
            }>('terminal-banners-2', { method: 'GET' });
            if (error || !response?.data)
                throw error ?? new Error('Respuesta inválida');
            const result = response.data;
            const active = result.banners
                .filter((b) => b.show_in_terminal)
                .sort(
                    (a, b) =>
                        (a.terminal_position ?? 0) - (b.terminal_position ?? 0),
                )
                .map((b) => b.id);
            let restored = active;
            let notice = '';
            let stale = false;
            try {
                const raw = sessionStorage.getItem(
                    `terminal-banners-draft:${result.gymId}`,
                );
                if (raw) {
                    const draft = JSON.parse(raw) as {
                        version: number;
                        ids: unknown;
                    };
                    if (
                        draft.version === result.version &&
                        Array.isArray(draft.ids) &&
                        draft.ids.every(
                            (id) =>
                                typeof id === 'string' &&
                                result.banners.some((b) => b.id === id),
                        ) &&
                        new Set(draft.ids).size === draft.ids.length
                    ) {
                        restored = draft.ids as string[];
                        notice =
                            'Se recuperaron los cambios sin guardar de esta sesión.';
                    } else {
                        stale = true;
                        notice =
                            'Hay un borrador anterior que no coincide con la versión actual. Revisá la selección antes de guardar.';
                    }
                }
            } catch {
                notice = 'No se pudo recuperar el borrador anterior.';
            }
            setStaleDraft(stale);
            setData(result);
            setIds(restored);
            setSaved(active);
            setMessage(notice);
        } catch {
            setMessage(
                'No se pudieron cargar los banners. Intentá nuevamente.',
            );
        } finally {
            setBusy(false);
        }
    };
    useEffect(() => {
        const t = window.setTimeout(() => void load(), 0);
        return () => window.clearTimeout(t);
    }, []);
    useEffect(() => {
        const warn = (e: BeforeUnloadEvent) => {
            if (dirty) e.preventDefault();
        };
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [dirty]);
    useEffect(() => {
        if (!data || staleDraft) return;
        try {
            if (!dirty) {
                sessionStorage.removeItem(
                    `terminal-banners-draft:${data.gymId}`,
                );
                return;
            }
            sessionStorage.setItem(
                `terminal-banners-draft:${data.gymId}`,
                JSON.stringify({ version: data.version, ids }),
            );
        } catch {
            /* La selección sigue disponible mientras la vista esté abierta. */
        }
    }, [data, dirty, ids, staleDraft]);
    const save = async () => {
        if (!data) return;
        setBusy(true);
        setMessage('');
        try {
            const { data: response, error } = await supabase.functions.invoke<{
                data: Result;
            }>('terminal-banners-2', {
                method: 'PUT',
                body: { version: data.version, ids },
            });
            if (error) throw error;
            if (!response?.data) throw new Error('Respuesta inválida');
            try {
                sessionStorage.removeItem(
                    `terminal-banners-draft:${data.gymId}`,
                );
            } catch {
                /* Storage puede estar deshabilitado. */
            }
            setData(response.data);
            setIds(ids);
            setSaved(ids);
            setMessage('Cambios guardados.');
        } catch {
            setMessage(
                'No se pudo guardar. Es posible que otro administrador haya realizado cambios; recargá y volvé a revisar la selección.',
            );
        } finally {
            setBusy(false);
        }
    };
    const move = (id: string, delta: number) =>
        setIds((current) => {
            const index = current.indexOf(id);
            const next = index + delta;
            if (index < 0 || next < 0 || next >= current.length) return current;
            const copy = [...current];
            [copy[index], copy[next]] = [copy[next], copy[index]];
            return copy;
        });
    const ordered = ids
        .map((id) => data?.banners.find((b) => b.id === id))
        .filter((b): b is Banner => !!b);
    const available = data?.banners.filter((b) => !ids.includes(b.id)) ?? [];
    return (
        <div>
            <PageBreadcrumb pageTitle="Carrusel de terminal" />
            <div className="rounded-2xl border p-6 dark:border-gray-800 dark:text-white">
                <h1 className="text-xl font-semibold">Carrusel de terminal</h1>
                <p className="my-3">
                    Elegí y ordená los banners que se mostrarán en la terminal.{' '}
                    <Link
                        className="text-brand-500 underline"
                        to="/configurations/images"
                        onClick={(e) => {
                            if (
                                dirty &&
                                !window.confirm(
                                    'Hay cambios sin guardar. ¿Salir?',
                                )
                            )
                                e.preventDefault();
                        }}
                    >
                        Administrar imágenes
                    </Link>
                </p>
                {message && (
                    <p role="status" className="my-3">
                        {message}
                    </p>
                )}
                {staleDraft && data && (
                    <button
                        type="button"
                        onClick={() => {
                            try {
                                sessionStorage.removeItem(
                                    `terminal-banners-draft:${data.gymId}`,
                                );
                            } catch {
                                /* Storage puede estar deshabilitado. */
                            }
                            setStaleDraft(false);
                            setMessage('Borrador anterior descartado.');
                        }}
                    >
                        Descartar borrador anterior
                    </button>
                )}
                {!data && (
                    <button
                        type="button"
                        onClick={() => void load()}
                        disabled={busy || staleDraft}
                    >
                        Reintentar
                    </button>
                )}
                {data && (
                    <>
                        <p>
                            {dirty
                                ? 'Hay cambios sin guardar.'
                                : 'Sin cambios pendientes.'}
                        </p>
                        {[...ordered, ...available].map((b) => {
                            const index = ids.indexOf(b.id);
                            return (
                                <div
                                    key={b.id}
                                    className="my-3 flex flex-wrap items-center gap-3 rounded border p-3"
                                >
                                    <img
                                        src={b.url}
                                        alt=""
                                        className="h-16 w-24 object-cover"
                                    />
                                    <span className="flex-1">{b.name}</span>
                                    <label>
                                        <input
                                            type="checkbox"
                                            disabled={busy || staleDraft}
                                            checked={index >= 0}
                                            onChange={(e) =>
                                                setIds((v) =>
                                                    e.target.checked
                                                        ? [...v, b.id]
                                                        : v.filter(
                                                              (id) =>
                                                                  id !== b.id,
                                                          ),
                                                )
                                            }
                                        />{' '}
                                        Mostrar en terminal
                                    </label>
                                    {index >= 0 && (
                                        <>
                                            <button
                                                type="button"
                                                aria-label={`Subir ${b.name}`}
                                                disabled={
                                                    busy ||
                                                    staleDraft ||
                                                    index === 0
                                                }
                                                onClick={() => move(b.id, -1)}
                                            >
                                                ↑
                                            </button>
                                            <button
                                                type="button"
                                                aria-label={`Bajar ${b.name}`}
                                                disabled={
                                                    busy ||
                                                    index === ids.length - 1
                                                }
                                                onClick={() => move(b.id, 1)}
                                            >
                                                ↓
                                            </button>
                                        </>
                                    )}
                                </div>
                            );
                        })}
                        {!data.banners.length && (
                            <p>No hay banners cargados.</p>
                        )}
                        <div className="my-4 flex gap-3">
                            <button
                                type="button"
                                disabled={!dirty || busy || staleDraft}
                                onClick={() => void save()}
                                className="rounded bg-brand-500 px-4 py-2 text-white disabled:opacity-50"
                            >
                                Guardar cambios
                            </button>
                            <button
                                type="button"
                                disabled={!dirty || busy || staleDraft}
                                onClick={() => {
                                    try {
                                        sessionStorage.removeItem(
                                            `terminal-banners-draft:${data.gymId}`,
                                        );
                                    } catch {
                                        /* Storage puede estar deshabilitado. */
                                    }
                                    setIds(saved);
                                }}
                            >
                                Deshacer
                            </button>
                            <button
                                type="button"
                                disabled={busy || staleDraft}
                                onClick={() => {
                                    if (
                                        !dirty ||
                                        window.confirm(
                                            'Se perderán los cambios sin guardar. ¿Continuar?',
                                        )
                                    ) {
                                        try {
                                            sessionStorage.removeItem(
                                                `terminal-banners-draft:${data.gymId}`,
                                            );
                                        } catch {
                                            /* Storage puede estar deshabilitado. */
                                        }
                                        void load();
                                    }
                                }}
                            >
                                Recargar
                            </button>
                        </div>
                        <h2 className="mt-6 font-semibold">Previsualización</h2>
                        <div className="my-3 flex gap-3">
                            <button
                                type="button"
                                onClick={() => setMobile(false)}
                                aria-pressed={!mobile}
                            >
                                Escritorio
                            </button>
                            <button
                                type="button"
                                onClick={() => setMobile(true)}
                                aria-pressed={mobile}
                            >
                                Celular
                            </button>
                        </div>
                        {ordered.length ? (
                            <div
                                className={
                                    mobile
                                        ? 'aspect-[4/5] w-full max-w-sm'
                                        : 'h-64 w-full max-w-3xl'
                                }
                            >
                                <Carousel
                                    slides={ordered.map((b) => ({
                                        src: b.url,
                                        alt: b.name,
                                    }))}
                                />
                            </div>
                        ) : (
                            <p>La terminal no mostrará banners.</p>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
