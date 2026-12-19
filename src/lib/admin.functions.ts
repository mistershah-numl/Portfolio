import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

type Ctx = {
  supabase: { rpc: (fn: string, args: Record<string, unknown>) => Promise<{ data: unknown; error: unknown }> };
  userId: string;
};

async function assertAdmin(context: unknown): Promise<Ctx> {
  const ctx = context as Ctx;
  const { data, error } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (error) throw new Error("Role check failed");
  if (!data) throw new Error("Only an admin can do this.");
  return ctx;
}

/** Signs in again on the server, so a borrowed open browser tab isn't enough to change admins. */
async function assertOwnPassword(userId: string, password: string) {
  const { supabaseAdmin } = await import("@/lib/supabase-admin.server");
  const { data } = await supabaseAdmin.auth.admin.getUserById(userId);
  const { createClient } = await import("@supabase/supabase-js");
  const once = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await once.auth.signInWithPassword({ email: data.user?.email ?? "", password });
  if (error) throw new Error("Your own password is not correct.");
  await once.auth.signOut({ scope: "local" });
}

async function adminIds(): Promise<string[]> {
  const { supabaseAdmin } = await import("@/lib/supabase-admin.server");
  const { data, error } = await supabaseAdmin.from("user_roles").select("user_id").eq("role", "admin");
  if (error) throw new Error(error.message);
  return Array.from(new Set((data ?? []).map((r) => r.user_id)));
}

const password = z.string().min(8, "Use at least 8 characters.").max(72, "Use at most 72 characters.");
const parse = <T>(schema: z.ZodType<T>) => (input: unknown): T => {
  const r = schema.safeParse(input);
  if (!r.success) throw new Error(r.error.issues[0]?.message ?? "Please check what you typed.");
  return r.data;
};

export const listAdmins = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/lib/supabase-admin.server");
    const admins: { user_id: string; email: string; created_at: string }[] = [];
    for (const id of await adminIds()) {
      const { data, error } = await supabaseAdmin.auth.admin.getUserById(id);
      if (error || !data.user) continue;
      admins.push({ user_id: id, email: data.user.email ?? "(no email)", created_at: data.user.created_at });
    }
    return admins.sort((a, b) => a.created_at.localeCompare(b.created_at));
  });

/** The only way to add an admin once the first one exists. */
export const createAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(parse(z.object({ email: z.string().trim().toLowerCase().email("Enter a valid email."), password, my_password: z.string().min(1) })))
  .handler(async ({ context, data }) => {
    const ctx = await assertAdmin(context);
    await assertOwnPassword(ctx.userId, data.my_password);
    const { supabaseAdmin } = await import("@/lib/supabase-admin.server");
    // The database only lets this email in because of the short-lived pass written here.
    // (Before the upgrade script has run there is no pass table, and none is needed.)
    const invites = supabaseAdmin.from("admin_invites" as never);
    const { error: passError } = await invites.upsert({ email: data.email, created_at: new Date().toISOString() } as never);
    if (passError && passError.code !== "PGRST205") throw new Error(passError.message);
    try {
      const { data: made, error } = await supabaseAdmin.auth.admin.createUser({ email: data.email, password: data.password, email_confirm: true });
      if (error || !made.user) {
        throw new Error(/already|exists|registered/i.test(error?.message ?? "")
          ? "An account with this email already exists. Delete it in Supabase → Authentication → Users, then add it here."
          : error?.message ?? "The account could not be created.");
      }
      const { error: roleError } = await supabaseAdmin.from("user_roles").upsert({ user_id: made.user.id, role: "admin" }, { onConflict: "user_id,role", ignoreDuplicates: true });
      if (roleError) {
        await supabaseAdmin.auth.admin.deleteUser(made.user.id); // don't leave a half-made account behind
        throw new Error(roleError.message);
      }
    } finally {
      await supabaseAdmin.from("admin_invites" as never).delete().eq("email", data.email);
    }
    return { ok: true };
  });

/** Deletes the admin's account, so they can't sign in any more. */
export const removeAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(parse(z.object({ user_id: z.string().uuid(), my_password: z.string().min(1) })))
  .handler(async ({ context, data }) => {
    const ctx = await assertAdmin(context);
    if (data.user_id === ctx.userId) throw new Error("You can't remove yourself.");
    if (!(await adminIds()).includes(data.user_id)) throw new Error("That account is not an admin.");
    await assertOwnPassword(ctx.userId, data.my_password);
    const { supabaseAdmin } = await import("@/lib/supabase-admin.server");
    const { error } = await supabaseAdmin.auth.admin.deleteUser(data.user_id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const updateAdminPassword = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(parse(z.object({ user_id: z.string().uuid(), new_password: password, my_password: z.string().min(1) })))
  .handler(async ({ context, data }) => {
    const ctx = await assertAdmin(context);
    if (!(await adminIds()).includes(data.user_id)) throw new Error("That account is not an admin.");
    await assertOwnPassword(ctx.userId, data.my_password);
    const { supabaseAdmin } = await import("@/lib/supabase-admin.server");
    const { error } = await supabaseAdmin.auth.admin.updateUserById(data.user_id, { password: data.new_password });
    if (error) throw new Error(error.message);
    return { ok: true };
  });
