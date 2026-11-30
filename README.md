# AEC-DMET — Association of Ex-Cadets of DMET Kolkata

The official website, built from the approved design, plus an admin panel for managing all content.

**Stack:** Next.js 15 (App Router) · React 19 · Tailwind CSS 4 · Framer Motion · Prisma (SQLite by default) · TypeScript

## Features

**Public website:** Home, About, History of DMET, Executive Committee, Membership, Events & Gallery, event pages, Cadet Support, News, news articles, Contact, and a 404 page.

- Animations: word-by-word hero reveal, parallax hero, an animated sea illustration (or your own background video), scroll-reveal sections, curtain image reveals, a history timeline that draws itself as you scroll, count-up statistics, animated category filters, a scrolling photo strip, and page transitions. All of them respect the visitor's "reduce motion" setting.
- Photos and videos: a masonry gallery with a full-screen lightbox (arrow keys, swipe, Esc). Videos can be uploaded MP4/WebM files or YouTube/Vimeo links. There is a hero background video and a video on each event.
- Membership application and contact forms are validated on the server, with spam protection (a hidden honeypot field plus rate limiting).
- Where no photo has been uploaded yet, the design's maritime line-art is shown instead. Sections with no content are hidden or show a short "coming soon" message.

**Admin panel (`/admin`):**

- Dashboard showing pending applications, unread messages and quick actions.
- Add, edit, delete, reorder and publish/unpublish: **Events, Gallery** (with bulk drag-and-drop upload), **News, Committee, History milestones, Archive, Cadet programmes, Membership categories, FAQs**.
- **Site settings:** hero text, hero video and photo, statistics, the President's message, About (vision, mission, objectives), History text, Membership (eligibility, benefits, steps, open/closed), Cadet support, and contact details, map and social links.
- **Applications:** review, approve or reject, add internal notes, and export to CSV.
- **Messages:** mark read or unread, delete, and export to CSV.
- **Media library:** upload images, videos and PDFs (up to 200 MB each), copy their URLs, and delete them.
- **Admins:** change your password and add or remove administrators.

## Getting started

```bash
cp .env.example .env      # then edit AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run setup             # creates the database and seeds milestones, cadet programmes and the first admin
npm run dev               # http://localhost:3000  — admin at http://localhost:3000/admin
```

Optional sample events and news, so you can preview layouts (they are labelled "Sample" — delete them from the admin panel):

```bash
SEED_DEMO=1 npm run db:seed
```

To create or reset an admin from the command line:

```bash
npm run admin:create -- you@example.com "a-strong-password" "Your Name"
```

## Production

```bash
npm run build
npm start                 # port 3000; put it behind nginx/Caddy with HTTPS
```

- Set a long random `AUTH_SECRET` (`openssl rand -base64 32`).
- Uploaded files are stored in `UPLOAD_DIR` (default `./uploads`) and served from `/uploads/...`. Back up this folder and the database together.
- Hosting: any Node.js server or VPS with a persistent disk works as-is (for example a VPS with PM2, Railway or Render with a disk). Serverless hosts such as Vercel have no persistent disk, so you would need to switch to Postgres (change `provider` in `prisma/schema.prisma`) and an object store for uploads.
- Admin sessions use secure cookies in production, so serve the site over HTTPS.

## Project layout

```
prisma/schema.prisma        data model
prisma/seed.ts              factual seed content + first admin
src/app/(site)/             public pages
src/app/admin/              admin panel (login, dashboard, generic CRUD, settings, inbox)
src/components/site/        public UI and animation components
src/components/admin/       admin UI (forms, media uploader, bulk upload)
src/lib/resources.ts        content types: fields shown in the admin panel
src/lib/settings.ts         editable site text and settings, with defaults
public/art/                 maritime line-art from the design (photo fallbacks)
```

To add a new field to a content type, add it to the Prisma model and to `src/lib/resources.ts`. The admin form and list pick it up automatically.
