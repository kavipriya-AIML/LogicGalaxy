# Supabase & Email Verification Setup Guide

LogicGalaxy uses **password-first authentication with real email verification codes**:
- **Create Account**: Supabase Auth (`signUp`) with **Email Confirmation enabled** (`{{ .Token }}` 6-digit code template).
- **Sign In (Every Login)**: Backend validates email + password against Supabase Auth first. Only after the password succeeds does the backend create a short-lived `login_challenges` row and trigger a real 6-digit verification email.
  - **Default (`EMAIL_PROVIDER=supabase`)**: Uses Supabase Auth's built-in 6-digit `{{ .Token }}` email — **no separate Resend/Brevo/Postmark key required!**
  - **Optional high-volume SMTP/API providers**: Set `EMAIL_PROVIDER=resend` (or `brevo` / `postmark`), `AUTH_EMAIL_FROM`, and the matching API key.
- **Database Enforcement**: Migration `005_password_email_mfa_auth.sql` enforces `public.is_verified_login_session()` on every private table and `public.is_admin_user()`, so direct API or database queries before completing verification are denied — even if someone calls `signInWithOtp` directly from the browser.
- **Forgot Password**: Uses Supabase password recovery (`resetPasswordForEmail` + `verifyOtp({ type: 'recovery' })` or link) and signs out after saving the new password.

## 1. Quick Setup (Only 3 Supabase Values Needed)
1. Create a project at [supabase.com](https://supabase.com).
2. From **Settings → API**, copy Project URL, `anon` public key, and `service_role` secret key.
3. Copy `.env.example` to `.env` (never commit `.env` or share secrets):
   ```env
   VITE_SUPABASE_URL=<your-project-url>
   VITE_SUPABASE_ANON_KEY=<your-anon-key>
   SUPABASE_URL=<your-project-url>
   SUPABASE_ANON_KEY=<your-anon-key>
   SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
   EMAIL_PROVIDER=supabase
   ```

## 2. Run Database Migrations & Seed Data
In Supabase **SQL Editor**, run in order:
1. `database/migrations/001_initial_schema.sql`
2. `database/migrations/002_rls_policies.sql`
3. `database/migrations/003_robot_lab_and_goals.sql`
4. `database/migrations/004_multiskill_scenarios.sql`
5. `database/migrations/005_password_email_mfa_auth.sql`
6. `database/seed/001_seed_catalog.sql`

## 3. Supabase Authentication Settings
1. Go to **Authentication → Providers → Email**:
   - Enable **Email** provider.
   - Enable **Confirm email**.
2. Go to **Authentication → URL Configuration**:
   - **Site URL**: `http://localhost:5173` (or your HTTPS domain in production).
   - **Redirect URLs**:
     - `http://localhost:5173/verify-email`
     - `http://localhost:5173/reset-password`
3. Go to **Authentication → Email Templates**:
   - Update **Confirm signup** AND **Magic Link / OTP** templates to show the 6-digit token:
     ```html
     <h2>LogicGalaxy Verification</h2>
     <p>Your verification code is:</p>
     <p style="font-size: 28px; font-weight: bold; letter-spacing: 6px;">{{ .Token }}</p>
     <p>If you did not request this, ignore this email.</p>
     ```
   - Keep `{{ .ConfirmationURL }}` (and optionally `{{ .Token }}`) in **Reset password**.
4. For public production traffic, configure **Custom SMTP** under **Project Settings → Authentication → SMTP Settings** so emails deliver reliably beyond Supabase's development rate limit.

## 4. Restart After Saving `.env`
```powershell
# Terminal 1 (Backend API on port 4000)
Set-Location backend; npm.cmd run dev

# Terminal 2 (Frontend on port 5173)
npm.cmd run dev
```
