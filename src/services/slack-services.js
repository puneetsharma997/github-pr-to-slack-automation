
const SLACK_API_BASE = 'https://slack.com/api';

// Send formatted PR message to Slack via incoming webhook url
async function sendSlackMessage(slackData) {
  const { title, url, author, description, reviewers, labels, assignees } = slackData;

  const webhookUrl = process.env.SLACK_WEBHOOK_URL;

  // Validate webhook URL before attempting to send
  if (!webhookUrl || !webhookUrl.startsWith('https://hooks.slack.com/')) {
    console.warn('Slack webhook URL is missing or invalid. Skipping message.');
    return { success: false, reason: 'invalid_webhook_url' };
  }

  // Fallback to @channel if no specific reviewers are mapped
  const mentionText = reviewers || '@channel';

  // Build Slack blocks using Block Kit format
  const blocks = buildPRBlocks({
    title, url,
    author, description,
    mentionText, labels,
    assignees
  });

  try {
    // Send POST request to Slack Incoming Webhook
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: "",
        blocks
      })
    });

    // Check if Slack accepted the request
    if (response.ok) {
      console.log('Slack message sent successfully.');
      return { success: true };
    }

    const errorText = await response.text();
    console.error('Failed to send Slack message. Status:', response.status, 'Body:', errorText);
    return { success: false, reason: `HTTP ${response.status}` };
  }
  catch (error) {
    console.error('Slack message error:', error.message);
    return { success: false, reason: error.message };
  }
}

// Fetch all Slack users and build email-to-SlackID map
async function buildEmailBasedMapping() {
  const slackToken = process.env.SLACK_BOT_TOKEN;
  if (!slackToken) {
    console.error('Error: SLACK_BOT_TOKEN is missing in .env file');
    return {};
  }

  try {
    console.log('Fetching Slack users via API...\n');
    const response = await fetch(`${SLACK_API_BASE}/users.list`, {
      headers: { 'Authorization': `Bearer ${slackToken}` }
    });

    const data = await response.json();
    if (!data.ok) throw new Error(`Slack API error: ${data.error}`);

    // Filter: active humans with emails only
    const validUsers = data.members.filter(m => !m.deleted && !m.is_bot && m.profile.email);

    console.log(`Found ${validUsers.length} active Slack users with emails.\n`);
    console.log('=== Copy this mapping to .env ===\n');
    console.log('GITHUB_TO_SLACK_MAP={');

    const mapping = {};
    validUsers.forEach(user => {
      mapping[user.email] = user.id;
      console.log(`  // ${user.profile.real_name} (${user.profile.email})`);
      console.log(`  "GITHUB_USERNAME_HERE": "${user.id}",`);
    });

    console.log('}\n');
    console.log('Replace GITHUB_USERNAME_HERE with actual GitHub usernames for each email.');

    return mapping;
  }
  catch (error) {
    console.error('Error building Slack mapping:', error.message);
    return {};
  }
}

// Helper function to build Slack Block Kit message
function buildPRBlocks({ title, url, author, description, mentionText, labels, assignees }) {

  // Safe access helpers to avoid undefined errors
  const safeString = (val, fallback = 'N/A') => (val && typeof val === 'string' && val.trim() ? val.trim() : fallback);
  const safeArray = (val) => (Array.isArray(val) ? val : []);
  const safeObject = (val) => (val && typeof val === 'object' ? val : {});

  // Author formatting with fallbacks
  const authorObj = safeObject(author);
  const authorName = safeString(authorObj.username, 'Unknown User');
  const authorUrl = safeString(authorObj.profileUrl, 'www.gith.com');
  const authorLink = `<${authorUrl}|${authorName}>`;

  // Assignees formatting with fallbacks
  const assigneesList = safeArray(assignees);
  const assigneesText = assigneesList.length > 0
    ? assigneesList
      .map(a => {
        const name = safeString(a?.username, 'Unknown');
        const profileUrl = safeString(a?.profileUrl, '#');
        return `<${profileUrl}|${name}>`;
      })
      .join(', ')
    : 'None';

  // Labels formatting
  const labelsList = safeArray(labels);
  const labelsText = labelsList.length > 0
    ? labelsList.map(l => safeString(l, '')).filter(l => l).join(', ')
    : 'None';

  // PR Title and URL with fallbacks
  const prTitle = safeString(title, 'No title provided');
  const prUrl = safeString(url, '#');

  // Truncate description if too long (Slack has 3000 char limit per block)
  const cleanDescription = safeString(description, '');
  const truncatedDescription = cleanDescription.length > 2000
    ? cleanDescription.substring(0, 2000) + '\n...(truncated)'
    : cleanDescription || 'No description provided.';

  const blocks = [
    // Header with PR Alert
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `:rotating_light: PR Alert !! :rotating_light:`
      }
    },

    // Introduction with mention
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `Hi ${mentionText}, a PR has been raised by ${authorLink}. Please review it.`
      }
    },

    // PR Link
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*PR Link :- * ${prUrl}`
      },
    },

    // PR Title
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*PR Title :- * ${prTitle}`
      }
    },

    // Description Section
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*What does this PR do?*\n${truncatedDescription}`
      }
    },

    // Labels and Assignees
    {
      type: 'section',
      fields: [
        {
          type: 'mrkdwn',
          text: `*Labels:*\n${labelsText}`
        },
        {
          type: 'mrkdwn',
          text: `*Assignees:*\n${assigneesText}`
        }
      ]
    }
  ];

  return blocks;
}


module.exports = { sendSlackMessage, buildEmailBasedMapping };