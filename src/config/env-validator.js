require('dotenv').config();

const requiredEnvVars = [
  'PORT',
  'GITHUB_WEBHOOK_SECRET',
  'SLACK_WEBHOOK_URL',
  'AI_API_URL',
  'AI_API_KEY',
  'AI_MODEL'
];

// Function to check if all required variables are defined and not empty
function validateEnv() {
  const missingVars = [];

  // Iterate through the required variables and collect any that are missing
  for (const varName of requiredEnvVars) {
    if (!process.env[varName] || process.env[varName].trim() === '') {
      missingVars.push(varName);
    }
  }

  // If any variables are missing, log an error and terminate the process immediately
  if (missingVars.length > 0) {
    console.error('Application startup failed: Missing required environment variables.');
    console.error('These variables are missing:', missingVars.join(', '));
    process.exit(1);
  }

  // Optional: Validate PORT is a valid number
  const port = Number(process.env.PORT);
  if (isNaN(port) || port < 1024 || port > 65535) {
    console.error('Invalid PORT value. Must be a number between 1024 and 65535.');
    process.exit(1);
  }

  console.log('Environment validation passed successfully.');
}

// Execute validation immediately when this module is imported
validateEnv();

// Export function in case other modules need to trigger validation explicitly
module.exports = { validateEnv };