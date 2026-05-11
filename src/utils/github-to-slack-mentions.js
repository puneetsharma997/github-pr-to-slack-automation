// Function to map github reviews to slack ids

function mapGithubReviewersToSlackMentions({ reviewers, labels }) {
  // Case 1: If reviewers are present, map GitHub usernames to Slack IDs
  if (reviewers && reviewers.length > 0) {
    try {
      const githubToSlackMap = JSON.parse(process.env.GITHUB_TO_SLACK_MAP || '{}');
      const mentions = reviewers
        .map(username => githubToSlackMap[username])
        .filter(slackId => slackId) // Remove undefined if mapping not found
        .map(slackId => `<@${slackId}>`)
        .join(', ');

      if (mentions) {
        return mentions;
      }
    }
    catch (error) {
      console.error('Error parsing GITHUB_TO_SLACK_MAP:', error.message);
    }
  }

  // Case 2: No reviewers, fallback to label-based group IDs
  if (labels && labels.length > 0) {
    const lowerLabels = labels.map(l => l.toLowerCase());

    if (lowerLabels.includes('frontend')) {
      return formatSlackIds(process.env.FRONTEND_SLACK_IDS);
    }

    if (lowerLabels.includes('backend')) {
      return formatSlackIds(process.env.BACKEND_SLACK_IDS);
    }
  }

  // Case 3: No match found, return empty string
  return '';
}

// Helper: Convert comma-separated Slack IDs to mention format
function formatSlackIds(idsString) {
  if (!idsString) return '';
  return idsString
    .split(',')
    .map(id => id.trim())
    .filter(id => id)
    .map(id => `<@${id}>`)
    .join(', ');
}

module.exports = { mapGithubReviewersToSlackMentions };