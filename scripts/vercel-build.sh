#!/usr/bin/env bash
# Build used by Vercel (npm run vercel-build). Creates/updates tables and seeds when a database is configured.
set -euo pipefail
npx prisma generate
if [ -n "${DATABASE_URL:-}" ]; then
  npx prisma db push --skip-generate
  npx tsx prisma/seed.ts
else
  echo "⚠  DATABASE_URL is not set — deploying with default content only."
  echo "   Vercel → Storage → Create Database → Neon (Postgres), connect it to this project, then redeploy."
fi
npx next build
