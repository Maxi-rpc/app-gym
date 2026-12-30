import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import PageMeta from '../../../components/common/PageMeta';
import Alert from '../../../components/ui/alert/Alert';
import Button from '../../../components/ui/button/Button';
import IconSpinner from '../../../components/ui/button/IconSpinner';
import { attendanceService } from '../../../service/attendance.service';
import type { TerminalAccessResult } from '../../../service/types/Attendance';
import { publicAsset } from '../../../utils/publicAsset';
import { supabase } from '../../../utils/supabase';
import { validateArgentineDNI } from '../../../utils/validation';
import Layout, { type TerminalBrand } from './Layout';

type Notice = {
    variant: 'success' | 'warning' | 'error';
    title: string;
    message: string;
} | null;

function isTerminalAccessResult(value: unknown): value is TerminalAccessResult {
    if (!value || typeof value !== 'object') return false;
    const result = value as Record<string, unknown>;
    if (
        result.success !== true ||
        typeof result.access_granted !== 'boolean' ||
        typeof result.attendance_recorded !== 'boolean' ||
        typeof result.attempt_id !== 'string' ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
            result.attempt_id,
        )
    )
        return false;
    return result.access_granted
        ? result.reason_code === 'ALLOWED' && result.attendance_recorded
        : result.reason_code === 'NO_ACTIVE_MEMBERSHIP' ||
              result.reason_code === 'EXPIRED' ||
              result.reason_code === 'CLIENT_NOT_FOUND_OR_INACTIVE';
}

function isRetryableError(error: unknown): boolean {
    if (!(error instanceof Error)) return false;
    if (error.name === 'FunctionsFetchError') return true;
    const context = (error as Error & { context?: unknown }).context;
    return context instanceof Response && context.status >= 500;
}

type AttendanceFormProps = {
    inputId: string;
    dni: string;
    setDni: (value: string) => void;
    loading: boolean;
    notice: Notice;
    onSubmit: () => void;
};

function AttendanceForm({
    inputId,
    dni,
    setDni,
    loading,
    notice,
    onSubmit,
}: AttendanceFormProps) {
    return (
        <form
            className="space-y-5"
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit();
            }}
        >
            <div aria-live="polite" aria-atomic="true">
                {notice && (
                    <Alert
                        variant={notice.variant}
                        title={notice.title}
                        message={notice.message}
                    />
                )}
            </div>
            <div>
                <label
                    htmlFor={inputId}
                    className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                >
                    DNI
                </label>
                <input
                    id={inputId}
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={8}
                    value={dni}
                    onChange={(event) => setDni(event.target.value)}
                    disabled={loading}
                    aria-describedby={`${inputId}-hint`}
                    className="h-12 w-full rounded-lg border border-gray-300 bg-transparent px-4 text-gray-900 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30 dark:border-gray-700 dark:text-white"
                />
                <p
                    id={`${inputId}-hint`}
                    className="mt-2 text-sm text-gray-500 dark:text-gray-400"
                >
                    Ingresá tu DNI de 7 u 8 dígitos, sin puntos.
                </p>
            </div>
            <Button className="w-full" type="submit" disabled={loading}>
                {loading ? (
                    <>
                        <IconSpinner /> Registrando...
                    </>
                ) : (
                    'Registrar asistencia'
                )}
            </Button>
        </form>
    );
}

type AttendanceDialogProps = AttendanceFormProps & { onClose: () => void };
function AttendanceDialog({ onClose, ...formProps }: AttendanceDialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const previousFocus = useRef<HTMLElement | null>(null);
    useEffect(() => {
        const dialog = dialogRef.current;
        previousFocus.current =
            document.activeElement instanceof HTMLElement
                ? document.activeElement
                : null;
        dialog?.showModal();
        dialog?.querySelector<HTMLInputElement>('input')?.focus();
        return () => {
            dialog?.close();
            if (previousFocus.current?.getClientRects().length) {
                previousFocus.current.focus();
            } else {
                document.getElementById('desktop-dni')?.focus();
            }
        };
    }, []);
    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="attendance-dialog-title"
            onCancel={(event) => {
                event.preventDefault();
                if (!formProps.loading) onClose();
            }}
            className="fixed inset-x-0 bottom-0 top-auto m-0 w-full max-w-none rounded-t-3xl bg-white p-6 shadow-xl backdrop:bg-black/60 dark:bg-gray-900 sm:inset-0 sm:m-auto sm:max-w-md sm:rounded-3xl"
        >
            <div className="mx-auto max-h-[85dvh] max-w-md overflow-y-auto pb-[env(safe-area-inset-bottom)]">
                <div className="mb-5 flex items-center justify-between gap-4">
                    <h2
                        id="attendance-dialog-title"
                        className="text-xl font-semibold text-gray-900 dark:text-white"
                    >
                        Registrar asistencia
                    </h2>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={formProps.loading}
                        aria-label="Cerrar"
                        className="rounded-lg px-3 py-2 text-gray-700 focus-visible:outline-2 focus-visible:outline-brand-500 disabled:opacity-50 dark:text-gray-200"
                    >
                        ✕
                    </button>
                </div>
                <AttendanceForm {...formProps} />
            </div>
        </dialog>
    );
}

export default function Terminal() {
    const [brand, setBrand] = useState<TerminalBrand | null>(null);
    const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);
    const [dni, setDni] = useState('');
    const [notice, setNotice] = useState<Notice>(null);
    const [loading, setLoading] = useState(false);
    const [dialogOpen, setDialogOpen] = useState(false);
    const submitting = useRef(false);

    useEffect(() => {
        let mounted = true;
        let latestRequest = 0;
        const refresh = async () => {
            const request = ++latestRequest;
            const { data, error } = await supabase.functions.invoke<{
                data: TerminalBrand;
            }>('get-terminal-images-2', { method: 'GET' });
            if (mounted && request === latestRequest && !error && data?.data)
                setBrand(data.data);
        };
        void refresh();
        const timer = window.setInterval(refresh, 300000);
        const onFocus = () => {
            void refresh();
        };
        window.addEventListener('focus', onFocus);
        return () => {
            mounted = false;
            window.clearInterval(timer);
            window.removeEventListener('focus', onFocus);
        };
    }, []);

    useEffect(() => {
        if (!notice) return;
        const timer = window.setTimeout(() => setNotice(null), 7000);
        return () => window.clearTimeout(timer);
    }, [notice]);

    useEffect(() => {
        if (!dialogOpen) return;
        const desktop = window.matchMedia('(min-width: 1024px)');
        const onChange = (event: MediaQueryListEvent) => {
            if (event.matches && !submitting.current) {
                setDialogOpen(false);
                setDni('');
                setNotice(null);
            }
        };
        desktop.addEventListener('change', onChange);
        return () => desktop.removeEventListener('change', onChange);
    }, [dialogOpen]);

    const closeDialog = () => {
        if (submitting.current) return;
        setDialogOpen(false);
        setDni('');
        setNotice(null);
    };
    const register = async () => {
        if (submitting.current) return;
        const value = dni.trim();
        if (!validateArgentineDNI(value)) {
            setNotice({
                variant: 'warning',
                title: 'DNI inválido',
                message: 'Ingresá 7 u 8 números, sin puntos.',
            });
            return;
        }
        submitting.current = true;
        setLoading(true);
        setNotice(null);
        try {
            const request = {
                dni: value,
                request_id: crypto.randomUUID(),
                check_in_at: new Date().toISOString(),
            };
            let { data, error } =
                await attendanceService.registerTerminal(request);
            if (error && isRetryableError(error)) {
                ({ data, error } =
                    await attendanceService.registerTerminal(request));
            }
            if (error) throw error;
            if (!isTerminalAccessResult(data))
                throw new Error('Respuesta incompleta');
            if (data.access_granted) {
                setNotice({
                    variant: 'success',
                    title: 'Acceso permitido',
                    message: 'Tu asistencia fue registrada.',
                });
            } else {
                setNotice({
                    variant: 'error',
                    title: 'Acceso denegado',
                    message:
                        data.reason_code === 'NO_ACTIVE_MEMBERSHIP' ||
                        data.reason_code === 'EXPIRED'
                            ? 'No tenés una membresía activa, consultá en recepción.'
                            : 'Consultá en recepción.',
                });
            }
        } catch {
            setNotice({
                variant: 'error',
                title: 'No se pudo determinar el acceso',
                message: 'Consultá en recepción.',
            });
        } finally {
            setDni('');
            setLoading(false);
            submitting.current = false;
        }
    };
    const formProps = {
        dni,
        setDni,
        loading,
        notice,
        onSubmit: () => void register(),
    };
    const logo =
        brand?.logo?.url && brand.logo.url !== failedLogoUrl ? (
            <img
                className="h-full w-full object-contain"
                alt={brand.logo.name}
                src={brand.logo.url}
                onError={() => setFailedLogoUrl(brand.logo!.url)}
            />
        ) : (
            <>
                <img
                    className="h-full w-full object-contain dark:hidden"
                    alt="TailAdmin"
                    src={publicAsset('images/logo/logo.svg')}
                />
                <img
                    className="hidden h-full w-full object-contain dark:block"
                    alt="TailAdmin"
                    src={publicAsset('images/logo/logo-dark.svg')}
                />
            </>
        );

    return (
        <>
            <PageMeta
                title="Terminal de asistencia"
                description="Registro de asistencia del gimnasio"
            />
            <Layout banners={brand?.banners ?? []}>
                <header className="flex items-center justify-between gap-3 border-b border-gray-200 bg-white px-4 py-3 dark:border-gray-800 dark:bg-gray-900 lg:hidden">
                    <Link
                        to="/"
                        aria-label="Ir al inicio"
                        className="h-12 w-28 shrink-0"
                    >
                        {logo}
                    </Link>
                    <Button
                        size="sm"
                        onClick={() => {
                            setDni('');
                            setNotice(null);
                            setDialogOpen(true);
                        }}
                    >
                        Registrar asistencia
                    </Button>
                </header>
                <div className="hidden min-h-screen flex-1 flex-col px-8 py-8 lg:flex">
                    <Link
                        to="/"
                        className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400"
                    >
                        ‹ Inicio
                    </Link>
                    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
                        <div className="mx-auto mb-8 h-40 w-60">{logo}</div>
                        <h1 className="mb-2 text-3xl font-semibold text-gray-900 dark:text-white">
                            {brand?.gymName
                                ? `Bienvenido a ${brand.gymName}`
                                : 'Bienvenido'}
                        </h1>
                        <p className="mb-8 text-sm text-gray-500 dark:text-gray-400">
                            Ingresá tu DNI para registrar tu asistencia.
                        </p>
                        <AttendanceForm inputId="desktop-dni" {...formProps} />
                    </div>
                </div>
            </Layout>
            {dialogOpen && (
                <AttendanceDialog
                    inputId="mobile-dni"
                    {...formProps}
                    onClose={closeDialog}
                />
            )}
        </>
    );
}
