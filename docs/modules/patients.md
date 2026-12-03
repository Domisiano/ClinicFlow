# ClinicFlow - Patient Management Module

## 1. Overview

The Patient Management module handles patient registration, patient profiles and patient records within ClinicFlow.

It provides a central way to register, retrieve, update and maintain patient information.

## 2. Responsibilities

- Register new patients.
- Automatically generate unique patient numbers.
- Validate required patient information.
- Retrieve all registered patients.
- Retrieve an individual patient.
- Update existing patient information.

## 3. Patient Information

Each patient record contains:

- Patient ID
- Unique patient number
- First name
- Last name
- Full name
- Date of birth
- Gender
- Phone number
- Email address (optional)
- Residential address (optional)
- Emergency contact name (optional)
- Emergency contact phone (optional)
- Registration date

## 4. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /patients | Register a new patient |
| GET | /patients | Retrieve all patients |
| GET | /patients/:id | Retrieve an individual patient |
| PATCH | /patients/:id | Update patient information |

## 5. Validation

- First name is required.
- Last name is required.
- Date of birth is required and must be valid.
- Date of birth cannot be in the future.
- Gender is required.
- Phone number is required.
- Patient numbers are generated automatically.
- Patient numbers must be unique.

## 6. Database

The Patient model is managed using Prisma ORM and PostgreSQL.

Patient records are connected to:
- Appointments
- Patient visits

The existing patient relationships are preserved.

## 7. Security

- Patient information must be protected.
- Only authorized users should access patient records.
- Development and demonstration must use fictional patient data.
- Authentication and authorization must be enforced through the application's security layer.

## 8. Testing

Automated tests are included for:
- Patients service initialization.
- Patient retrieval.
- Patients controller initialization.

Additional tests should cover:
- Successful patient registration.
- Missing required fields.
- Invalid dates of birth.
- Duplicate patient numbers.
- Retrieving individual patients.
- Updating patient information.