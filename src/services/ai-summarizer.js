// Summarizes PR description using AI API with timeout and fallback logic

const { AI_SUMMARY_PROMPT } = require("../constants/prompts");

async function summarizePRDescription(body) {
  // Skip AI processing for empty or short descriptions
  if (!body || body.length <= 200) {
    return body && body.length > 150 ? body.substring(0, 150) + '...' : body;
  }

  const apiUrl = process.env.AI_API_URL;
  const apiKey = process.env.AI_API_KEY;
  const modelName = process.env.AI_MODEL

  // Check for API key before making network request
  if (!apiKey || !apiUrl || !modelName) {
    console.warn('AI credentials missing. Returning truncated description as fallback.');
    return body.substring(0, 150) + '...';
  }

  // Define the system prompt for concise technical summarization
  const prompt = `
  ${AI_SUMMARY_PROMPT}
  \n\nDescription:\n${body}
  `;

  // Setup abort controller for timeout enforcement
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);

  try {
    // Make request to OpenAI chat completions endpoint
    const response = await fetch(`${apiUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: modelName,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    // Handle non-2xx HTTP responses
    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI API Error:", errorText);
      throw new Error("AI API Failed");
    }

    const data = await response.json();
    const summary = data.choices?.[0]?.message?.content?.trim();

    if (!summary) {
      console.error("Invalid AI API Response:", data);
      throw new Error('Received Invalid AI Response');
    }

    return summary;
  }
  catch (error) {
    clearTimeout(timeoutId);

    // Distinguish between timeout and other network/API errors
    if (error.name === 'AbortError') {
      console.warn('AI summarization timed out after 4 seconds. Using fallback.');
    } else {
      console.error('AI summarization error:', error.message);
    }

    // Fallback to truncated original description
    return body.substring(0, 150) + '...';
  }
}

module.exports = { summarizePRDescription };