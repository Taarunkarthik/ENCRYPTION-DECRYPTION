# SecureVault backend

Spring Boot REST API for SecureVault. See the repository root [README](../README.md) for the full setup, Supabase configuration, and API overview.

## Requirements

- Java 21+
- Supabase project values in the repository root `.env` for account-backed file storage

## Run locally

From the repository root:

```bash
npm run dev:backend
```

Or use the Maven Wrapper directly from this directory:

```bash
./mvnw spring-boot:run
```

On Windows, run `mvnw.cmd spring-boot:run`. The API listens on port 8080 by default. Check `http://localhost:8080/api/health` for its status.

## Build

From the repository root, run `npm run build:backend`. To invoke Maven directly, use `./mvnw clean package` (or `mvnw.cmd clean package` on Windows).

The backend encrypts files with AES-256-GCM and derives keys from passphrases using PBKDF2-HMAC-SHA256. File-storage, decryption, activity-log, and admin routes require a valid Supabase JWT.
