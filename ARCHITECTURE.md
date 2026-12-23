# Architecture

The React/Vite staff console talks to an Express JSON API. Express applies Helmet, explicit CORS, JSON size limits, rate limiting on login, Zod request validation, JWT authentication, and role gates. Mongoose persists users, departments, doctors, patients, appointments, medical records, prescriptions, and invoices in the separate `hospital_management` Atlas database.

## Main workflows

1. Staff/admin creates a patient account; bcrypt stores only a password hash.
2. Patient or staff books an appointment with an available doctor; server checks date and schedule conflicts.
3. Doctor/admin records a visit and prescription.
4. Staff creates an invoice and records its manual status.
5. Dashboard aggregates active directory counts, today's appointments, revenue ledger, and upcoming schedule.

The seed uses stable synthetic identifiers and upserts only its own sample records. Test records use unique synthetic IDs and scoped cleanup. No transactions span workflows, and this portfolio system is not approved for real clinical records.
