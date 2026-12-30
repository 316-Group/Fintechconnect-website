# FintecConnect CMS implementation outline

## Goal

Provide a private editor at `fintecconnect.com/cms` so approved users can update the Resource Hub, whitepaper, and product updates without changing code or deploying for each content edit.

## Current content locations

- The Resources menu's **Resource Hub** currently links to `/About` (`app/About/Aboutus.tsx`). Confirm this is the intended page to manage; **Support Hub** is a separate `/supporthub` page with its own FAQ content.
- Whitepaper copy and related-paper cards are in `app/whitepaper/page.tsx`.
- Product update entries and featured cards are defined in `app/productupdates/updates.ts`.

These pages should keep their current React layouts, but render editable content from the database instead of hardcoded arrays and text.

## Recommended approach

Build a small first-party CMS using the existing Next.js, Prisma, and PostgreSQL stack. The `contentful` package is present, but these pages do not currently use it.

1. **Content storage:** Add Prisma models for page sections (Resource Hub and whitepaper) and product updates. Store structured text/image blocks, SEO fields, display order, draft/published status, publication dates, and the editor who last changed an item. Keep product updates as individual records so they can be searched, filtered, featured, and reordered.
2. **Editor:** Add `/cms` with tabs for the three content areas. Provide forms, preview, draft saving, publish/unpublish, and ordering controls. Use structured rich-text blocks rather than accepting arbitrary HTML.
3. **Assets:** Upload whitepaper PDFs and images to durable object storage such as S3; save their URLs and metadata in the database. Do not store large files in Postgres.
4. **Publishing:** Public pages read only published content. After publish, revalidate the affected page paths (or read published content dynamically) so changes appear without a code deployment.
5. **Access control:** Reuse the existing session authentication (`getCurrentUser`), but add a site-wide CMS editor/admin permission. Existing team roles are workspace-scoped; being signed in or having a workspace role should not automatically grant CMS access. Enforce permission checks in every write API/server action and record an audit history.

## Delivery phases and deployment note

Start with schema/migrations and protected read/write APIs, then build the editor and previews, migrate the existing hardcoded content, and finally add asset uploads and publishing. The CMS can update pages on the AWS server deployment; the GitHub Pages staging site is a static export without API routes, so it cannot reflect database edits until it is rebuilt and redeployed.
