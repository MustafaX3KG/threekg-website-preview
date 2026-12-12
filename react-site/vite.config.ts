import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { exhibitionFixtures } from "./src/data/exhibitions";

// The config runs in Node; only process.env is used, so no @types/node dependency.
declare const process: { env: Record<string, string | undefined> };

type Head = { approval?: string; seo?: { title?: string; description?: string; imageUrl?: string } };

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The published CMS document's SEO, or null when none is published or the CDN can't be reached.
async function publishedHead(slug: string): Promise<Head | null> {
  const query = '*[_type == "caseExhibition" && slug.current == $slug][0]{approval, "seo": seo{title, description, "imageUrl": image.asset->url}}';
  const projectId = process.env.VITE_SANITY_PROJECT_ID || "xzj13sw0";
  const dataset = process.env.VITE_SANITY_DATASET || "production";
  const url = `https://${projectId}.apicdn.sanity.io/v2026-11-29/data/query/${dataset}?query=${encodeURIComponent(query)}&$slug=${encodeURIComponent(JSON.stringify(slug))}`;
  try {
    const { result } = await (await fetch(url, { signal: AbortSignal.timeout(8000) })).json();
    return result ?? null;
  } catch {
    console.warn(`[exhibition-head] CMS unreachable for ${slug}; using the fixture (stays noindex unless it is approved).`);
    return null;
  }
}

/**
 * Writes each exhibition page's title, description, Open Graph and robots into its static HTML at build time,
 * so crawlers that never run JavaScript see them. Pages stay noindex until the document is approved.
 * Set SITE_URL (e.g. https://3kg.example) to also emit canonical, og:url and an absolute og:image.
 */
function exhibitionHead(): Plugin {
  return {
    name: "exhibition-head",
    async transformIndexHtml(html, { path }) {
      const slug = path.match(/\/work\/([^/]+)\//)?.[1];
      if (!slug || !html.includes("<!--exhibition-head-->")) return html;
      const head: Head = (await publishedHead(slug)) ?? exhibitionFixtures[slug] ?? {};
      const seo = head.seo ?? {};
      const indexable = head.approval === "approved";
      const site = process.env.SITE_URL?.replace(/\/$/, "");
      const image = seo.imageUrl && (/^https?:/.test(seo.imageUrl) ? seo.imageUrl : site && `${site}/${seo.imageUrl}`);
      const tags = [
        seo.title && `<title>${escapeHtml(seo.title)}</title>`,
        seo.description && `<meta name="description" content="${escapeHtml(seo.description)}" />`,
        seo.title && `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
        seo.description && `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
        image && `<meta property="og:image" content="${escapeHtml(image)}" />`,
        site && `<link rel="canonical" href="${site}/work/${slug}/" />`,
        site && `<meta property="og:url" content="${site}/work/${slug}/" />`,
        `<meta name="robots" content="${indexable ? "index, follow" : "noindex, nofollow"}" />`,
      ];
      return html.replace("<!--exhibition-head-->", tags.filter(Boolean).join("\n    "));
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), exhibitionHead()],
  build: {
    outDir: "dist",
    rollupOptions: {
      // Each exhibition gets a permanent, crawlable URL: work/<slug>/
      input: {
        main: "index.html",
        "fasahet-somaya": "work/fasahet-somaya/index.html",
      },
    },
  },
});
