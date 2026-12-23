# Harbor Health Hospital Management

Role-based hospital operations app for administrators, doctors, staff, and patients. The included information is synthetic. Never enter real patient information.

## Stack
React, Vite, Express, Mongoose, MongoDB Atlas, JWT, bcrypt, Zod.

## Local setup
1. Use Node.js 20 or newer.
2. Copy `server/.env.example` to `server/.env` and configure the `hospital_management` MongoDB URI, a random JWT secret of at least 32 characters, and a demo password of at least 20 characters.
3. Install dependencies in `server` and `client` with `npm install`.
4. From `server`, run `npm run seed`, then `npm run dev`.
5. From `client`, run `npm run dev`.

Demo emails are `admin@demo.hospital.test`, `doctor@demo.hospital.test`, `staff@demo.hospital.test`, and `patient@demo.hospital.test`. Use the locally configured `DEMO_ACCOUNT_PASSWORD` value.

## Limitations
This portfolio app is not certified as a clinical system. Do not use it for clinical decisions or real patient data. It does not claim regulatory compliance, clinical decision support, payment processing, or public deployment. Invoice statuses are internal staff records.
