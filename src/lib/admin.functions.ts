import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

async function assertAdmin(ctx: { supabase: { rpc: (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }> }; userId: string }) {
  const { data, error } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (error) throw new Error("Role check failed");
  if (!data) throw new Error("Forbidden");
}

export const listAdmins = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context as unknown as Parameters<typeof assertAdmin>[0]);
    const { supabaseAdmin } = await import("@/lib/supabase-admin.server");
    const { data: roles, error: rErr } = await supabaseAdmin.from("user_roles").select("user_id").eq("role", "admin");
    if (rErr) throw rErr;
    const ids = Array.from(new Set((roles ?? []).map(r => r.user_id)));
    const admins: { user_id: string; email: string; created_at: string }[] = [];
    for (const id of ids) {
      const { data, error } = await supabaseAdmin.auth.admin.getUserById(id);
      if (error || !data.user) continue;
      admins.push({ user_id: id, email: data.user.email ?? "(no email)", created_at: data.user.created_at });
    }
    return admins;
  });

export const promoteAdminByEmail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { email: string }) => d)
  .handler(async ({ context, data }) => {
    await assertAdmin(context as unknown as Parameters<typeof assertAdmin>[0]);
    const { supabaseAdmin } = await import("@/lib/supabase-admin.server");
    // find user by email — page through
    let page = 1; let found: { id: string; email?: string } | null = null;
    while (page < 50 && !found) {
      const { data: list, error } = await supabaseAdmin.auth.admin.listUsers({ page, perPage: 100 });
      if (error) throw error;
      found = list.users.find(u => (u.email ?? "").toLowerCase() === data.email.toLowerCase()) ?? null;
      if (list.users.length < 100) break;
      page++;
    }
    if (!found) throw new Error("No user with that email. They must sign up first.");
    const { error: insErr } = await supabaseAdmin.from("user_roles").insert({ user_id: found.id, role: "admin" });
    if (insErr && !String(insErr.message).includes("duplicate")) throw insErr;
    return { user_id: found.id, email: found.email ?? data.email };
  });

export const revokeAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { user_id: string }) => d)
  .handler(async ({ context, data }) => {
    const ctx = context as unknown as Parameters<typeof assertAdmin>[0] & { userId: string };
    await assertAdmin(ctx);
    const { supabaseAdmin } = await import("@/lib/supabase-admin.server");
    const { count } = await supabaseAdmin.from("user_roles").select("*", { count: "exact", head: true }).eq("role", "admin");
    if ((count ?? 0) <= 1) throw new Error("Cannot revoke the last remaining admin.");
    if (data.user_id === ctx.userId) throw new Error("Use another admin account to revoke yourself.");
    const { error } = await supabaseAdmin.from("user_roles").delete().eq("user_id", data.user_id).eq("role", "admin");
    if (error) throw error;
    return { ok: true };
  });

export const updateAdminPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { user_id: string; new_password: string }) => {
    if (!d.new_password || d.new_password.length < 8) throw new Error("Password must be at least 8 characters.");
    return d;
  })
  .handler(async ({ context, data }) => {
    await assertAdmin(context as unknown as Parameters<typeof assertAdmin>[0]);
    const { supabaseAdmin } = await import("@/lib/supabase-admin.server");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.user_id, { password: data.new_password });
    if (error) throw error;
    return { ok: true };
  });
