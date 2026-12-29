/* Posts a new contact form submission to the team's Slack channel through an
   incoming webhook. Server-only: anyone holding the webhook URL can post to the
   channel, so it must not reach the browser or the logs. Every value in
   `submission` was typed by a visitor and is treated as untrusted. */

const WEBHOOK_PREFIX = 'https://hooks.slack.com/'
const TIMEOUT_MS = 5000

/* Slack refuses the whole post if a section is over 3000 characters. */
const MESSAGE_LIMIT = 2500

/* Drops control characters and text-direction overrides, keeping line breaks. */
const clean = (value) =>
  value
    .replace(/\r\n?/g, '\n')
    .replace(/[^\P{Cc}\n]|[\u202A-\u202E\u2066-\u2069]/gu, '')
    .trim()

const oneLine = (value) => clean(value).replace(/\s+/g, ' ')

/* plain_text, never mrkdwn: Slack then shows <!channel>, links and formatting
   typed by a visitor as ordinary characters instead of acting on them. */
const plain = (text) => ({ type: 'plain_text', text, emoji: false })

export function buildContactSlackMessage({ name, email, company, message }) {
  const fullMessage = clean(message)
  const isCut = fullMessage.length > MESSAGE_LIMIT
  // The second step drops half an emoji left behind by the cut.
  const shownMessage = isCut
    ? `${fullMessage.slice(0, MESSAGE_LIMIT).replace(/[\uD800-\uDBFF]$/, '')}…`
    : fullMessage

  return {
    // Used for notifications, where Slack does read formatting, so no visitor text here.
    text: 'New contact form message',
    blocks: [
      { type: 'header', text: plain('New contact form message') },
      {
        type: 'section',
        text: plain(
          [
            `Name: ${oneLine(name)}`,
            `Email: ${oneLine(email)}`,
            `Company: ${oneLine(company) || 'Not given'}`,
          ].join('\n')
        ),
      },
      { type: 'section', text: plain(shownMessage) },
      ...(isCut
        ? [{ type: 'context', elements: [plain('Message shortened. The full text is in the Studio.')] }]
        : []),
    ],
  }
}

/* Never throws: the submission is already saved, so a failed alert must not turn
   into an error for the visitor. Logs carry no visitor details and no URL. */
export async function sendContactSlack(submission) {
  const webhookUrl = process.env.CONTACT_SLACK_WEBHOOK_URL
  if (!webhookUrl?.startsWith(WEBHOOK_PREFIX)) {
    console.error('[contact] CONTACT_SLACK_WEBHOOK_URL is missing or not a Slack webhook; no Slack alert sent')
    return false
  }

  try {
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(buildContactSlackMessage(submission)),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (response.ok) return true
    console.error(`[contact] submission saved but no Slack alert: Slack answered ${response.status}`)
  } catch (error) {
    console.error(`[contact] submission saved but no Slack alert: ${error?.name || 'unknown error'}`)
  }
  return false
}
