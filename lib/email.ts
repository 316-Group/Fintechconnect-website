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
