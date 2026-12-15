import { createFileRoute } from '@tanstack/react-router';

// Public backend address and publishable key for the static casino pages (both are public values).
export const Route = createFileRoute('/api/public/config')({
  server: { handlers: {
    GET: () => Response.json(
      { url: process.env['VITE_SUPABASE_URL'] ?? process.env['SUPABASE_URL'], key: process.env['SUPABASE_PUBLISHABLE_KEY'] },
      { headers: { 'Cache-Control': 'public, max-age=300' } },
    ),
  } },
});
