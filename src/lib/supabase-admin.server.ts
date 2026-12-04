// Server-only admin client (service role key — bypasses RLS, NEVER sent to the browser).
// Configured via SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (see .env.example).
// Load inside handlers: const { supabaseAdmin } = await import("@/lib/supabase-admin.server");
export { supabaseAdmin } from "@/integrations/supabase/client.server";
