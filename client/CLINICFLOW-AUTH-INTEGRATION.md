# ClinicFlow staff login integration

This overlay adds the staff login experience to the frontend using the existing NestJS `POST /api/v1/auth/login` endpoint.

## Included
- Login page with API error handling.
- Authentication context and current-user state.
- Session-scoped token storage (`sessionStorage`).
- Axios Bearer token request interceptor.
- Automatic local sign-out and redirect after HTTP 401.
- Protected application routes.
- ADMIN-only access to the administration workspace.
- Access-denied page.
- Logout control and signed-in staff identity in the application header.

## Important security boundary
The current backend exposes `POST /auth/register` publicly and creates a user with the schema's default role. This frontend intentionally does not expose public registration. Before operational use, the backend team must replace unrestricted public registration with administrator-authorized staff account provisioning and review the role-assignment flow.

`sessionStorage` is a pragmatic capstone integration choice, not an XSS-proof token vault. A production deployment should consider HttpOnly, Secure, SameSite cookies and appropriate CSRF protections. Use synthetic data during development.

## Apply
Copy the files in this archive into the matching paths in the ClinicFlow repository, allowing the listed existing files to be replaced:
- `client/src/App.tsx`
- `client/src/shared/api.ts`

All other files are new. Do not replace unrelated local files or `.env` files.

## Validate
From `client/`:
```powershell
npm run lint
npm run build
```

Then run the API and frontend, sign in using a staff account already provisioned in the database, and verify:
1. A valid account can sign in and reaches the patient workspace.
2. An invalid password displays an error without exposing server internals.
3. Refreshing a protected page preserves the session while the browser session remains active.
4. Logging out returns to `/login`.
5. A non-ADMIN user navigating to `/admin` receives the access-denied page.
6. An expired/invalid token (API HTTP 401) clears the local session and returns to login.

No database migration is included. No existing admin, patient, appointment, queue or journey screen is deleted.
