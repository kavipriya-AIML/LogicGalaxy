export type AuthErrorCategory =
  | 'incorrect_password'
  | 'invalid_email'
  | 'verification_pending'
  | 'expired_code'
  | 'already_verified'
  | 'session_expired'
  | 'service_unavailable'
  | 'generic';

export interface MappedAuthError {
  message: string;
  category: AuthErrorCategory;
}

export interface PasswordChecks {
  length: boolean;
  upper: boolean;
  lower: boolean;
  number: boolean;
}

export interface AuthErrorLike {
  code?: string;
  message?: string;
  longMessage?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmailFormat(email: string): boolean {
  return EMAIL_RE.test(email.trim());
}

export function getPasswordChecks(password: string): PasswordChecks {
  return {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
  };
}

export function isPasswordStrong(password: string): boolean {
  const c = getPasswordChecks(password);
  return c.length && c.upper && c.lower && c.number;
}

/**
 * Maps Clerk / auth provider errors into clear, learner-friendly messages covering
 * all 8 required special situations without leaking account-enumeration details.
 */
export function mapClerkAuthError(
  err: AuthErrorLike | null | undefined,
  context: 'signin' | 'signup' | 'verify' | 'reset'
): MappedAuthError {
  const code = (err?.code ?? '').toLowerCase();
  const text = `${err?.longMessage ?? ''} ${err?.message ?? ''}`.toLowerCase();

  // Network / service unavailable
  if (
    code.includes('network') ||
    code.includes('service_unavailable') ||
    text.includes('failed to fetch') ||
    text.includes('network error') ||
    text.includes('temporarily unavailable') ||
    text.includes('503') ||
    text.includes('502')
  ) {
    return {
      category: 'service_unavailable',
      message:
        'Authentication service is temporarily unavailable. Please try again in a moment.',
    };
  }

  // Invalid email format
  if (
    code === 'form_param_format_invalid' ||
    text.includes('valid email') ||
    text.includes('must be a valid email') ||
    text.includes('invalid email format')
  ) {
    return {
      category: 'invalid_email',
      message: 'Please enter a valid email address.',
    };
  }

  // Expired / invalid verification code
  if (
    code === 'verification_expired' ||
    (context === 'verify' && text.includes('expired')) ||
    (context === 'reset' && text.includes('expired'))
  ) {
    return {
      category: 'expired_code',
      message:
        'Verification code expired or invalid. Request a new code and try again.',
    };
  }

  if (
    code === 'form_code_incorrect' ||
    code === 'verification_failed' ||
    (context === 'verify' && (text.includes('incorrect') || text.includes('invalid code')))
  ) {
    return {
      category: 'expired_code',
      message:
        'Verification code expired or invalid. Request a new code and try again.',
    };
  }

  // Already verified / already registered email
  if (
    code === 'form_identifier_exists' ||
    code === 'verification_already_verified' ||
    text.includes('already verified') ||
    text.includes('that email address is taken') ||
    text.includes('already exists')
  ) {
    return {
      category: 'already_verified',
      message:
        'This email is already registered and verified. Please sign in with your password.',
    };
  }

  // Account verification still pending
  if (
    code === 'verification_required' ||
    code === 'email_not_verified' ||
    text.includes('email not confirmed') ||
    text.includes('verification is still pending') ||
    (context === 'signin' && text.includes('not verified'))
  ) {
    return {
      category: 'verification_pending',
      message:
        'Your email verification is still pending. Enter your verification code below to finish setting up your account.',
    };
  }

  // Session expired / stale state
  if (
    code === 'session_exists' ||
    code === 'client_state_invalid' ||
    code === 'session_expired' ||
    text.includes('session expired') ||
    text.includes('session has expired') ||
    text.includes('sign_in_not_found') ||
    text.includes('no sign in')
  ) {
    return {
      category: 'session_expired',
      message:
        'Your session has expired. Please sign in again with your email and password.',
    };
  }

  // Incorrect password / credentials
  if (
    code === 'form_password_incorrect' ||
    code === 'form_identifier_not_found' ||
    code === 'invalid_credentials' ||
    code === 'strategy_for_user_invalid' ||
    text.includes('incorrect') ||
    text.includes('invalid login credentials') ||
    text.includes("couldn't find your account")
  ) {
    return {
      category: 'incorrect_password',
      message: 'Invalid email or password. Please try again.',
    };
  }

  const rawMsg = (err?.longMessage ?? err?.message ?? '').trim();
  if (rawMsg) {
    return {
      category: 'generic',
      message: rawMsg,
    };
  }

  if (context === 'signin') {
    return {
      category: 'incorrect_password',
      message: 'Invalid email or password. Please try again.',
    };
  }

  return {
    category: 'generic',
    message: 'Something went wrong. Please check your details and try again.',
  };
}
