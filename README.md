# 🚀 GitHub PR To Slack Automation

AI-powered GitHub Pull Request notification system that listens to GitHub webhooks, summarizes PR descriptions using AI, maps GitHub reviewers to Slack mentions, and sends beautifully formatted Slack alerts for faster code reviews.

---

## ✨ Key Features

- 🔔 Automatic GitHub PR webhook handling
- 🧠 AI-powered PR description summarization
- 👥 GitHub reviewer → Slack mention mapping
- 🏷️ Label-based Slack team tagging fallback
- 🔐 Secure GitHub webhook signature verification (HMAC SHA256)
- 📩 Rich Slack Block Kit notifications
- ⚡ Fast webhook response handling
- 🛡️ Environment validation before startup
- 🧩 Modular scalable architecture

---

## 🔄 High-Level Flow

```text
GitHub Pull Request Event
            ↓
Webhook → Express Server
            ↓
HMAC Signature Verification
            ↓
Webhook Controller
            ↓
Extract PR Details
            ↓
AI Summarizer
            ↓
Reviewer → Slack Mention Mapper
            ↓
Slack Service
            ↓
Formatted Slack Notification Sent
```

---


## 📁 Project Structure

```text
project/
│
├── src/
│   ├── config/
│   │   └── env-validator.js          🔒 Validates required env variables before app startup
│   │
│   ├── constants/
│   │   └── prompts.js                📝 Stores reusable AI prompts/constants
│   │
│   ├── controllers/
│   │   └── webhook-handler.js        🧠 Main webhook processing logic
│   │
│   ├── routes/
│   │   └── github.js                 🛣️ Defines GitHub webhook routes/endpoints
│   │
│   ├── scripts/
│   │   └── generate-slack-map.js     ⚙️ Utility script to generate GitHub → Slack ID mappings
│   │
│   ├── services/
│   │   ├── ai-summarizer.js          🤖 Handles AI API calls for PR summarization
│   │   └── slack-services.js         📤 Sends formatted Slack messages
│   │
│   ├── utils/
│   │   ├── github-to-slack-mentions.js     👤 Maps GitHub reviewers to Slack mentions
│   │   └── hmac-verifier.js                🔐 Verifies GitHub webhook signature using crypto HMAC SHA256
│   │
│   └── index.js                      🚪 Main application entry point, Express server setup
│
├── .env                              🔑 Stores secret environment variables
├── .gitignore                        🚫 Prevents sensitive/unnecessary files from being committed
├── package.json                      📦 Project metadata, scripts, and dependencies
├── package-lock.json                 🔒 Locked dependency versions for consistent installs
└── README.md                         📘 Complete project documentation and setup guide
```

---

## ⚙️ Installation

### Step 1 - Clone Repository

```bash
git clone https://github.com/puneetsharma997/github-pr-to-slack-automation.git
```

### Step 2 - Navigate To Project

```bash
cd github-pr-to-slack-automation
```

### Step 3 - Install Dependencies

```bash
npm install
```

---

## 🔐 Environment Variables

Create a `.env` file:

```env
NODE_ENV=development

PORT=5000

GITHUB_WEBHOOK_SECRET=your_github_webhook_secret

SLACK_WEBHOOK_URL=https://hooks.slack.com/services/XXXX/XXXX/XXXX

SLACK_BOT_TOKEN=xoxb-your-slack-bot-token

AI_API_URL=your_api_url
AI_API_KEY=your_ai_api_key
AI_MODEL=model_name

FRONTEND_SLACK_IDS=UXXXXXXX1,UXXXXXXX2
BACKEND_SLACK_IDS=UXXXXXXX3,UXXXXXXX4

# format - { "github_username": "slack_user_id" }
GITHUB_TO_SLACK_MAP={"john":"U123456","alex":"U654321"}
```

---

## 🤖 AI Provider

This project uses AI APIs to summarize long PR descriptions before sending them to Slack.

Supported providers:
- OpenAI
- OpenRouter
- Any OpenAI-compatible API


---

## 🔑 GitHub Webhook Secret Setup

This project verifies GitHub webhook requests using HMAC SHA256 signatures.


### Step 1 - Open GitHub Repository Settings

Go to:
- GitHub Repository → Settings → Webhooks


### Step 2 - Add Webhook

Click:
- Add webhook


### Step 3 - Configure Webhook

| Field | Value |
|------|------|
| Payload URL | `https://your-domain.com/webhook` |
| Content Type | `application/json` |
| Secret | Your random secret |
| SSL Verification | Enable |
| Events | Pull Requests |


### Step 4 - Copy Secret

Example:

```env
GITHUB_WEBHOOK_SECRET=my_super_secret_key
```

### Step 5 - Add To `.env`

```env
GITHUB_WEBHOOK_SECRET=your_secret
```

---

## 📩 Slack Webhook Setup

This project sends PR alerts directly to Slack channels.


### Step 1 - Open Slack Apps

Go to:
- https://api.slack.com/apps


### Step 2 - Create Slack App

Click:
- Create New App

Select:
- From Scratch

Enter:
- App name
- Workspace

### Step 3 - Enable Incoming Webhooks

Open:
- Incoming Webhooks

Enable:
- Activate Incoming Webhooks


### Step 4 - Create Webhook

Click:
- Add New Webhook To Workspace

Select Slack channel.

Authorize application.


### Step 5 - Copy Webhook URL

Example:

```env
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/XXXX/XXXX/XXXX
```


### Step 6 - Add To `.env`

```env
SLACK_WEBHOOK_URL=your_slack_webhook_url
```

---

## 🤝 Slack Bot Token Setup

Slack bot token is required to fetch Slack users and generate GitHub → Slack mappings automatically.


### Step 1 - Open OAuth & Permissions

Inside your Slack App:
- OAuth & Permissions


### Step 2 - Add Bot Scope

Add this scope:

```text
users:read
```


### Step 3 - Install App To Workspace

Click:
- Install To Workspace

Authorize application.


### Step 4 - Copy Bot Token

Example:

```env
xoxb-xxxxxxxxxxxxxxxx
```


### Step 5 - Add To `.env`

```env
SLACK_BOT_TOKEN=your_bot_token
```

---

## 👥 GitHub Username → Slack ID Mapping

This project supports direct reviewer mentions in Slack.

Example:

```env
GITHUB_TO_SLACK_MAP={
  "john":"U12345",
  "alex":"U56789"
}
```

When reviewers are requested in PR:
- GitHub usernames are mapped to Slack mentions automatically.

---

## 🏷️ Label-Based Team Mentions

If no reviewers are assigned:
- Labels are used as fallback team mentions.

Example:

```env
FRONTEND_SLACK_IDS=U11111,U22222
BACKEND_SLACK_IDS=U33333,U44444
```

### Supported Labels

| Label | Mention Group |
|------|------|
| frontend | FRONTEND_SLACK_IDS |
| backend | BACKEND_SLACK_IDS |

---

## ⚡ Generate Slack Mapping Automatically

This helper script fetches Slack users and helps generate mappings.

Run:

```bash
node ./src/scripts/generate-slack-map.js
```

It prints:

```env
GITHUB_TO_SLACK_MAP={
  "github_username":"SLACK_USER_ID"
}
```

---

## ▶️ Start Development Server

```bash
npm run dev
```

---

## 🚀 Start Production Server

```bash
npm start
```

---

## 🌐 Webhook Endpoint

```text
POST /webhook
```

Example:

```text
https://your-domain.com/webhook
```

---

## ❤️ Health Check Endpoint

```text
GET /health
```

Example Response:

```json
{
  "status": "healthy",
  "uptime": 120.44
}
```

---

## 🧠 How It Works

### 🔹 index.js

Main application entry point.

Handles:
- Express initialization
- Middleware setup
- Route registration
- Global error handling
- Server startup


### 🔹 webhook-handler.js

Core webhook controller.

Handles:
- Signature verification
- Event filtering
- Payload extraction
- AI summarization
- Slack notification trigger


### 🔹 ai-summarizer.js

Uses AI APIs to:
- Summarize long PR descriptions
- Reduce Slack message clutter
- Highlight important changes

Includes:
- Timeout handling
- Fallback logic
- Error recovery


### 🔹 slack-services.js

Handles:
- Slack webhook communication
- Block Kit message formatting
- Slack user fetching
- Slack mapping generation


### 🔹 github-to-slack-mentions.js

Maps:
- GitHub reviewers
→ Slack mentions

Supports:
- Direct reviewer mapping
- Label fallback mentions


### 🔹 hmac-verifier.js

Verifies GitHub webhook authenticity using:
- HMAC SHA256
- timingSafeEqual()

Protects against:
- Fake webhook requests
- Payload tampering


### 🔹 env-validator.js

Validates required environment variables during startup.

Application exits immediately if:
- Required env variables are missing
- PORT is invalid

---

## 📣 Slack Notification Format

Slack message includes:

- PR title
- PR link
- PR author
- AI-generated summary
- Labels
- Assignees
- Reviewer mentions

---

## 📊 Example Slack Message

```text
🚨 PR Alert !!

Hi @frontend-team, A PR has been raised by Puneet. Please review it.

PR Link:
https://github.com/project/pull/1

PR Title:
Refactor authentication flow

What does this PR do?
• Migrated auth middleware
• Added refresh token support
• Improved session validation

Labels:
frontend

Assignees:
john, alex
```

---

## 🛡️ Security Features

- HMAC SHA256 signature verification
- Constant-time signature comparison
- Invalid webhook rejection
- Environment validation
- Safe fallback handling
- Timeout-controlled AI requests

---

## ⚠️ Important Notes

- Do NOT commit `.env`
- Keep API keys secure
- GitHub webhook secret must match application secret
- Slack webhook URL must remain private
- AI summarization automatically falls back if API fails
- GitHub retries are prevented using proper response handling

---

## 📦 Tech Stack

| Technology | Usage |
|------|------|
| Node.js | Backend runtime |
| Express.js | Web server |
| Slack Webhooks | Notifications |
| GitHub Webhooks | Event triggers |
| Groq / OpenAI APIs | AI summarization |
| HMAC SHA256 | Webhook security |

---

## 👨‍💻 Author

Puneet Sharma

---