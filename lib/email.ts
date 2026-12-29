import { readFile } from "node:fs/promises";
import { join } from "node:path";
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

type OutgoingEmail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: { filename: string; content: Buffer; contentType: string; contentId: string }[];
};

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
    return {
      name: "SMTP",
      send: (email) =>
        transport.sendMail({
          from,
          ...email,
          attachments: email.attachments?.map(({ contentId, ...attachment }) => ({ ...attachment, cid: contentId })),
        }),
    };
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
  inviteeName,
  inviterName,
  inviterEmail,
  workspaceName,
  roleName,
  roleCapabilities,
  message,
  link,
  expiresAt,
}: {
  to: string;
  inviteeName?: string | null;
  inviterName: string;
  inviterEmail: string;
  workspaceName: string;
  roleName: string;
  roleCapabilities: string[];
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
  const greeting = `Hello${inviteeName?.trim() ? ` ${inviteeName.trim()}` : ""},`;
  const roleArticle = /^[aeiou]/i.test(roleName) ? "an" : "a";
  const textCapabilities = roleCapabilities.map((capability) => `- ${capability}`).join("\n");
  const htmlCapabilities = roleCapabilities
    .map(
      (capability) => `
        <tr>
          <td valign="top" style="padding: 0 10px 8px 0; color: #8793a7; font-size: 15px; line-height: 1.4;">&#9679;</td>
          <td style="padding: 0 0 8px; color: #475569; font-size: 13px; line-height: 1.5;">${escapeHtml(capability)}</td>
        </tr>`,
    )
    .join("");
  const safeNote = note ? escapeHtml(note).replace(/\r?\n/g, "<br />") : "";
  try {
    const logoContentId = "fintecconnect-logo";
    const waveContentId = "fintecconnect-email-wave";
    const logoContent = await readFile(join(process.cwd(), "public", "fintecconnect-email-logo.png"));
    const waveContent = await readFile(join(process.cwd(), "public", "fintecconnect-email-wave.png"));
    await mailer.send({
      to,
      subject: `${inviterName} invited you to ${workspaceName} on FintecConnect`,
      attachments: [
        {
          filename: "fintecconnect-email-logo.png",
          content: logoContent,
          contentType: "image/png",
          contentId: logoContentId,
        },
        {
          filename: "fintecconnect-email-wave.png",
          content: waveContent,
          contentType: "image/png",
          contentId: waveContentId,
        },
      ],
      text:
        `${greeting}\n\n` +
        `${inviterName} invited you to join ${workspaceName} on FintecConnect as ${roleArticle} ${roleName}.\n\n` +
        `Workspace: ${workspaceName}\nAssigned role: ${roleName}\n\n` +
        `With the ${roleName} role, you'll be able to:\n${textCapabilities}\n\n` +
        (note ? `Personal message from ${inviterName}:\n${note}\n\n` : "") +
        `Accept the invitation: ${link}\n\n` +
        `This invitation link works until ${expires} UTC. Sign in or create your account with ${to} to join the workspace.\n\n` +
        `Thanks,\nThe FintecConnect team\n\n` +
        `This invitation was sent by ${inviterName} (${inviterEmail}) via FintecConnect. If you weren't expecting this email, you can safely ignore it.`,
      html: `
        <!doctype html>
        <html lang="en">
          <body style="margin: 0; padding: 0; background-color: #f3f6fa; font-family: Arial, Helvetica, sans-serif; color: #475569;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #f3f6fa;">
              <tr>
                <td align="center" style="padding: 30px 12px;">
                  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 560px; overflow: hidden; border: 1px solid #e5eaf1; border-radius: 8px; background-color: #ffffff; background-image: url('cid:${waveContentId}'); background-position: center bottom; background-repeat: no-repeat; background-size: 100% auto; box-shadow: 0 2px 6px rgba(15, 23, 42, 0.06);">
                    <tr>
                      <td style="padding: 30px 38px 26px;">
                        <img src="cid:${logoContentId}" alt="FintecConnect" width="100" height="57" style="display: block; width: 100px; height: auto; margin: 0 0 26px; border: 0;" />
                        <p style="margin: 0 0 12px; color: #64748b; font-size: 13px;">${escapeHtml(greeting)}</p>
                        <p style="margin: 0 0 18px; color: #526174; font-size: 13px; line-height: 1.65;">
                          <strong style="color: #334155;">${escapeHtml(inviterName)}</strong> invited you to join
                          <strong style="color: #334155;">${escapeHtml(workspaceName)}</strong> on FintecConnect as ${roleArticle}
                          <strong style="color: #0757df;">${escapeHtml(roleName)}</strong>.
                        </p>

                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin: 0 0 18px; border: 1px solid #e2e8f0; border-radius: 7px; background-color: #f7f9fc;">
                          <tr>
                            <td style="padding: 11px 14px 6px; color: #8491a4; font-size: 11px;">Workspace</td>
                            <td align="right" style="padding: 11px 14px 6px; color: #334155; font-size: 12px; font-weight: 600;">${escapeHtml(workspaceName)}</td>
                          </tr>
                          <tr>
                            <td style="padding: 4px 14px 11px; color: #8491a4; font-size: 11px;">Assigned role</td>
                            <td align="right" style="padding: 4px 14px 11px; color: #0757df; font-size: 11px; font-weight: 600;">${escapeHtml(roleName)}</td>
                          </tr>
                        </table>

                        <p style="margin: 0 0 11px; color: #526174; font-size: 13px;">
                          With the ${escapeHtml(roleName)} role, you'll be able to:
                        </p>
                        <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 0 12px;">
                          ${htmlCapabilities}
                        </table>
                        ${note ? `<p style="margin: 14px 0; padding: 12px 14px; border-left: 3px solid #0757df; border-radius: 4px; background-color: #f7f9fc; color: #475569; font-size: 12px; line-height: 1.6;"><strong>Message from ${escapeHtml(inviterName)}:</strong><br />${safeNote}</p>` : ""}

                        <table role="presentation" align="center" cellspacing="0" cellpadding="0" border="0" style="margin: 17px auto 20px;">
                          <tr>
                            <td align="center" style="border-radius: 24px; background-color: #0649e8;">
                              <a href="${escapeHtml(link)}" style="display: inline-block; padding: 10px 25px; border: 1px solid #0649e8; border-radius: 24px; color: #ffffff; font-size: 13px; font-weight: 600; text-decoration: none;">Accept invitation</a>
                            </td>
                          </tr>
                        </table>

                        <p style="margin: 0 0 17px; color: #7b8798; font-size: 11px; line-height: 1.55;">
                          This invitation link works until ${escapeHtml(expires)} UTC. Sign in or create your account with
                          <strong style="color: #526174;">${escapeHtml(to)}</strong> to join the workspace.
                        </p>
                        <p style="margin: 0 0 3px; color: #526174; font-size: 12px;">Thanks,</p>
                        <p style="margin: 0; color: #526174; font-size: 12px;">- The FintecConnect team</p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 0; border-top: 1px solid #e2e8f0; background-color: transparent;">
                        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                          <tr>
                            <td style="padding: 18px 38px 0; color: #8491a4; font-size: 10px; line-height: 1.6;">
                              This invitation was sent by <strong style="color: #64748b;">${escapeHtml(inviterName)}</strong>
                              (${escapeHtml(inviterEmail)}) via FintecConnect. If you weren't expecting this email, you can safely ignore it.
                              <p style="margin: 10px 0 0;">FintecConnect · Workspace invitations</p>
                              <p style="margin: 8px 0 0; word-break: break-all;">If the button doesn't work, use this link: ${escapeHtml(link)}</p>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
      `,
    });
    return { sent: true };
  } catch (err) {
    console.warn(`${mailer.name} invitation email to ${to} failed:`, err);
    if (process.env.NODE_ENV !== "production") console.log(`[DEV MODE] Invitation link for ${to}: ${link}`);
    return { sent: false, error: err instanceof Error ? err.message : String(err) };
  }
}
