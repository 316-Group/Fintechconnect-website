import nodemailer from "nodemailer";
import { Resend } from "resend";
import { keySetupHint } from "@/utils/helper";

export type VerificationEntry = {
  code: string;
  createdAt: number;
};

const verificationCodes = new Map<string, VerificationEntry>();

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function generateVerificationCode() {
  return Math.floor(100000 + Math.random() * 900000)
    .toString()
    .padStart(6, "0");
}

export function storeVerificationCode(email: string, code?: string) {
  const normalizedEmail = normalizeEmail(email);
  const verificationCode = code ?? generateVerificationCode();

  verificationCodes.set(normalizedEmail, {
    code: verificationCode,
    createdAt: Date.now(),
  });

  return verificationCode;
}

export function getVerificationCode(email: string) {
  return verificationCodes.get(normalizeEmail(email));
}

export function deleteVerificationCode(email: string) {
  verificationCodes.delete(normalizeEmail(email));
}

type OutgoingEmail = { to: string; subject: string; html: string; text: string };

/**
 * Sends through the domain's own mailbox (Spacemail) when the SMTP_* variables are set, or through
 * Resend when its variables are set. Returns null when neither is configured.
 */
function getMailer(): { name: string; send: (email: OutgoingEmail) => Promise<unknown> } | null {
  const smtpHost = process.env.SMTP_HOST;
  const smtpUser = process.env.SMTP_USER;
  const smtpPass = process.env.SMTP_PASS;
  if (smtpHost && smtpUser && smtpPass) {
    const port = Number(process.env.SMTP_PORT || 465);
    const transport = nodemailer.createTransport({
      host: smtpHost,
      port,
      // Port 465 uses TLS from the start; 587 upgrades with STARTTLS.
      secure: port === 465,
      auth: { user: smtpUser, pass: smtpPass },
      connectionTimeout: 15_000,
    });
    // Mailbox providers only accept mail "from" the signed-in mailbox (or one of its aliases).
    const from = process.env.SMTP_FROM || `FintecConnect <${smtpUser}>`;
    return { name: "SMTP", send: (email) => transport.sendMail({ from, ...email }) };
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (apiKey && !apiKey.startsWith("re_xxxx") && apiKey.trim().length > 10 && from) {
    const resend = new Resend(apiKey);
    return {
      name: "Resend",
      send: async (email) => {
        const { data, error } = await resend.emails.send({ from, ...email });
        if (error) throw new Error(error.message || "Resend rejected the email");
        return data;
      },
    };
  }

  return null;
}

function logCodeForDev(email: string, code: string, reason: string) {
  console.log(
    `\n=======================================================\n` +
      `[DEV MODE - ${reason}]\n` +
      `Verification code for ${email}: ${code}\n` +
      `=======================================================\n`
  );
}

export async function sendVerificationEmail({
  email,
  fullName,
  code,
}: {
  email: string;
  fullName?: string;
  code: string;
}) {
  const isDev = process.env.NODE_ENV !== "production";
  const mailer = getMailer();

  if (!mailer) {
    if (isDev) {
      logCodeForDev(email, code, "NO EMAIL SERVICE CONFIGURED");
      return { sent: false, code, devMode: true };
    }
    throw new Error(
      `Email delivery is not configured. ${keySetupHint("SMTP_HOST, SMTP_USER and SMTP_PASS (or RESEND_API_KEY and RESEND_FROM_EMAIL)")}`
    );
  }

  const greeting = `Hello${fullName ? ` ${escapeHtml(fullName)}` : ""},`;
  try {
    const data = await mailer.send({
      to: email,
      subject: "Verify your email address",
      text:
        `${fullName ? `Hello ${fullName},` : "Hello,"}\n\n` +
        `Thanks for signing up with FintecConnect. Your verification code is: ${code}\n\n` +
        `If you did not create this account, you can safely ignore this email.\n\nFintecConnect`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a; max-width: 560px; margin: 0 auto;">
          <h2 style="margin-bottom: 16px;">Verify your email</h2>
          <p>${greeting}</p>
          <p>Thanks for signing up with FintecConnect. Use the code below to verify your email address:</p>
          <div style="margin: 24px 0; padding: 20px 24px; background: #eff6ff; border-radius: 12px; text-align: center; border: 1px solid #dbeafe;">
            <div style="font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; color: #475569; margin-bottom: 8px;">Verification code</div>
            <div style="font-size: 36px; font-weight: 700; letter-spacing: 0.25em; color: #0f172a;">${code}</div>
          </div>
          <p>If you did not create this account, you can safely ignore this email.</p>
          <p style="margin-top: 20px;">Best,<br />FintecConnect</p>
        </div>
      `,
    });
    return { sent: true, code, data };
  } catch (err) {
    if (isDev) {
      console.warn(`[DEV MODE] ${mailer.name} email delivery failed, falling back to console log:`, err);
      logCodeForDev(email, code, `${mailer.name} NOT DELIVERED`);
      return { sent: false, code, devMode: true, error: err instanceof Error ? err.message : String(err) };
    }
    throw err;
  }
}

/** The person's name goes into the email's HTML, so it must not be able to add markup. */
function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
}

/**
 * Emails a team invitation: who invited them, to which workspace, with which role, and the
 * link to accept it. Never throws: the invitation is already saved, so the caller reports
 * `sent: false` and the inviter can resend. With no mail service in development, the link
 * is printed to the server console instead.
 */
export async function sendInvitationEmail({
  to,
  inviterName,
  workspaceName,
  roleName,
  message,
  link,
  expiresAt,
}: {
  to: string;
  inviterName: string;
  workspaceName: string;
  roleName: string;
  message?: string | null;
  link: string;
  expiresAt: Date;
}): Promise<{ sent: boolean; error?: string }> {
  const mailer = getMailer();
  if (!mailer) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`\n[DEV MODE - NO EMAIL SERVICE CONFIGURED]\nInvitation link for ${to}: ${link}\n`);
    }
    return { sent: false, error: "Email delivery is not configured." };
  }

  const expires = expiresAt.toLocaleString("en-GB", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
  const note = message?.trim();
  try {
    await mailer.send({
      to,
      subject: `${inviterName} invited you to ${workspaceName} on FintecConnect`,
      text:
        `${inviterName} invited you to join ${workspaceName} on FintecConnect as ${roleName}.\n\n` +
        (note ? `Their message: "${note}"\n\n` : "") +
        `Accept the invitation: ${link}\n\n` +
        `The link works until ${expires} UTC. Sign in or create your account with ${to} to accept it.\n` +
        `If you weren't expecting this, you can ignore this email.\n\nFintecConnect`,
      html: `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #0f172a; max-width: 560px; margin: 0 auto;">
          <h2 style="margin-bottom: 16px;">You're invited to ${escapeHtml(workspaceName)}</h2>
          <p><strong>${escapeHtml(inviterName)}</strong> invited you to join <strong>${escapeHtml(workspaceName)}</strong> on FintecConnect as <strong>${escapeHtml(roleName)}</strong>.</p>
          ${note ? `<p style="margin: 20px 0; padding: 14px 18px; background: #f8fafc; border-left: 3px solid #0040df; border-radius: 6px; color: #334155;">${escapeHtml(note)}</p>` : ""}
          <p style="margin: 28px 0;">
            <a href="${escapeHtml(link)}" style="display: inline-block; padding: 12px 22px; background: #0040df; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 600;">Accept invitation</a>
          </p>
          <p style="font-size: 13px; color: #475569;">The link works until ${escapeHtml(expires)} UTC. Sign in or create your account with <strong>${escapeHtml(to)}</strong> to accept it.</p>
          <p style="font-size: 13px; color: #475569;">If the button doesn't work, paste this address into your browser:<br /><span style="word-break: break-all;">${escapeHtml(link)}</span></p>
          <p style="font-size: 13px; color: #475569;">If you weren't expecting this, you can ignore this email.</p>
          <p style="margin-top: 20px;">Best,<br />FintecConnect</p>
        </div>
      `,
    });
    return { sent: true };
  } catch (err) {
    console.warn(`${mailer.name} invitation email to ${to} failed:`, err);
    if (process.env.NODE_ENV !== "production") console.log(`[DEV MODE] Invitation link for ${to}: ${link}`);
    return { sent: false, error: err instanceof Error ? err.message : String(err) };
  }
}
