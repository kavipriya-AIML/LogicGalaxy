import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  getPasswordChecks,
  isPasswordStrong,
  isValidEmailFormat,
  mapClerkAuthError,
} from '../src/utils/authMessages.js';

function run() {
  console.log('1) Email & password validators work accurately...');
  assert.equal(isValidEmailFormat('learner@example.com'), true);
  assert.equal(isValidEmailFormat('bad-email'), false);
  assert.equal(isValidEmailFormat('a@b'), false);
  assert.equal(isPasswordStrong('StrongPass1'), true);
  assert.equal(isPasswordStrong('weak'), false);
  assert.equal(getPasswordChecks('StrongPass1').upper, true);
  assert.equal(getPasswordChecks('strongpass1').upper, false);

  console.log('2) All 8 special auth error situations map clearly...');
  assert.equal(mapClerkAuthError({ code: 'form_password_incorrect' }, 'signin').category, 'incorrect_password');
  assert.equal(mapClerkAuthError({ code: 'form_identifier_not_found' }, 'signin').category, 'incorrect_password');
  assert.equal(mapClerkAuthError({ code: 'form_param_format_invalid' }, 'signin').category, 'invalid_email');
  assert.equal(mapClerkAuthError({ code: 'email_not_verified' }, 'signin').category, 'verification_pending');
  assert.equal(mapClerkAuthError({ code: 'verification_expired' }, 'verify').category, 'expired_code');
  assert.equal(mapClerkAuthError({ code: 'form_code_incorrect' }, 'verify').category, 'expired_code');
  assert.equal(mapClerkAuthError({ code: 'form_identifier_exists' }, 'signup').category, 'already_verified');
  assert.equal(mapClerkAuthError({ code: 'session_expired' }, 'signin').category, 'session_expired');
  assert.equal(mapClerkAuthError({ message: 'Failed to fetch' }, 'signin').category, 'service_unavailable');

  console.log('3) ClerkLoginView uses password sign-in ONLY (never sends sign-in email OTP automatically)...');
  const loginSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/LoginPage.tsx'), 'utf8');
  assert.ok(loginSrc.includes('useSignIn'));
  assert.ok(loginSrc.includes('useSignUp'));
  assert.ok(loginSrc.includes('signIn.password('));
  assert.equal(loginSrc.includes('signIn.emailCode.sendCode'), false);
  assert.ok(loginSrc.includes('signUp.password('));
  assert.ok(loginSrc.includes('signUp.verifications.sendEmailCode()'));
  assert.ok(loginSrc.includes('signUp.verifications.verifyEmailCode('));
  assert.ok(loginSrc.includes('Resend Code'));
  assert.ok(loginSrc.includes('Additional security check requested by authentication provider'));
  assert.ok(loginSrc.includes('clerk-signup-confirm'));

  console.log('4) Session restore & RootEntry open /dashboard directly without repeated verification...');
  const appSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  assert.ok(appSrc.includes('return <Navigate to="/dashboard" replace />;'));

  const authSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/hooks/useAuth.tsx'), 'utf8');
  assert.ok(authSrc.includes('supabase.auth.getSession()'));
  assert.ok(authSrc.includes('expMs > Date.now() + 60_000'));

  console.log('5) Forgot Password recovery flow stays intact...');
  const forgotSrc = fs.readFileSync(path.resolve(process.cwd(), 'src/pages/ForgotPasswordPage.tsx'), 'utf8');
  assert.ok(forgotSrc.includes('resetPasswordEmailCode.sendCode'));
  assert.ok(forgotSrc.includes('resetPasswordEmailCode.verifyCode'));
  assert.ok(forgotSrc.includes('resetPasswordEmailCode.submitPassword'));

  console.log('ALL_SMART_AUTH_NO_REPEAT_OTP_TESTS_PASSED');
}

run();
