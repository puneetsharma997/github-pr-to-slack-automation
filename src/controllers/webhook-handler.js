const { verifyWebhookSignature } = require('../utils/hmac-verifier');
const { mapGithubReviewersToSlackMentions } = require('../utils/github-to-slack-mentions');
const { summarizePRDescription } = require('../services/ai-summarizer');
const { sendSlackMessage } = require('../services/slack-services');

// Main controller that processes incoming webhook requests
async function handleWebhook(req, res) {
  const signature = req.headers['x-hub-signature-256'] || req.headers['x-hub-signature'];
  const secret = process.env.GITHUB_WEBHOOK_SECRET;
  const rawBody = req.rawBody;

  const isDevelopment = process.env.NODE_ENV === 'development';

  // Step 1: Verify request authenticity
  if (!verifyWebhookSignature(rawBody, signature, secret)) {
    console.warn('Unauthorized webhook request: Invalid signature or missing payload');
    return res.status(401).json({ error: 'Invalid signature' });
  }

  const payload = req.body;
  const event = req.headers['x-github-event'];
  const action = payload.action;

  // Step 2: Filter only pull_request events
  if (event !== 'pull_request') {
    console.log(`Skipping non-PR event: ${event}`);
    return res.status(200).json({ status: 'ignored_event' });
  }

  // Step 3: Filter only opened or ready_for_review actions
  if (action !== 'opened' && action !== 'ready_for_review') {
    console.log(`Skipping PR action: ${action}`);
    return res.status(200).json({ status: 'ignored_action' });
  }

  // Step 4: Extract required fields from payload
  const { pull_request, sender } = payload;

  const extractedData = {
    title: pull_request.title,
    url: pull_request.html_url,
    author: { username: sender.login, profileUrl: sender.html_url },
    body: pull_request.body || '',
    labels: pull_request.labels.map(label => label.name.toLowerCase()),
    reviewers: pull_request.requested_reviewers
      ? pull_request.requested_reviewers.map(r => r.login)
      : [],
    assignees: pull_request.assignees
      ? pull_request.assignees.map(a => ({
        username: a.login,
        profileUrl: a.html_url
      }))
      : []
  };
  console.log('Valid PR detected. Extracted data:', JSON.stringify(extractedData, null, 2));

  // Use reviewer mapper to generate Slack mention string
  const slackMentions = mapGithubReviewersToSlackMentions({
    reviewers: extractedData.reviewers,
    labels: extractedData.labels
  });
  console.log('Generated Slack mentions:', slackMentions || '(none)');

  // Generate AI summary for PR descriptions
  const summary = await summarizePRDescription(extractedData.body);
  console.log('AI Summary:', summary ? 'Generated' : 'Skipped/Failed');

  const dataForSlack = {
    title: extractedData?.title,
    url: extractedData?.url,
    author: extractedData?.author,
    description: summary || extractedData.body,
    reviewers: slackMentions,
    labels: extractedData.labels,
    assignees: extractedData.assignees
  }

  // Send slack message
  const slackResult = await sendSlackMessage(dataForSlack);

  if (!slackResult.success) {
    console.warn('Slack notification failed:', slackResult.reason);
  }

  // Return success response to GitHub immediately to prevent timeout
  return res.status(200).json({
    status: 'processed',
    action,
    data: { extractedData, slackResult },
  });
}

module.exports = { handleWebhook };