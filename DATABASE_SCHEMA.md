# Database Schema

Database: `hospital_management`.

- User: unique email, bcrypt hash, role, active flag.
- Department: unique name, description, active flag.
- Doctor: linked user and department, specialty, unique license identifier, availability.
- Patient: linked user, unique patient code, optional contact fields and allergies.
- Appointment: patient, doctor, start, reason, workflow status.
- MedicalRecord: patient, doctor, optional appointment, visit time, diagnosis, notes, vitals.
- Prescription: patient, doctor, optional record, medicine details and instructions.
- Invoice: patient, optional appointment, amount, description, manual status, paid date.

Mongoose references connect workflow records. Seed entries are synthetic and upserted; seed does not drop collections.
