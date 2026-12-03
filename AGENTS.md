<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Current Mode: Browser-local Diary (2026-12-03)

The user uses the website privately. Photo CRUD now runs entirely in the browser
using IndexedDB (`fuzai-photo-diary`, `photos` store), storing image Blobs and metadata.
This section supersedes the historical Supabase runtime/deployment notes below.

- `app/page.tsx` composes server-rendered knowledge notes and the client `LocalDiaryHome`.
- `LocalDiaryProvider` manages loaded/error state, object URLs and cross-tab refresh.
- All active photo mutations go through `app/lib/local-photo-store.ts`, not Server Actions.
- Shared local types/dates/validation live in `photo-diary.ts`; image handling in `diary-images.ts`.
- Details use `/photos/view/?id=…`, inside a Suspense boundary, so unknown local IDs work on static hosting.
- Export complete JSON backups including images, split large albums into <=150MB / 2000-record parts.
- Validate the entire import before an atomic merge; skip existing IDs, never implicitly clear or overwrite data.
- Do not delete, migrate or request existing cloud data without a separate user request.
- `app/actions.ts` and `pet-photos.ts` remain as unused legacy cloud implementation; never import them into clients.
- First use is a genuinely empty album. Storage failures are not an empty album and must not report success.
- Local data belongs to the browser and origin; prominently explain backups before clearing data/changing URLs.
- `pnpm build` always exports `out/`; Netlify publishes `out/` without server functions. `pnpm start` previews static files.
- Verify with `pnpm test:diary`, `pnpm test:lanyard`, lint, build and actual browser IndexedDB tests.
- The promoted mini program's current name is **我家猫的日记簿** (project name `cat-keeper`).
- Homepage priority/order: hero → photo timeline → add photo → mini program → backup tools → knowledge notes last.
- The site is now branded **猫咪日记** for general use. Default new pet name is **猫咪**; don't rename saved user pets or diary text.
- Preserve legacy `fuzai-photo-diary` DB/backup identifiers and `fuzai-diary-changes` channel for compatibility; these are not UI labels.

## Commands

- **Dev server:** `pnpm dev`
- **Build:** `pnpm build`
- **Static preview:** `pnpm start`
- **Diary tests:** `pnpm test:diary`
- **Lint:** `pnpm lint` (ESLint with next/core-web-vitals + next/typescript configs)
- **Lint fix:** `pnpm lint:fix`

This project uses **pnpm** as its package manager.

## Tech Stack

- Next.js 16 (App Router) with React 19
- TypeScript (strict mode)
- Tailwind CSS v4 (via `@tailwindcss/postcss` plugin)
- ESLint 9 with flat config (`eslint.config.mjs`)
- Supabase Postgres accessed from server-side REST calls

## Product

This is a personal pet diary site for recording daily cat photos.

- The homepage presents a cute, fresh cat album experience.
- Users can upload a cat photo with a title, pet name, and note.
- Users can edit an uploaded photo's title and note from the photo detail page.
- Photos are saved to Supabase and displayed by upload date, newest first.
- The photo detail page is available at `/photos/[id]`.
- If Supabase environment variables are missing, the app shows sample photos and the upload action returns a setup message.

## Environment

Create `.env.local` from `.env.example`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

`SUPABASE_SERVICE_ROLE_KEY` must only be used on the server. Do not expose it in client components or commit real secrets.

## Supabase Schema

The Supabase MCP migration `create_pet_photos_table` created this table:

```sql
public.pet_photos (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  pet_name text not null default '福仔',
  note text,
  image_url text not null,
  uploaded_at timestamptz not null default now(),
  uploaded_on date not null default ((now() at time zone 'Asia/Shanghai')::date),
  created_at timestamptz not null default now()
)
```

Indexes:

- `pet_photos_uploaded_at_idx` on `uploaded_at desc`
- `pet_photos_uploaded_on_idx` on `uploaded_on desc`

Follow-up migration:

- `set_pet_photos_default_pet_name_fuzai` changed the database default pet name to `福仔` and updated old `猫咪` defaults to `福仔`.

RLS is enabled. No anonymous policies are created. The app expects server-side credentials for reads and writes.

## Architecture

```
app/
├── actions.ts                          # Server Action for uploading cat photos
├── layout.tsx                          # Root layout, navbar, footer, metadata
├── page.tsx                            # Homepage, upload entry, grouped timeline
├── globals.css                         # Tailwind v4 globals and theme tokens
├── lib/
│   └── pet-photos.ts                   # Supabase REST helper, types, date grouping
├── components/
│   └── pet/
│       ├── EditPetPhotoForm.tsx        # Client form for editing title and note
│       └── UploadPetPhotoForm.tsx      # Client form using useActionState
└── photos/
    └── [id]/
        └── page.tsx                    # Full photo detail page
```

## Key Conventions

- Read relevant Next.js 16 docs under `node_modules/next/dist/docs/` before changing App Router, forms, data fetching, routing, or config behavior.
- Route `params` are Promise objects: `params: Promise<{ id: string }>`.
- Mutations go through Server Actions in `app/actions.ts`.
- Supabase access is centralized in `app/lib/pet-photos.ts`; do not duplicate REST calls in pages.
- Editing existing photos updates only `title` and `note`; it does not change the image, pet name, or upload timestamp.
- If the upload form leaves the pet name blank, the app and Supabase table default it to `福仔`.
- Uploaded images are currently stored as data URLs in `pet_photos.image_url` with a 4MB file limit. This avoids creating a public Storage bucket. If the app later needs larger files or private media delivery, migrate to Supabase Storage with explicit authentication and signed URLs.
- Keep the visual style cute, clean, and fresh with a Xiaohongshu image-card flavor: macaron cream background, peach/blue/lavender/mint blocks, coral highlights, sticker labels, tape-corner frames, and photo-first layouts.
- The current homepage includes CSS-drawn cartoon and image-card elements for 福仔 in `app/globals.css` and `app/page.tsx`; keep future decorative work lightweight and avoid adding a new animation/image dependency unless it solves a real need.

## Netlify Deployment Notes

Production deployment completed on 2026-04-30.

Completed:

- Added `netlify.toml` with `pnpm build` and `.next` publish directory.
- Added `.netlify` to `.gitignore`.
- Logged into Netlify as `1119034261@qq.com`.
- Created and linked Netlify project `miao-diary-xuzihan`.
- Netlify project URL: `https://miao-diary-xuzihan.netlify.app`
- Netlify admin URL: `https://app.netlify.com/projects/miao-diary-xuzihan`
- Netlify project ID: `b96b29ed-2723-42cd-b34b-58054193de3e`
- Imported `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` from `.env.local`.
- Re-set `SUPABASE_SERVICE_ROLE_KEY` as a production secret.
- Removed unused `framer-motion` dependency to reduce the Netlify server function upload size.

Successful deployment:

- Command: `PATH=/Users/baidu/Library/Caches/fnm_multishells/64387_1777543903326/bin:$PATH npx netlify deploy --prod --skip-functions-cache --timeout 900 --message "Deploy cat diary app"`
- Netlify Build detected Next.js Runtime v5.15.10.
- `pnpm build` succeeded.
- Netlify packaged `___netlify-server-handler`.
- Deploy URL: `https://69f351252be96f5c51220edd--miao-diary-xuzihan.netlify.app`
- Production URL: `https://miao-diary-xuzihan.netlify.app`
- Build logs: `https://app.netlify.com/projects/miao-diary-xuzihan/deploys/69f351252be96f5c51220edd`
- Verified production URL returns HTTP 200 and renders the Supabase-backed page.

Notes:

- Before broad sharing, add a simple upload password/auth gate; the current upload Server Action is public.

2026-05-01 update:

- Changed blank pet-name defaults from `猫咪` to `福仔` in the app and Supabase schema.
- Replaced visible English UI labels with Chinese labels.
- Added lightweight CSS cartoon 福仔 and paw-print decoration.
- Removed manual `encType` from the Server Action form because React sets it automatically.
- Production deploy completed:
  - Deploy URL: `https://69f46c88827d1610c90498f6--miao-diary-xuzihan.netlify.app`
  - Production URL: `https://miao-diary-xuzihan.netlify.app`
  - Build logs: `https://app.netlify.com/projects/miao-diary-xuzihan/deploys/69f46c88827d1610c90498f6`

2026-05-01 visual update:

- Applied `baoyu-xhs-images` style guidance to the web UI, using the `cute-share` direction and `macaron` palette.
- Added reusable `xhs-*` CSS utilities in `app/globals.css` for pastel paper background, sticker labels, tape-corner cards, polaroid-style photo frames, and coral buttons.
- Updated homepage, upload form, navigation, and detail page styling without changing Supabase data flow or upload behavior.

2026-05-01 edit update:

- Added editing for uploaded photo `title` and `note` on `/photos/[id]`.
- Added `EditPetPhotoForm` and `editPetPhoto` Server Action.
- Added Supabase REST `PATCH` helper `updatePetPhoto` in `app/lib/pet-photos.ts`.

2026-11-24 motion update:

- Added cute, springy motion across the site with CSS and the existing `gsap`; no new animation dependency.
- Shared motion code lives in `app/components/motion/`: `MotionLayer` (scroll reveal for `[data-reveal]` elements, desktop paw-print cursor trail), `CountUp`, `ReadingProgress`, and one-shot effects in `effects.ts` (confetti, shake, stamp, fly-away).
- `app/template.tsx` replays a page-enter animation on navigation; `<html data-scroll-behavior="smooth">` stops route changes from smooth-scrolling.
- `CartoonFuzai` is a client component (blink, ear twitch, eyes follow the mouse, tap for hearts).
- Hover-only effects sit behind `@media (hover: hover)`; touch devices get press feedback instead. All motion respects `prefers-reduced-motion`.
- The lanyard canvas is click-through except over the card (R3F `eventSource` is `document.body`). `BounceCards` is wrapped in `.bounce-fit` and scaled down below 540px so it no longer widens the mobile page.
