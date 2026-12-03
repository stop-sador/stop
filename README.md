# S.T.O.P. manifest portal (step 1)

Copy this folder to `C:\stop-manifests-cloud`, then:

    copy .env.example .env      (set DATABASE_URL)
    npm install
    npm test
    npm run db:push
    npm run db:seed             (made-up sample data; dev database only)
    npm run dev                 -> http://localhost:3000/b/SAMPLE-SKID1

Load the real order:

    npm run import -- data/PO-26-214618.json

Built: schema, JSON import script, GET /api/manifest/[token], /b/[token].
Not built yet: admin dashboard, upload screen, logo upload, hold clearing, print queue API, Go agent.

## Before going live
Tokens such as 214618-SKID1 are guessable and the scan page has no login.
