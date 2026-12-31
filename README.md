# Succeed Exam Lab

Next.js 14 (App Router, TypeScript, Tailwind) + Supabase (Postgres, Auth, Storage, RLS) + Python PDF/OCR service.

## Setup
1. Create a Supabase project. Run `supabase/migrations/001_schema.sql` in the SQL editor.
2. Auth → Providers → Email: enable "Confirm email". Auth → URL config: add `http://localhost:3000/auth/callback` (and your production URL).
3. `cp .env.example .env.local` and fill in the Supabase URL, anon key and service-role key (server only).
4. PDF service: `cd services/pdf-processor && docker build -t pdf-svc . && docker run -p 8000:8000 -e PDF_SERVICE_TOKEN=<same as .env.local> pdf-svc` (Docker image includes Tesseract eng+hin for scanned PDFs).
5. `npm install && npm run dev`.
6. Register an account, then make yourself admin once: `update profiles set role='admin' where id = (select id from auth.users where email='you@example.com');`

## How it is built
- **Scoring is server-side only.** Students cannot read `question_keys`; answers are written via `save_answer`, results computed in `submit_attempt`. Verified = exam mode submitted before the deadline.
- **Publishing is guarded in the database**: a test cannot be published unless every question is verified and has a key.
- **Leaderboards** (`leaderboard_score`, `leaderboard_subject`, `leaderboard_xp`) read real attempts. Practice attempts and late submits never count. XP ranking is separate.
- **Qualification estimate** (`src/lib/brain.ts`) is a transparent statistical heuristic, shown as a range with a disclaimer. It is not a prediction.

## Known limitations / next steps
- Figures placed ABOVE a question number may not be cropped into that question; admins can attach an image in the question editor.
- Not yet load-tested; Realtime/caching, rate limiting, CAPTCHA, email templates and Hindi OCR tuning are still to do.
- No automated UI tests yet; the database logic was tested against real Postgres 16 with mocked Supabase auth.
