const express = require('express');
const router = express.Router();
const { handleWebhook } = require('../controllers/webhook-handler');

// Define the webhook endpoint to receive GitHub PR events
// GitHub will send POST requests to this URL when a PR is created or updated
router.post('/webhook', async (req, res) => {
  try {
    await handleWebhook(req, res);
  }
  catch (error) {
    console.error('Webhook processing error:', error.message);
    // Always return 200 to GitHub to stop retry attempts
    res.status(200).json({ status: 'error_logged' });
  }
});

module.exports = router;