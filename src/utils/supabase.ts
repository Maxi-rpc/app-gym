import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// HashRouter leaves the deployment path untouched. The browser sends Origin.
const functionsUrl = new URL('/functions/v1/', supabaseUrl);
const gymPath = window.location.pathname.replace(/\/?$/, '/');

export const supabase = createClient(supabaseUrl, supabaseKey, {
    global: {
        fetch(input, init) {
            const url = new URL(input instanceof Request ? input.url : input);
            if (!url.href.startsWith(functionsUrl.href))
                return fetch(input, init);
            url.searchParams.set('gym_path', gymPath);
            return fetch(
                input instanceof Request ? new Request(url, input) : url,
                init,
            );
        },
    },
});
