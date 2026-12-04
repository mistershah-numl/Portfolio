import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const schema = z.object({
  full_name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(200),
  company: z.string().trim().max(150).optional().nullable(),
  phone: z.string().trim().max(50).optional().nullable(),
  services: z.array(z.string()).max(20).default([]),
  budget: z.string().max(100).optional().nullable(),
  timeline: z.string().max(100).optional().nullable(),
  subject: z.string().trim().min(1).max(200),
  details: z.string().trim().min(1).max(2000),
});

export const Route = createFileRoute("/api/public/contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = await request.json();
          const data = schema.parse(body);
          const { supabaseAdmin } = await import("@/lib/supabase-admin.server");

          const { data: submission, error } = await supabaseAdmin
            .from("contact_submissions")
            .insert({
              full_name: data.full_name,
              email: data.email,
              company: data.company ?? null,
              phone: data.phone ?? null,
              services: data.services,
              budget: data.budget ?? null,
              timeline: data.timeline ?? null,
              subject: data.subject,
              details: data.details,
            })
            .select("id")
            .single();
          if (error) throw error;

          // Load email settings
          const { data: cfg } = await supabaseAdmin
            .from("app_config")
            .select("key, value")
            .in("key", [
              "EMAIL_PROVIDER", "EMAIL_NOTIFY_TO", "EMAIL_FROM_ADDRESS", "EMAIL_FROM_NAME", "EMAIL_REPLY_TO", "EMAIL_API_KEY",
              "GMAIL_USER_EMAIL", "GMAIL_CLIENT_ID", "GMAIL_CLIENT_SECRET", "GMAIL_REFRESH_TOKEN",
            ]);
          const map = Object.fromEntries((cfg ?? []).map(r => [r.key, r.value ?? ""])) as Record<string, string>;

          const { data: settings } = await supabaseAdmin.from("site_settings").select("email, full_name").limit(1).maybeSingle();
          const to = map.EMAIL_NOTIFY_TO || settings?.email || "muhammadshah.10226@gmail.com";
          const fromName = map.EMAIL_FROM_NAME || settings?.full_name || "Portfolio";
          const replyTo = `${data.full_name} <${data.email}>`;
          const subject = `[Portfolio] ${data.subject}`;
          const provider = (map.EMAIL_PROVIDER || "gmail").toLowerCase();

          // Build HTML body
          const esc = (s: string) => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]!));
          const rows: [string, string][] = [
            ["Name", data.full_name],
            ["Email", data.email],
            ["Company", data.company ?? "—"],
            ["Phone", data.phone ?? "—"],
            ["Services", data.services.join(", ") || "—"],
            ["Budget", data.budget ?? "—"],
            ["Timeline", data.timeline ?? "—"],
            ["Subject", data.subject],
          ];
          const html = `<!doctype html><html><body style="font-family:system-ui,sans-serif;color:#111;max-width:640px;margin:0 auto;padding:24px">
<h2 style="margin:0 0 16px">New Contact Form Submission</h2>
<table style="border-collapse:collapse;width:100%;font-size:14px">
${rows.map(([k, v]) => `<tr><td style="padding:8px 12px;background:#f4f4f5;border:1px solid #e4e4e7;font-weight:600;width:130px">${esc(k)}</td><td style="padding:8px 12px;border:1px solid #e4e4e7">${esc(v)}</td></tr>`).join("")}
<tr><td style="padding:8px 12px;background:#f4f4f5;border:1px solid #e4e4e7;font-weight:600;vertical-align:top">Details</td><td style="padding:8px 12px;border:1px solid #e4e4e7;white-space:pre-wrap">${esc(data.details)}</td></tr>
</table>
<p style="margin-top:20px;font-size:12px;color:#6b7280">Reply directly to this email to respond to ${esc(data.full_name)}.</p>
</body></html>`;

          let sent = false;

          // ---------- Provider: Resend (custom domain, HTTP API — works on any host) ----------
          if (!sent && provider === "resend" && map.EMAIL_API_KEY && map.EMAIL_FROM_ADDRESS) {
            try {
              const res = await fetch("https://api.resend.com/emails", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${map.EMAIL_API_KEY}` },
                body: JSON.stringify({
                  from: `${fromName} <${map.EMAIL_FROM_ADDRESS}>`,
                  to: [to],
                  reply_to: map.EMAIL_REPLY_TO || replyTo,
                  subject,
                  html,
                }),
              });
              if (res.ok) sent = true;
              else console.error("Resend send failed:", res.status, await res.text().catch(() => ""));
            } catch (e) { console.error("Resend path error:", e); }
          }

          // ---------- Provider: Gmail OAuth (free, portable) ----------
          if (!sent && (provider === "gmail" || !sent) &&
              map.GMAIL_USER_EMAIL && map.GMAIL_CLIENT_ID && map.GMAIL_CLIENT_SECRET && map.GMAIL_REFRESH_TOKEN) {
            try {
              const tokRes = await fetch("https://oauth2.googleapis.com/token", {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: new URLSearchParams({
                  client_id: map.GMAIL_CLIENT_ID,
                  client_secret: map.GMAIL_CLIENT_SECRET,
                  refresh_token: map.GMAIL_REFRESH_TOKEN,
                  grant_type: "refresh_token",
                }),
              });
              if (tokRes.ok) {
                const { access_token } = await tokRes.json() as { access_token: string };
                const mime = [
                  `From: ${fromName} <${map.GMAIL_USER_EMAIL}>`,
                  `To: ${to}`,
                  `Reply-To: ${map.EMAIL_REPLY_TO || replyTo}`,
                  `Subject: ${subject}`,
                  `MIME-Version: 1.0`,
                  `Content-Type: text/html; charset="UTF-8"`,
                  ``,
                  html,
                ].join("\r\n");
                const raw = btoa(unescape(encodeURIComponent(mime)))
                  .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
                const sendRes = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
                  method: "POST",
                  headers: { "Content-Type": "application/json", Authorization: `Bearer ${access_token}` },
                  body: JSON.stringify({ raw }),
                });
                if (sendRes.ok) sent = true;
                else console.error("Gmail send failed:", sendRes.status, await sendRes.text().catch(() => ""));
              } else {
                console.error("Gmail token refresh failed:", tokRes.status, await tokRes.text().catch(() => ""));
              }
            } catch (e) { console.error("Gmail path error:", e); }
          }

          if (!sent) {
            console.warn("Contact submission saved, but no email provider is configured (set EMAIL_PROVIDER + keys in Admin → Email).");
          }

          return Response.json({ ok: true, id: submission.id });
        } catch (err) {
          const msg = err instanceof z.ZodError ? err.issues[0]?.message ?? "Invalid input" : (err as Error).message;
          return new Response(JSON.stringify({ error: msg }), { status: 400, headers: { "Content-Type": "application/json" } });
        }
      },
    },
  },
});
