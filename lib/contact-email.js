/* Emails the team about a new contact form submission through Brevo's HTTP API.
   Server-only: BREVO_API_KEY must not reach the browser, so never import this into
   a Client Component. Every value in `submission` was typed by a visitor and is
   treated as untrusted. */

const BREVO_URL = 'https://api.brevo.com/v3/smtp/email'
const TIMEOUT_MS = 5000

/* Stricter than the form's own check. Anything outside plain ASCII address syntax
   is left out of reply-to, because Brevo would reject the whole email over it. */
const REPLY_TO_RE = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/i

/* Brevo renders {{ }}, {% %} and {# #} in inline content as template code, so the
   opening pairs are split apart. */
const breakTemplateTags = (value) => value.replace(/\{(?=[{%#])/g, '{ ')

/* Collapses line breaks, control characters and text-direction overrides, so a
   value cannot add a header or pass itself off as another line of the email. */
const oneLine = (value) =>
  breakTemplateTags(
    value.replace(/[\p{Cc}\p{Zl}\p{Zp}\u202A-\u202E\u2066-\u2069]+/gu, ' ').trim()
  )

/* The message keeps its line breaks and tabs. */
const multiLine = (value) =>
  breakTemplateTags(value.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n\t]/gu, ''))

export function buildContactEmail({ name, email, company, budget, message }) {
  const canReply = REPLY_TO_RE.test(email)

  return {
    sender: {
      name: 'AppWeave website',
      email: process.env.CONTACT_SENDER_EMAIL || 'noreply@appweave.tech',
    },
    to: [{ email: process.env.CONTACT_NOTIFY_EMAIL || 'contact@appweave.tech' }],
    ...(canReply && { replyTo: { email } }),
    subject: `New contact form message from ${oneLine(name)}`,
    // Plain text only, so markup in a submission is never rendered.
    textContent: [
      `Name: ${oneLine(name)}`,
      `Email: ${oneLine(email)}`,
      `Company: ${oneLine(company) || 'Not given'}`,
      `Budget: ${oneLine(budget) || 'Not given'}`,
      '',
      'Message:',
      multiLine(message),
      '',
      '--',
      canReply
        ? 'Reply to this email to answer them directly.'
        : 'Replying to this email will not reach them. Write to the address above.',
    ].join('\n'),
  }
}

/* Never throws: the submission is already saved, so a failed email must not turn
   into an error for the visitor. Logs carry no visitor details, which is why
   Brevo's error code is logged but not its message, as that can quote the input. */
export async function sendContactEmail(submission) {
  const apiKey = process.env.BREVO_API_KEY
  if (!apiKey) {
    console.error('[contact] BREVO_API_KEY is not set; submission saved but not emailed')
    return false
  }

  try {
    const response = await fetch(BREVO_URL, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': apiKey,
      },
      body: JSON.stringify(buildContactEmail(submission)),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (response.ok) return true

    const answer = await response.json().catch(() => null)
    console.error(
      `[contact] submission saved but not emailed: Brevo answered ${response.status} (${answer?.code || 'no code'})`
    )
  } catch (error) {
    console.error(`[contact] submission saved but not emailed: ${error?.name || 'unknown error'}`)
  }
  return false
}
