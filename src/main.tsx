import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import 'swiper/swiper-bundle.css';
import 'flatpickr/dist/flatpickr.css';
import App from './App.tsx';
import { AppWrapper } from './components/common/PageMeta.tsx';
import { ThemeProvider } from './context/ThemeContext.tsx';

import { supabase } from './utils/supabase';
import { FunctionsHttpError } from '@supabase/supabase-js';

const root = createRoot(document.getElementById('root')!);

async function start() {
    root.render(
        <p role="status" className="p-8 text-center">
            Cargando gimnasio…
        </p>,
    );
    const { data, error } = await supabase.functions.invoke<{ name: string }>(
        'resolve-gym',
    );
    if (error || typeof data?.name !== 'string') {
        const unavailable =
            error instanceof FunctionsHttpError && error.context.status === 404;
        root.render(
            <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
                <h1 role="alert" className="text-xl font-semibold">
                    {unavailable
                        ? 'No hay un gimnasio disponible en esta dirección.'
                        : 'No se pudo cargar el gimnasio.'}
                </h1>
                <button
                    className="rounded-lg bg-brand-500 px-4 py-3 text-white"
                    onClick={() => void start()}
                >
                    Reintentar
                </button>
            </main>,
        );
        return;
    }
    root.render(
        <StrictMode>
            <ThemeProvider>
                <AppWrapper>
                    <App />
                </AppWrapper>
            </ThemeProvider>
        </StrictMode>,
    );
}

void start();
