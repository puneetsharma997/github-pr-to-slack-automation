const express = require('express');
const githubRouter = require('./routes/github');

require('./config/env-validator');

const app = express();
const PORT = process.env.PORT;

// Configure middleware to parse incoming JSON requests from GitHub webhooks
app.use(express.json({
  type: 'application/json',

  // Store raw body before parsing for HMAC verification
  verify: (req, res, buf) => {
    req.rawBody = buf.toString('utf8');
  }
}));

// Mount the GitHub webhook router at the root path
// The final accessible URL will be /webhook (e.g., http://localhost:5000/webhook)
app.use('/', githubRouter);

// Basic health check route for deployment platforms and uptime monitors
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'healthy', uptime: process.uptime() });
});

// Start the server and listen on the specified port
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
  console.log(`Webhook endpoint: POST /webhook`);
});

// Global error handler (must be after all routes)
app.use((err, req, res, next) => {
  console.error('🔥 Unhandled Error:', err.stack);
  // Always return 200 to GitHub to stop retry attempts
  res.status(200).json({ error: 'Internal server error', message: err.message });
});