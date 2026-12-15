# SecureVault

SecureVault is a web workspace for encrypting files and text, signing files, and checking file integrity. The frontend is built with React and Vite; the API is a Spring Boot application that uses Supabase Auth, Storage, and Postgres when configured.

## Features

- File encryption and decryption with **AES-256-GCM** and passphrase-derived keys.
- Text encryption and decryption with copyable Base64 output.
- Digital file signatures, signature verification, and SHA-256 integrity checks.
- Per-account storage paths for encrypted files and account-scoped activity logs.
- Guest access to text and signature tools; an account is required for encrypted file storage.
- Responsive workspace with light and dark themes.
- Optional admin pages for account and feedback management.

## Stack

| Area | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4, React Router |
| Backend | Java 21, Spring Boot 3.2, Spring Security, Maven Wrapper |
| Authentication and storage | Supabase Auth, Supabase Storage, Supabase Postgres |
| File encryption | AES/GCM/NoPadding, PBKDF2WithHmacSHA256 |

## Requirements

- Node.js 20.19+ (or 22.12+) and npm
- Java 21+
- A Supabase project for sign-in, file storage, activity logs, and admin pages

The frontend can start without Supabase credentials. In that mode, account sign-in and file storage are unavailable, while guest text and signature tools remain usable against a running local API.

## Local setup

### 1. Configure the backend

Copy the root environment template:

```powershell
Copy-Item .env.example .env
```

On macOS or Linux, use `cp .env.example .env` instead. Add your Supabase project values to `.env`:

```dotenv
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
SUPABASE_JWT_SECRET=your-project-jwt-secret
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

Keep the service role key and JWT secret on the backend. Never put either value in a `VITE_` variable or commit `.env`.

### 2. Configure the frontend

Copy `frontend/.env.example` to `frontend/.env` and fill in the project URL and public anon key:

```powershell
Copy-Item frontend/.env.example frontend/.env
```

```dotenv
VITE_API_URL=http://localhost:8080/api
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

The frontend only needs the public anon key. Restart Vite after changing environment values.

### 3. Set up Supabase

In the Supabase SQL editor, run these files in order:

1. `sql/init.sql` — creates activity and feedback tables.
2. `sql/admin_setup.sql` — creates protected user profiles and the signup trigger.

The backend creates the private `encrypted_bucket` on the first file upload when the service role key is configured. If you create it manually, keep it private.

To enable admin access, promote a trusted account's `public.profiles.role` to `admin` and set `app_metadata.role` to `admin` on that user's Auth record. The backend trusts `app_metadata`; it does not grant admin access from user-editable metadata. Do this only with a trusted Supabase administrator account.

For local sign-up, adjust the Supabase email confirmation setting to match your project. If confirmation is enabled, users must follow the confirmation link before signing in.

### 4. Install and run

From the repository root:

```bash
npm run install:frontend
npm run dev
```

The combined command starts Vite and the Maven Wrapper. Open [http://localhost:5173](http://localhost:5173). The API health check is at [http://localhost:8080/api/health](http://localhost:8080/api/health).

You can also run each service in its own terminal:

```bash
npm run dev:frontend
npm run dev:backend
```

The Maven Wrapper downloads Maven if it is not already available. Java 21 is still required.

## Build

Build both parts from the repository root:

```bash
npm run build:frontend
npm run build:backend
```

The frontend build runs TypeScript project checks before Vite creates `frontend/dist`. The backend build uses Maven and creates its packaged application under `backend/target`.

## Encryption and file handling

- Passphrases must be at least 8 characters.
- File encryption uses AES-256-GCM with a random salt and IV. The AES key is derived with PBKDF2-HMAC-SHA256 (100,000 iterations by default; configurable in `backend/src/main/resources/application.yml`).
- Text encryption uses the same AES-GCM service and returns a Base64 representation of the encrypted payload.
- Encrypted file objects are stored under an account-specific path in Supabase Storage. The passphrase is not stored with the object.
- After encrypting a file, keep the downloaded file ID and passphrase. Both are needed to recover it later.
- Decryption verifies the GCM authentication tag before sending plaintext to the browser. Large file processing uses temporary disk files to keep memory use bounded.

This project sends encryption requests to its backend. Deploy it behind HTTPS, keep server credentials private, and choose a strong passphrase. The project does not claim client-side or zero-knowledge encryption.

### Existing stored files

New file objects are placed under `<Supabase user ID>/<file ID>` to isolate accounts. Files uploaded by older versions were stored at the bucket root and are not read through the new account-scoped path. Back them up and migrate them to the matching account path before relying on this version for those files.

## API overview

The backend base path is `/api`.

| Method | Path | Purpose | Access |
| --- | --- | --- | --- |
| `GET` | `/health` | API health check | Public |
| `POST` | `/text/encrypt` | Encrypt text | Public |
| `POST` | `/text/decrypt` | Decrypt text | Public |
| `POST` | `/encrypt` | Encrypt and store a file | Supabase JWT |
| `GET` | `/download-encrypted/{fileId}` | Download encrypted file bytes | Supabase JWT, owner path |
| `POST` | `/decrypt/{fileId}` | Decrypt and download a file | Supabase JWT, owner path |
| `GET` | `/audit-logs` | Read activity records | Supabase JWT |
| `GET` | `/signature/generate-keypair` | Generate a signing key pair | Public |
| `POST` | `/signature/sign` | Sign an uploaded file | Public |
| `POST` | `/signature/verify` | Verify an uploaded file and signature | Public |
| `POST` | `/integrity/hash` | Calculate a file hash | Public |
| `POST` | `/support` | Send feedback | Public |

File encryption, download, decryption, and activity-log API routes require a valid Supabase access token. Admin API routes also require the server-managed `app_metadata.role = "admin"`. The frontend attaches the current session token automatically.

## Docker

Docker Compose expects the root `.env` file and exposes the frontend on port 80 and the API on port 8080:

```bash
docker compose up --build
```

Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and the backend Supabase values in `.env` before starting. The browser reaches the local API at `http://localhost:8080`.

## Troubleshooting

### The frontend says Supabase is not configured

Create `frontend/.env` from `frontend/.env.example`, fill in the project URL and anon key, and restart Vite. The root `.env` is read by the backend and Docker Compose; Vite reads the frontend environment file.

### The API cannot connect to Supabase

Check `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_JWT_SECRET` in the root `.env`. Confirm the private bucket and SQL tables exist. Restart the backend after changing `.env`.

### A file cannot be decrypted

Use the complete file ID returned during encryption and the exact same passphrase. The file ID must belong to the currently signed-in account. Check that the encrypted file was not altered or truncated.

### The browser reports a CORS error

Add the frontend origin to `CORS_ALLOWED_ORIGINS`, for example `http://localhost:5173`, then restart Spring Boot.

## Repository layout

```text
frontend/      React app and Vite configuration
backend/       Spring Boot API and Maven Wrapper
sql/           Supabase schema and profile setup
scripts/       Cross-platform development and Maven launch scripts
```

## License

No license file is currently included. Contact the repository owner before reusing this project outside the repository.
