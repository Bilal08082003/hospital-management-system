# Testing Results

Executed 2026-12-23.

- `npm test` (server): 10 passed, 0 failed, 0 skipped. Includes API health, invalid login, missing auth, patient role denial, validation, seeded admin dashboard/reports, patient-scoped dashboard, appointment create/list/status update, patient profile create/update/soft-disable, doctor record and prescription creation, invoice payment-state update, and scoped Atlas persistence.
- `npm run test:db`: 1 passed, 0 failed, 0 skipped.
- `npm run seed`: passed twice. Synthetic database counts after repeat: 4 users, 3 departments, 1 doctor, 1 patient, 1 appointment, 1 record, 1 prescription, 1 invoice.
- `npm run build` (client): passed; Vite production bundle generated.
- Server and client `npm audit --omit=dev`: 0 vulnerabilities reported each.
- Live backend `GET /api/health`: returned `{ "ok": true, "service": "hospital-management-api" }`.

Browser visual inspection was not performed. Deployment was not performed. Test and seed records are synthetic; no real patient data was used.

