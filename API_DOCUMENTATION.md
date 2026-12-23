# API Documentation

Base path `/api`; protected routes require `Authorization: Bearer <JWT>`.

- `GET /health`; `POST /auth/login` with `{email,password}`; `GET /me`.
- `GET /dashboard` for admin/staff/doctor.
- Admin/staff `GET /reports` returns appointment status, invoice status totals, monthly appointments, and department doctor counts.
- `GET /departments`; admin `POST /departments` with `{name,description?}` and `PATCH /departments/:id` with partial name/description/active fields.
- `GET /doctors?search=&department=&page=&limit=`; admin `POST /doctors` with account and specialty fields and `PATCH /doctors/:id` with department/specialty/availability.
- Staff/admin `GET /patients?search=&page=&limit=`; staff/admin `POST /patients`, `PATCH /patients/:id`; admin `DELETE /patients/:id` soft-disables account access. Permitted `GET /patients/:id`.
- `GET /appointments?status=&from=&to=&page=&limit=`; patient self-booking or staff/admin `POST /appointments`.
- Admin/staff/doctor `PATCH /appointments/:id/status` with `confirmed|completed|cancelled|no_show`.
- Doctor/admin `GET /records`, `POST /records`, `GET /prescriptions`, and `POST /prescriptions`.
- Staff/admin/patient `GET /invoices`; staff/admin `POST /invoices` and `PATCH /invoices/:id/status`.

Errors use 400 for invalid input, 401 for invalid/missing authentication, 403 for role/ownership denial, 409 for duplicate values or scheduling conflicts. Sensitive clinical endpoints should receive security and privacy review before any real use.
