import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router';
import Carousel from '../../../components/ui/carousel/Carousel';
import PageBreadcrumb from '../../../components/common/PageBreadCrumb';
import PageMeta from '../../../components/common/PageMeta';
import Button from '../../../components/ui/button/Button';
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
    const previewTabId = useId();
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
            <PageMeta
                title="App Gym - Carrusel de terminal"
                description="Configuración de banners de la terminal"
            />
            <PageBreadcrumb pageTitle="Carrusel de terminal" />
            <div className="rounded-2xl border border-gray-200 bg-white px-5 py-7 dark:border-gray-800 dark:bg-white/3 xl:px-10 xl:py-12">
                <div className="mb-8 text-center">
                    <h1 className="mb-4 text-theme-xl font-semibold text-gray-800 dark:text-white/90 sm:text-2xl">
                        Carrusel de terminal
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 sm:text-base">
                        Elegí y ordená los banners que se mostrarán en la
                        terminal.{' '}
                        <Link
                            className="font-medium text-brand-500 underline hover:text-brand-600 dark:text-brand-400"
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
                </div>
                {message && (
                    <p
                        role="status"
                        className="mb-5 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
                    >
                        {message}
                    </p>
                )}
                {staleDraft && data && (
                    <Button
                        size="sm"
                        variant="outline"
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
                    </Button>
                )}
                {!data && (
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => void load()}
                        disabled={busy || staleDraft}
                    >
                        {busy ? 'Cargando...' : 'Reintentar'}
                    </Button>
                )}
                {data && (
                    <>
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
                                Banners disponibles
                            </h2>
                            <p
                                className={`text-sm ${dirty ? 'font-medium text-warning-600 dark:text-warning-400' : 'text-gray-500 dark:text-gray-400'}`}
                            >
                                {dirty
                                    ? 'Hay cambios sin guardar.'
                                    : 'Sin cambios pendientes.'}
                            </p>
                        </div>
                        {[...ordered, ...available].map((b) => {
                            const index = ids.indexOf(b.id);
                            return (
                                <div
                                    key={b.id}
                                    className="mb-3 flex flex-wrap items-center gap-4 rounded-xl border border-gray-200 bg-gray-50/50 p-4 dark:border-gray-800 dark:bg-gray-900/50"
                                >
                                    <img
                                        src={b.url}
                                        alt=""
                                        className="h-16 w-24 shrink-0 rounded-lg bg-gray-100 object-cover dark:bg-gray-800"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <span className="block break-words text-sm font-medium text-gray-800 dark:text-white/90">
                                            {b.name}
                                        </span>
                                        {index >= 0 && (
                                            <span className="mt-1 block text-xs text-gray-500 dark:text-gray-400">
                                                Posición {index + 1}
                                            </span>
                                        )}
                                    </div>
                                    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                                        <input
                                            type="checkbox"
                                            className="size-4 accent-brand-500 disabled:cursor-not-allowed"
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
                                        />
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
                                                className="inline-flex size-9 items-center justify-center rounded-lg border border-gray-300 text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
                                                onClick={() => move(b.id, -1)}
                                            >
                                                ↑
                                            </button>
                                            <button
                                                type="button"
                                                aria-label={`Bajar ${b.name}`}
                                                disabled={
                                                    busy ||
                                                    staleDraft ||
                                                    index === ids.length - 1
                                                }
                                                className="inline-flex size-9 items-center justify-center rounded-lg border border-gray-300 text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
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
                            <p className="rounded-xl border border-dashed border-gray-300 px-6 py-12 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
                                No hay banners cargados. Agregá imágenes para
                                poder seleccionarlas.
                            </p>
                        )}
                        <div className="mb-8 mt-5 flex flex-wrap gap-3">
                            <Button
                                size="sm"
                                disabled={!dirty || busy || staleDraft}
                                onClick={() => void save()}
                            >
                                Guardar cambios
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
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
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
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
                            </Button>
                        </div>
                        <section
                            aria-labelledby={`${previewTabId}-heading`}
                            className="rounded-xl border border-gray-200 p-4 dark:border-gray-800 sm:p-6"
                        >
                            <h2
                                id={`${previewTabId}-heading`}
                                className="text-lg font-semibold text-gray-800 dark:text-white/90"
                            >
                                Previsualización
                            </h2>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Revisá cómo se verán los banners seleccionados
                                en la terminal.
                            </p>
                            <div className="mt-4 border-b border-gray-200 dark:border-gray-800">
                                <div
                                    role="tablist"
                                    aria-label="Tamaño de previsualización"
                                    className="-mb-px flex gap-2"
                                    onKeyDown={(event) => {
                                        if (
                                            ![
                                                'ArrowLeft',
                                                'ArrowRight',
                                                'Home',
                                                'End',
                                            ].includes(event.key)
                                        )
                                            return;
                                        event.preventDefault();
                                        const nextMobile =
                                            event.key === 'Home'
                                                ? false
                                                : event.key === 'End'
                                                  ? true
                                                  : !mobile;
                                        setMobile(nextMobile);
                                        document
                                            .getElementById(
                                                `${previewTabId}-${nextMobile ? 'mobile' : 'desktop'}`,
                                            )
                                            ?.focus();
                                    }}
                                >
                                    {[
                                        {
                                            id: 'desktop',
                                            label: 'Escritorio',
                                            isMobile: false,
                                        },
                                        {
                                            id: 'mobile',
                                            label: 'Celular',
                                            isMobile: true,
                                        },
                                    ].map((tab) => {
                                        const selected =
                                            mobile === tab.isMobile;
                                        return (
                                            <button
                                                key={tab.id}
                                                type="button"
                                                role="tab"
                                                id={`${previewTabId}-${tab.id}`}
                                                aria-selected={selected}
                                                aria-controls={`${previewTabId}-panel`}
                                                tabIndex={selected ? 0 : -1}
                                                onClick={() =>
                                                    setMobile(tab.isMobile)
                                                }
                                                className={`inline-flex items-center border-b-2 px-3 py-3 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 ${selected ? 'border-brand-500 text-brand-500 dark:border-brand-400 dark:text-brand-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'}`}
                                            >
                                                {tab.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                            <div
                                role="tabpanel"
                                id={`${previewTabId}-panel`}
                                aria-labelledby={`${previewTabId}-${mobile ? 'mobile' : 'desktop'}`}
                                className="pt-5"
                            >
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
                                    <p className="rounded-xl border border-dashed border-gray-300 px-6 py-10 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
                                        La terminal no mostrará banners.
                                        Seleccioná una imagen para
                                        previsualizarla.
                                    </p>
                                )}
                            </div>
                        </section>
                    </>
                )}
            </div>
        </div>
    );
}
