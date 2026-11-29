import { Resend } from 'resend';
import { SITE } from './constants';

const apiKey = process.env.RESEND_API_KEY;
const from = process.env.EMAIL_FROM ?? `${SITE.name} <no-reply@velmax.example>`;

export const emailConfigured = Boolean(apiKey);

function client() {
  return apiKey ? new Resend(apiKey) : null;
}

function shell(title: string, body: string) {
  return `<div style="background:#080808;padding:40px 16px;font-family:Arial,sans-serif;color:#fff">
    <div style="max-width:560px;margin:auto;background:#151515;border:1px solid #292929;padding:32px">
      <div style="letter-spacing:6px;color:#D6B46A;font-size:20px;font-weight:bold">VELMAX</div>
      <h1 style="font-size:22px;margin:28px 0 12px">${title}</h1>
      <div style="color:#A1A1A1;line-height:1.7;font-size:14px">${body}</div>
      <div style="margin-top:32px;color:#666;font-size:12px">${SITE.tagline} · ${SITE.address}</div>
    </div>
  </div>`;
}

export async function sendVerificationEmail(to: string, token: string) {
  const resend = client();
  if (!resend) return false;
  const link = `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/auth/verify-email?token=${token}`;
  await resend.emails.send({
    from,
    to,
    subject: 'Verify your VELMAX account',
    html: shell('Welcome to VELMAX', `Please verify your email to complete your account setup.<br><br><a href="${link}" style="color:#D6B46A">Verify my email</a><br><br>This link expires in 24 hours.`),
  });
  return true;
}

export async function sendPasswordResetEmail(to: string, token: string) {
  const resend = client();
  if (!resend) return false;
  const link = `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/auth/reset-password?token=${token}`;
  await resend.emails.send({
    from,
    to,
    subject: 'Reset your VELMAX password',
    html: shell('Reset your password', `We received a request to reset your password.<br><br><a href="${link}" style="color:#D6B46A">Choose a new password</a><br><br>This link expires in 60 minutes. If you did not request this, ignore this email.`),
  });
  return true;
}

export async function sendOrderEmail(to: string, orderNumber: string, total: string) {
  const resend = client();
  if (!resend) return false;
  await resend.emails.send({
    from,
    to,
    subject: `VELMAX order ${orderNumber} confirmed`,
    html: shell('Thank you for your order', `Your order <strong>${orderNumber}</strong> for ${total} has been received. You can follow its progress in your account.`),
  });
  return true;
}

export async function sendContactEmail(name: string, email: string, subject: string, message: string) {
  const resend = client();
  if (!resend) return false;
  await resend.emails.send({
    from,
    to: process.env.EMAIL_FROM ?? 'concierge@velmax.example',
    replyTo: email,
    subject: `Contact form: ${subject}`,
    html: shell('New enquiry', `<strong>${name}</strong> (${email}) wrote:<br><br>${message.replace(/</g, '&lt;')}`),
  });
  return true;
}
