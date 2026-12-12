# CampusVerify (KYS) — Know Your Student

Single Next.js 14 (App Router) · Framer Motion full-stack app · PostgreSQL · Prisma · Tailwind. Class-teacher cohort verification (department + year + session) → admin final approval → digital ID with opaque QR token.

## Setup
0. After unzipping run `npm install` again (new dependency: framer-motion).
1. Install Node.js 18+ LTS and PostgreSQL.
2. Create an empty DB: `CREATE DATABASE kys_db;`
3. `cp .env.example .env` and set `DATABASE_URL`, `AUTH_SECRET` (32+ random chars).
4. `npm install`
5. `npx prisma generate`
6. `npx prisma migrate dev --name init` (creates and applies the migration from schema.prisma)
7. `npm run db:seed`
8. `npm run dev` → http://localhost:3000

Scripts: `dev build start lint typecheck test db:generate db:migrate db:seed db:studio`.

## Demo accounts (password `Demo@12345`)
admin@kys.demo · teacher.cse1..4@kys.demo, teacher.ece1..4@kys.demo (class teachers) · student.draft / pending / correction / adminq / verified / rejected / pending2 @kys.demo

## Notes
- Uploads are saved to `STORAGE_DIR` (default `./storage/private`, never under `public/`) and served only through `/api/files/[versionId]` after server-side authorization. Swap `lib/storage.ts` for S3 in production.
- No SMTP: reset/verification emails are written to `storage/mail-outbox.log` and the console (development mailbox).
- Teacher temp passwords are shown once to the admin after creation.
- Authorization: `middleware.ts` + `requireUser(role)` in layouts/actions + `teacherCanSee()` cohort checks on every teacher action and file download.
- Tests: `npm test` (upload validation, QR token).

## Troubleshooting
- `P1001` can't reach DB → check `DATABASE_URL` / that PostgreSQL is running.
- Teacher sees no students → map them in Admin → Class Teachers.
