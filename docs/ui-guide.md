# ClinicFlow UI guide

## Frontend scope

The frontend is a React + Vite + TypeScript application in `client/`. The application shell is owned by Sarah and provides responsive navigation for appointments, the reception queue, and the Smart Patient Journey.

- `src/App.tsx` — routed application shell and navigation.
- `src/shared/api.ts` — shared Axios client, API types, and request error handling.
- `src/shared/ui.tsx` — shared page headers, status pills, loading, empty, and error states.
- `src/features/appointments/` — appointment creation and list integration.
- `src/features/queue/` — reception queue listing and status controls.
- `src/features/journey/` — saved patient journey timeline and stage updates.

## API configuration

Set `VITE_API_BASE_URL` to the deployed backend URL including `/api/v1`. When the variable is not set, local development uses `http://localhost:3000/api/v1`.

The screens use these backend contracts:

- `GET /appointments`, `GET /patients`, `GET /departments`
- `POST /appointments` with `patientId`, `departmentId`, and ISO `scheduledAt`
- `GET /queue`
- `PATCH /queue/:id/status` with a queue status
- `GET /visits/:id/journey`
- `PATCH /visits/:id/journey` with `stage` and `status`

The frontend does not fabricate appointment, queue, or journey records. If the API is unavailable, the UI presents an actionable error state.

## UI behavior

All data screens expose loading, empty, and error states. Form validation prevents an appointment from being submitted without a patient, department, and date/time. Queue and journey changes are sent to the API and the relevant data is reloaded after a successful update so the UI reflects persisted state.

The layout uses a light canvas, navy navigation, teal accents, visible status indicators, and a mobile breakpoint at 620px. Tables remain horizontally scrollable on small screens, while navigation becomes a compact horizontal menu.

## Local verification

```bash
cd client
npm install
npm run lint
npm run build
npm run dev
```

The backend must be running with the API routes described above for appointment, queue, and journey data to populate. Use fictional patient data only.
