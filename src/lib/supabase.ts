import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set (see .env.example)');
}

// A failed OAuth sign-in returns to the site with the reason in the URL.
// Read it before the client is created, then clean the address bar.
function takeOAuthError(): string {
    const params = [window.location.search.slice(1), window.location.hash.slice(1)]
        .map(s => new URLSearchParams(s))
        .find(p => p.has('error') && (p.has('error_description') || p.has('error_code')));
    if (!params) return '';
    window.history.replaceState(null, '', window.location.pathname);
    return params.get('error_description') || params.get('error') || '';
}

export const oauthError = takeOAuthError();

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// signInWithOAuth leaves the site without checking anything, so a paused
// project or a disabled provider would strand the shopper on a dead page.
export async function assertGoogleAvailable(): Promise<void> {
    let res: Response;
    try {
        res = await fetch(`${supabaseUrl}/auth/v1/settings`, {
            headers: { apikey: supabaseAnonKey },
            signal: AbortSignal.timeout(10000),
        });
    } catch {
        throw new Error('Sign-in service is unreachable. Please try again later.');
    }
    if (res.status >= 500) throw new Error('Sign-in service is unavailable. Please try again later.');
    if (!res.ok) return;
    const settings = await res.json().catch(() => null);
    if (settings?.external?.google === false) {
        throw new Error('Google sign-in is not enabled for this store.');
    }
}