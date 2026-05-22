# TPO_Executor

AI-powered placement intelligence platform for TPOs at Indian engineering colleges.

## Structure
- Monorepo: `server/` (Node.js + Express) and `client/` (React + Ant Design)
- Database: MongoDB via Mongoose
- Auth: JWT (bcryptjs + jsonwebtoken)
- Job Sources: Adapter pattern in `server/src/adapters/`

## Commands
- `npm run dev` — Start both server and client in development
- `npm run server` — Start server only
- `npm run client` — Start client only
- `cd server && npm test` — Run server tests
- `cd client && npm test` — Run client tests
- `node server/src/scripts/seedAdmin.js` — Seed initial admin user

## Key Patterns
- Adapters extend `BaseAdapter` and are registered in `AdapterRegistry`
- All job data is normalized through `server/src/utils/normalizer.js`
- Deduplication uses SHA-256 fingerprint + fuzzy string matching
- Auth middleware in `server/src/middleware/auth.js`, role guard in `roleGuard.js`
