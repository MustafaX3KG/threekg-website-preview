import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";
import { caseStudyFixtures } from "./src/data/caseStudies";

// The config runs in Node; only process.env is used, so no @types/node dependency.
declare const process: { env: Record<string, string | undefined> };

type Seo = { approval?: string; seo?: { title?: string; description?: string; imageUrl?: string } };

const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Published chapters from the CMS; null when there are none or the CDN can't be reached.
async function publishedChapters(slug: string): Promise<Seo[] | null> {
  const query = '*[_type == "caseStudy" && slug.current == $slug] | order(chapterNumber asc){approval, "seo": seo{title, description, "imageUrl": image.asset->url}}';
  const projectId = process.env.VITE_SANITY_PROJECT_ID || "xzj13sw0";
  const dataset = process.env.VITE_SANITY_DATASET || "production";
  const url = `https://${projectId}.apicdn.sanity.io/v2026-11-29/data/query/${dataset}?query=${encodeURIComponent(query)}&$slug=${encodeURIComponent(JSON.stringify(slug))}`;
  try {
    const { result } = await (await fetch(url, { signal: AbortSignal.timeout(8000) })).json();
    return result?.length ? result : null;
  } catch {
    console.warn(`[case-study-head] CMS unreachable for ${slug}; using fixture SEO (stays noindex unless the fixture is approved).`);
    return null;
  }
}

/**
 * Writes each case study's SEO and robots directive into its static HTML at build time, so crawlers
 * that never run JavaScript see the approved values. Published CMS chapters win over the fixture.
 * Set SITE_URL (e.g. https://3kg.example) to also emit canonical, og:url and an absolute og:image.
 */
function caseStudyHead(): Plugin {
  return {
    name: "case-study-head",
    async transformIndexHtml(html, { path }) {
      const slug = path.match(/\/work\/([^/]+)\//)?.[1];
      if (!slug || !html.includes("<!--case-study-head-->")) return html;
      const chapters: Seo[] = (await publishedChapters(slug)) ?? caseStudyFixtures[slug] ?? [];
      const seo = chapters[0]?.seo ?? {};
      const indexable = chapters.length > 0 && chapters.every((chapter) => chapter.approval === "approved");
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
      return html.replace("<!--case-study-head-->", tags.filter(Boolean).join("\n    "));
    },
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), caseStudyHead()],
  build: {
    outDir: "dist",
    rollupOptions: {
      // Each case study gets a permanent, crawlable URL: work/<slug>/
      input: {
        main: "index.html",
        "alx-arabia": "work/alx-arabia/index.html",
      },
    },
  },
});
