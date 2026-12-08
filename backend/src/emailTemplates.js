/**
 * Contact-form emails in the portfolio's lenis.dev theme.
 *
 * Palette (same as the site): black #000000, chalk #efefef, pink #ff98a2,
 * grey #b0b0b0. Type: Anton for display, Roboto 900 uppercase for labels and
 * buttons, Roboto 500 for body copy. Email clients that block web fonts fall
 * back to Impact / Arial.
 *
 * Built with tables and inline styles so it renders in Gmail, Apple Mail and
 * Outlook. Every value that comes from the form is HTML-escaped.
 */

const SITE = "https://santusht.online";
const LOGO = `${SITE}/favicon-96x96.png`; // pink square with the black X mark
const LINKEDIN = "https://www.linkedin.com/in/santusht-kotai-8a4454323";
const GITHUB = "https://github.com/santusht06";

const BLACK = "#000000";
const CHALK = "#efefef";
const PINK = "#ff98a2";
const GREY = "#b0b0b0";

const DISPLAY = "Anton, Impact, 'Arial Narrow Bold', sans-serif-condensed, sans-serif";
const SANS = "Roboto, -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";

export const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** Small uppercase label, lenis.dev `.p-xs`. */
const label = (text, color = GREY) =>
  `<p style="margin:0 0 8px 0;font-family:${SANS};font-size:12px;line-height:14px;font-weight:900;letter-spacing:0;text-transform:uppercase;color:${color};">${text}</p>`;

/**
 * lenis.dev CTA button: pink pill, 12px radius, black icon square with a pink
 * border on the left, Roboto 900 uppercase label.
 */
const button = (href, text) => `
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;">
  <tr>
    <td style="background-color:${PINK};border-radius:12px;padding:0;">
      <a href="${href}" target="_blank" style="display:block;text-decoration:none;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;">
          <tr>
            <td width="48" height="48" align="center" valign="middle" style="width:48px;height:48px;background-color:${BLACK};border:1px solid ${PINK};border-radius:12px;font-family:${SANS};font-size:20px;line-height:20px;color:${CHALK};">&#8599;</td>
            <td valign="middle" style="padding:0 28px;font-family:${SANS};font-size:14px;line-height:28px;font-weight:900;text-transform:uppercase;color:${BLACK};white-space:nowrap;">${text}</td>
          </tr>
        </table>
      </a>
    </td>
  </tr>
</table>`;

/** lenis.dev feature card: chalk square-ish card, 1px black border, pink Anton number. */
const stepCard = (num, title, body) => `
<tr>
  <td style="padding:0 0 12px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${CHALK};border:1px solid ${BLACK};">
      <tr>
        <td style="padding:20px 24px;">
          <p style="margin:0 0 14px 0;font-family:${DISPLAY};font-size:44px;line-height:40px;font-weight:400;color:${PINK};">${num}</p>
          <p style="margin:0 0 6px 0;font-family:${SANS};font-size:16px;line-height:18px;font-weight:900;text-transform:uppercase;color:${BLACK};">${title}</p>
          <p style="margin:0;font-family:${SANS};font-size:15px;line-height:20px;font-weight:500;color:${BLACK};">${body}</p>
        </td>
      </tr>
    </table>
  </td>
</tr>`;

const shell = ({ title, preheader, content }) => `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="dark" />
  <meta name="supported-color-schemes" content="dark" />
  <title>${title}</title>
  <link href="https://fonts.googleapis.com/css2?family=Anton&amp;family=Roboto:wght@500;900&amp;display=swap" rel="stylesheet" />
  <style type="text/css">
    body, table, td, p, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
    table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
    img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
    body { margin: 0 !important; padding: 0 !important; width: 100% !important; background-color: ${BLACK}; }
    a { color: ${PINK}; }
    @media only screen and (max-width: 600px) {
      .px { padding-left: 20px !important; padding-right: 20px !important; }
      .display { font-size: 56px !important; line-height: 54px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:${BLACK};color:${CHALK};-webkit-font-smoothing:antialiased;">
  <div style="display:none;font-size:1px;color:${BLACK};line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${BLACK};">
    <tr>
      <td align="center" style="padding:32px 12px 40px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:${BLACK};">
          <!-- Header: logo centred, links either side (lenis.dev nav) -->
          <tr>
            <td class="px" style="padding:0 32px 28px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td width="40%" align="left" valign="middle" style="font-family:${SANS};font-size:12px;line-height:14px;font-weight:900;text-transform:uppercase;">
                    <a href="${SITE}/blog" target="_blank" style="color:${CHALK};text-decoration:none;">Blog</a>&nbsp;&nbsp;&nbsp;
                    <a href="${SITE}/resume" target="_blank" style="color:${CHALK};text-decoration:none;">Resume</a>
                  </td>
                  <td width="20%" align="center" valign="middle">
                    <a href="${SITE}" target="_blank"><img src="${LOGO}" width="36" height="36" alt="Santusht Kotai" style="display:block;width:36px;height:36px;border-radius:4px;" /></a>
                  </td>
                  <td width="40%" align="right" valign="middle" style="font-family:${SANS};font-size:12px;line-height:14px;font-weight:900;text-transform:uppercase;">
                    <a href="${SITE}/contact" target="_blank" style="color:${CHALK};text-decoration:none;">Contact</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          ${content}
          <!-- Footer -->
          <tr>
            <td class="px" style="padding:36px 32px 0 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #262626;">
                <tr>
                  <td style="padding-top:20px;font-family:${SANS};font-size:12px;line-height:18px;font-weight:900;text-transform:uppercase;color:${GREY};">
                    <a href="${GITHUB}" target="_blank" style="color:${CHALK};text-decoration:none;">GitHub</a>&nbsp;&nbsp;&nbsp;
                    <a href="${LINKEDIN}" target="_blank" style="color:${CHALK};text-decoration:none;">LinkedIn</a>&nbsp;&nbsp;&nbsp;
                    <a href="${SITE}" target="_blank" style="color:${CHALK};text-decoration:none;">santusht.online</a>
                    <br /><br />
                    &copy; 2026 Santusht Kotai &middot; Indore, India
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
</html>`;

/** Auto-reply sent to whoever submitted the contact form. */
export function renderClientEmail({ name }) {
  const first = escapeHtml((String(name ?? "").trim().split(/\s+/)[0] || "there").slice(0, 60));
  return shell({
    title: "Message received — Santusht Kotai",
    preheader: "Got your message. I reply fast, usually within 24 hours.",
    content: `
          <!-- Headline (lenis.dev .h1, second line pink) -->
          <tr>
            <td class="px" style="padding:12px 32px 28px 32px;">
              <p class="display" style="margin:0;font-family:${DISPLAY};font-size:80px;line-height:76px;font-weight:400;text-transform:uppercase;color:${CHALK};">Message</p>
              <p class="display" style="margin:0;font-family:${DISPLAY};font-size:80px;line-height:76px;font-weight:400;text-transform:uppercase;color:${PINK};">Received</p>
            </td>
          </tr>
          <!-- Body (lenis.dev .p) -->
          <tr>
            <td class="px" style="padding:0 32px 28px 32px;font-family:${SANS};font-size:18px;line-height:24px;font-weight:500;color:${CHALK};">
              <p style="margin:0 0 16px 0;">Hey ${first},</p>
              <p style="margin:0 0 16px 0;">Your message just landed in my inbox, so you're officially on my radar. I read every one myself, no bots, no templates past this one.</p>
              <p style="margin:0;">I reply fast, usually within 24 hours. Here's what happens next:</p>
            </td>
          </tr>
          <!-- Next steps as lenis.dev feature cards -->
          <tr>
            <td class="px" style="padding:0 32px 16px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                ${stepCard("01", "I read it properly", "Your message, your context, the whole thing. Not a skim.")}
                ${stepCard("02", "You hear back within 24h", "With a straight answer, questions, or next steps.")}
                ${stepCard("03", "Got more to add?", "Specs, a job description, a deadline: just reply to this email. It comes straight to me.")}
              </table>
            </td>
          </tr>
          <!-- CTA -->
          <tr>
            <td class="px" style="padding:12px 32px 8px 32px;">
              ${label("While you wait")}
              ${button(SITE + "/blog", "Read the blog")}
            </td>
          </tr>
          <!-- Sign-off -->
          <tr>
            <td class="px" style="padding:32px 32px 0 32px;">
              ${label("Talk soon")}
              <p style="margin:0;font-family:${DISPLAY};font-size:32px;line-height:32px;font-weight:400;text-transform:uppercase;color:${CHALK};">Santusht Kotai</p>
              <p style="margin:6px 0 0 0;font-family:${SANS};font-size:14px;line-height:18px;font-weight:900;text-transform:uppercase;color:${PINK};">Backends that slap</p>
            </td>
          </tr>`,
  });
}

/** Notification sent to Santusht with the full submission. */
export function renderOwnerEmail({ name, email, phone, message }) {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const field = (title, value) => `
                <tr>
                  <td style="padding:0 0 12px 0;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${CHALK};border:1px solid ${BLACK};">
                      <tr>
                        <td style="padding:16px 20px;">
                          ${label(title, PINK)}
                          <p style="margin:0;font-family:${SANS};font-size:16px;line-height:22px;font-weight:500;color:${BLACK};white-space:pre-wrap;word-break:break-word;">${value}</p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>`;
  return shell({
    title: `New message from ${safeName}`,
    preheader: `${safeName} (${safeEmail}) just reached out through santusht.online.`,
    content: `
          <tr>
            <td class="px" style="padding:12px 32px 24px 32px;">
              <p class="display" style="margin:0;font-family:${DISPLAY};font-size:80px;line-height:76px;font-weight:400;text-transform:uppercase;color:${CHALK};">New</p>
              <p class="display" style="margin:0;font-family:${DISPLAY};font-size:80px;line-height:76px;font-weight:400;text-transform:uppercase;color:${PINK};">Inquiry</p>
            </td>
          </tr>
          <tr>
            <td class="px" style="padding:0 32px 8px 32px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                ${field("Name", safeName)}
                ${field("Email", `<a href="mailto:${safeEmail}" style="color:${BLACK};">${safeEmail}</a>`)}
                ${field("Phone", escapeHtml(phone) || "Not provided")}
                ${field("Message", escapeHtml(message))}
              </table>
            </td>
          </tr>
          <tr>
            <td class="px" style="padding:16px 32px 0 32px;">
              ${button(`mailto:${safeEmail}`, `Reply to ${safeName.split(" ")[0] || "them"}`)}
            </td>
          </tr>`,
  });
}
