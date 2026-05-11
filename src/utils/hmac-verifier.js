const crypto = require('crypto');

// Verifies GitHub webhook signature using HMAC-SHA256
function verifyWebhookSignature(rawBody, signature, secret) {
  if (!signature || !rawBody) {
    return false;
  }

  // Compute expected hash using the secret and raw payload
  const expectedHash = crypto.createHmac('sha256', secret)
    .update(rawBody, 'utf8')
    .digest('hex');

  const expectedSignature = `sha256=${expectedHash}`;

  // Check length first to prevent buffer mismatch errors in timingSafeEqual
  if (signature.length !== expectedSignature.length) {
    return false;
  }

  // Use constant-time comparison to prevent timing attacks
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}

module.exports = { verifyWebhookSignature };