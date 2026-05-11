// This script is used to get slack ids to add them in env variables
// for FRONTEND_SLACK_IDS, BACKEND_SLACK_IDS and GITHUB_TO_SLACK_MAP

require('dotenv').config();
const { buildEmailBasedMapping } = require('../services/slack-services');

buildEmailBasedMapping();