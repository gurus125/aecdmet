# AEC-DMET — Association of Ex-Cadets of DMET Kolkata

The official website, built from the approved design, plus an admin panel for managing all content.

**Stack:** Next.js 15 (App Router) · React 19 · Tailwind CSS 4 · Framer Motion · Prisma + PostgreSQL · Vercel Blob (or local disk) for uploads · TypeScript

## Features

**Public website:** Home, About, History of DMET, Executive Committee, Membership, Events & Gallery, event pages, Cadet Support, News, news articles, Contact, and a 404 page.

- Animations: word-by-word hero reveal, parallax hero, an animated sea illustration (or your own background video), scroll-reveal sections, curtain image reveals, a history timeline that draws itself as you scroll, count-up statistics, animated category filters, a scrolling photo strip, and page transitions. All of them respect the visitor's "reduce motion" setting.
- Photos and videos: a masonry gallery with a full-screen lightbox (arrow keys, swipe, Esc). Videos can be uploaded MP4/WebM files or YouTube/Vimeo links. There is a hero background video and a video on each event.
- Membership application and contact forms are validated on the server, with spam protection (a hidden honeypot field plus rate limiting).
- Where no photo has been uploaded yet, the design's maritime line-art is shown instead. Sections with no content are hidden or show a short "coming soon" message.

**Members:** a member register, a members-only directory and self-service profiles.

- **Member register** (Admin → Member register): each member's designation at AEC-DMET (President, Secretary, Life Member and so on, or any designation you type), membership number, category, status, fee paid, dates, contact details, batch, career and photo.
- **Search and filters** by name, batch, designation or status. The list shows 50 members per page.
- **CSV import and export** from Excel or Google Sheets. A template is provided. Re-importing updates existing members, matched by email, then by membership number. Indian dates such as `15/08/2015` are understood.
- **Executive Committee page:** tick "Show on the Executive Committee page" on any member, and their designation, photo and biography appear there.
- **One-click member records:** turn an approved application into a member record.
- **Member portal** (`/members`): the admin sends an invitation by email, or copies the link. The member sets a password, keeps their own details up to date, chooses their privacy settings, and can search the directory by name, batch, company, rank or city.

**Engagement:**

- **Online membership fees with Razorpay** (UPI, cards, netbanking). After applying, the applicant is offered a payment link; it is also emailed to them and admins can share it. Payments are confirmed by Razorpay's signature and by a webhook. A receipt is emailed and the Admin → Payments page lists every payment.
- **Event registration (RSVP)** with guests, a capacity limit, a closing date, confirmation emails, and an admin list with CSV export.
- **Newsletter:** a signup form in the footer, a rich-text composer, sending to subscribers and/or members, a test send, and an unsubscribe link in every email.
- **Email notifications** to the association for every application, message and payment, plus confirmations to applicants.

**Quality and operations:**

- Photos are compressed in the browser before upload (a 3 MB phone photo becomes about 500 KB) and served resized as WebP/AVIF.
- Rich-text editor (headings, bold, lists, links, images, live preview) for event reports, news, history and newsletters.
- Spam and brute-force protection stored in the database, so it works on serverless hosting.
- Sitemap, robots file, a link-preview image for WhatsApp and LinkedIn, and structured data for Google.
- Vercel Analytics and Speed Insights.
- One-click full backup (Admin → Dashboard → Download backup).

**Admin panel (`/admin`):**

- Dashboard: pending applications, unread messages, members, fees collected, a setup checklist and a backup button.
- Add, edit, delete, reorder and publish/unpublish: **Events, Gallery** (with bulk drag-and-drop upload), **News, Committee, History milestones, Archive, Cadet programmes, Membership categories, FAQs**.
- **Site settings:** hero text, video and photo, statistics, the President's message, About, History, Membership, Cadet support, contact details and social links, and email notifications.
- **Inbox:** applications (approve, notes, email the applicant, create a member record, payment link), messages, event registrations and payments, each with CSV export.
- **Media library** and **admin accounts**.

## Deploying on Vercel

1. **Database:** in your Vercel project, go to **Storage → Create Database → Neon (Postgres)** and connect it to the project. This adds `DATABASE_URL` for you.
2. **File storage:** go to **Storage → Create → Blob** and connect it. This adds `BLOB_READ_WRITE_TOKEN`. Photos and videos then upload straight from the browser to Blob, with no size limit from Vercel's server.
3. **Environment variables:** under **Settings → Environment Variables**, add:
   - `AUTH_SECRET`: a long random string (`openssl rand -base64 32`)
   - `ADMIN_EMAIL` and `ADMIN_PASSWORD`: the first admin login
   - `NEXT_PUBLIC_SITE_URL`: e.g. `https://aecdmet.vercel.app`
4. **Redeploy** (Deployments → ⋯ → Redeploy). The `vercel-build` script creates the tables, seeds the history milestones and cadet programmes, and creates the admin.

**Optional services.** Add these environment variables, then redeploy. The Dashboard's setup checklist shows what is still missing.

| Feature | Variables | Where to get them |
| --- | --- | --- |
| Emails (notifications, confirmations, invites, newsletter) | `RESEND_API_KEY`, `EMAIL_FROM` | [resend.com](https://resend.com): add and verify your domain, then create an API key. `EMAIL_FROM` looks like `AEC-DMET <noreply@yourdomain.org>`. |
| Online payments | `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | Razorpay Dashboard → API Keys. Start with test-mode keys. Then set an amount on each membership category. |
| Payment confirmation backup | `RAZORPAY_WEBHOOK_SECRET` | Razorpay → Webhooks → add `https://<your-site>/api/razorpay/webhook` with events `payment.captured`, `order.paid`, `payment.failed`. |
| Visitor statistics | (none) | Vercel → your project → Analytics → Enable, and Speed Insights → Enable. |

**Custom domain:** Vercel → Settings → Domains → add `aecdmet.org` (or your domain) and follow the DNS instructions. Then set `NEXT_PUBLIC_SITE_URL=https://aecdmet.org` and redeploy.

If `DATABASE_URL` is missing, the site still deploys and shows its default text, but the forms and admin panel won't work until a database is connected.

## Running locally

You need a Postgres database. Any local install, Docker (`docker run -e POSTGRES_PASSWORD=aec -p 5432:5432 postgres`), or the same Neon database works.

```bash
cp .env.example .env      # set DATABASE_URL, AUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run setup             # creates tables and seeds milestones, cadet programmes and the first admin
npm run dev               # http://localhost:3000, admin at /admin
```

To add clearly labelled sample events and news for previewing layouts: `SEED_DEMO=1 npm run db:seed`

To create or reset an admin: `npm run admin:create -- you@example.com "a-strong-password" "Your Name"`

## Other hosting (VPS etc.)

`npm run build && npm start` behind nginx or Caddy with HTTPS. Without `BLOB_READ_WRITE_TOKEN`, uploads are saved to `UPLOAD_DIR` (default `./uploads`). Back up that folder together with the database.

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
