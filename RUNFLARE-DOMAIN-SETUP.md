# MISS DOOD - Runflare deployment and SEO domain

Canonical production domain: https://missdood.ir

The project already uses this domain from `src/lib/seo.ts` in `src/app/robots.ts`, `src/app/sitemap.ts`, and `src/app/layout.tsx`. There are no hard-coded `missdoodproject.vercel.app` references in this package. If the hosted robots/sitemap still show the Vercel URL, Runflare is serving a different/older build, or another web-server/static route is overriding the Next.js output.

## Runflare

1. In Runflare, select the correct application and connect the domain `missdood.ir` to this application.
2. In application environment variables, set `NEXT_PUBLIC_SITE_URL=https://missdood.ir` (no trailing slash). Delete/replace any old production-site URL values pointing to Vercel.
3. Deploy this source as a new build, not only a process restart. Use `npm run build` and `npm run start` where Runflare requests build/start commands.
4. Check whether a web server, CDN, or `public/robots.txt` / `public/sitemap.xml` from a different deployment overrides dynamic Next.js routes; these static files do not exist in this archive.
5. Clear hosting/CDN cache if applicable. Confirm actual response body at:
   - https://missdood.ir/robots.txt
   - https://missdood.ir/sitemap.xml
6. The former testing hostname should not be submitted as a production sitemap. If it is still publicly accessible, configure 301 redirects to matching `missdood.ir` paths, where you control that hostname. Avoid creating redirects for addresses not under your control.
7. In Google Search Console property for `missdood.ir`, submit `https://missdood.ir/sitemap.xml`, and use URL Inspection for the homepage and representative product pages.

## Verify after deployment

In `robots.txt`:
`Sitemap: https://missdood.ir/sitemap.xml`

In `sitemap.xml`, `<loc>` URLs should begin with `https://missdood.ir/`.

In the HTML, canonical should point to `https://missdood.ir/...`.

Run `npm run test:domain` in the source directory to validate production-domain configuration. This static check cannot verify what Runflare currently serves.
