import { config, isEmailDeliveryConfigured } from '../config.js';

export interface EmailVerificationPayload {
  to: string;
  code: string;
  expiresMinutes: number;
  displayName?: string;
}

export interface EmailSender {
  sendVerificationCode(payload: EmailVerificationPayload): Promise<void>;
}

export class EmailNotConfiguredError extends Error {
  readonly code = 'EMAIL_NOT_CONFIGURED';
  constructor(message?: string) {
    super(
      message ??
        'Server email delivery is not configured. Set EMAIL_PROVIDER (resend, brevo, or postmark), AUTH_EMAIL_FROM, and the matching API key in backend environment variables.'
    );
    this.name = 'EmailNotConfiguredError';
  }
}

function buildEmailHtml(payload: EmailVerificationPayload): string {
  const greeting = payload.displayName ? `Hi ${payload.displayName},` : 'Hello,';
  return `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #070d1f; color: #e2e8f0; border-radius: 16px; border: 1px solid #1e293b;">
      <h2 style="margin: 0 0 12px; color: #22d3ee;">LogicGalaxy Verification</h2>
      <p style="font-size: 14px; line-height: 1.5; margin: 0 0 12px;">${greeting}</p>
      <p style="font-size: 14px; line-height: 1.5; margin: 0 0 16px;">Your verification code is:</p>
      <div style="font-size: 32px; font-weight: 800; letter-spacing: 8px; padding: 14px 18px; text-align: center; background: #0f172a; border-radius: 12px; border: 1px solid #334155; color: #f8fafc;">
        ${payload.code}
      </div>
      <p style="font-size: 12px; color: #94a3b8; margin: 16px 0 0;">
        This code expires in ${payload.expiresMinutes} minutes and can only be used once. If you did not sign in to LogicGalaxy, ignore this email and change your password.
      </p>
    </div>
  `;
}

function buildEmailText(payload: EmailVerificationPayload): string {
  return [
    'LogicGalaxy Verification',
    '',
    `Your verification code is: ${payload.code}`,
    '',
    `This code expires in ${payload.expiresMinutes} minutes and can only be used once.`,
    'If you did not request this, ignore this email.',
  ].join('\n');
}

export class ConfiguredEmailSender implements EmailSender {
  async sendVerificationCode(payload: EmailVerificationPayload): Promise<void> {
    if (!isEmailDeliveryConfigured) {
      throw new EmailNotConfiguredError();
    }

    const subject = 'Your LogicGalaxy Verification Code';
    const html = buildEmailHtml(payload);
    const text = buildEmailText(payload);

    if (config.emailProvider === 'resend') {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.resendApiKey}`,
        },
        body: JSON.stringify({
          from: config.authEmailFrom,
          to: [payload.to],
          subject,
          html,
          text,
        }),
      });
      if (!resp.ok) {
        throw new Error(`Email provider rejected delivery (HTTP ${resp.status}).`);
      }
      return;
    }

    if (config.emailProvider === 'brevo') {
      const match = config.authEmailFrom.match(/^(.*?)<(.+)>$/);
      const sender = match
        ? { name: match[1].trim().replace(/^"|"$/g, ''), email: match[2].trim() }
        : { email: config.authEmailFrom.trim() };

      const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': config.brevoApiKey,
        },
        body: JSON.stringify({
          sender,
          to: [{ email: payload.to }],
          subject,
          htmlContent: html,
          textContent: text,
        }),
      });
      if (!resp.ok) {
        throw new Error(`Email provider rejected delivery (HTTP ${resp.status}).`);
      }
      return;
    }

    if (config.emailProvider === 'postmark') {
      const resp = await fetch('https://api.postmarkapp.com/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Postmark-Server-Token': config.postmarkServerToken,
        },
        body: JSON.stringify({
          From: config.authEmailFrom,
          To: payload.to,
          Subject: subject,
          HtmlBody: html,
          TextBody: text,
        }),
      });
      if (!resp.ok) {
        throw new Error(`Email provider rejected delivery (HTTP ${resp.status}).`);
      }
      return;
    }

    throw new EmailNotConfiguredError();
  }
}
