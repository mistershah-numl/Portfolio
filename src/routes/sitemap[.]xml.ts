import { createFileRoute } from "@tanstack/react-router";
import { SITE_URL } from "@/lib/seo";

// Served at /sitemap.xml — lists the public pages for search engines.
// lastmod uses the time site settings were last saved in the admin panel.
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = SITE_URL || new URL(request.url).origin;

        let lastmod = new Date().toISOString();
        try {
          const { supabase } = await import("@/lib/supabase");
          const { data } = await supabase.from("site_settings").select("updated_at").limit(1).maybeSingle();
          if (data?.updated_at) lastmod = new Date(data.updated_at).toISOString();
        } catch {
          /* fall back to "now" */
        }

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${origin}/</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
`;
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
