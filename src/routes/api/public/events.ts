import { createFileRoute } from '@tanstack/react-router';
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

// Public read of the current ×2 event; no private data.
export const Route = createFileRoute('/api/public/events')({
  server: { handlers: {
    GET: async () => {
      const key = process.env['SUPABASE_PUBLISHABLE_KEY']!;
      const db = createClient<Database>(process.env['SUPABASE_URL']!, key, {
        auth: { persistSession: false, autoRefreshToken: false },
        global: { fetch: (input, init) => {
          const h = new Headers(init?.headers);
          if (key.startsWith('sb_') && h.get('Authorization') === `Bearer ${key}`) h.delete('Authorization');
          h.set('apikey', key);
          return fetch(input, { ...init, headers: h });
        } },
      });
      const { data } = await db.from('casino_events').select('multiplier,ends_at')
        .gt('ends_at', new Date().toISOString()).order('ends_at', { ascending: false }).limit(1).maybeSingle();
      return Response.json(
        { multiplier: data ? data.multiplier : 1, endsAt: data?.ends_at ?? null, now: Date.now() },
        { headers: { 'Cache-Control': 'no-store' } },
      );
    },
  } },
});
