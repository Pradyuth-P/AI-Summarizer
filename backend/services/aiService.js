const { OpenAI } = require('openai');

// Helper to sanitize JSON response from LLMs
const parseJSONResponse = (text) => {
  let cleanText = text.trim();
  // Strip markdown formatting if present
  if (cleanText.startsWith('```json')) {
    cleanText = cleanText.substring(7);
  } else if (cleanText.startsWith('```')) {
    cleanText = cleanText.substring(3);
  }
  if (cleanText.endsWith('```')) {
    cleanText = cleanText.substring(0, cleanText.length - 3);
  }
  cleanText = cleanText.trim();
  return JSON.parse(cleanText);
};

// Default JSON structure for responses
const getDefaultStructure = (rawSummary = '') => ({
  summary: rawSummary || 'No summary could be generated.',
  keywords: [],
  sentiment: 'Neutral',
  topics: [],
  actionItems: [],
  executiveSummary: rawSummary || 'No executive summary available.',
  documentContext: 'No document context available.'
});

const getSystemPrompt = (mode) => {
  return `You are a professional document analysis and summarization AI powered by Groq.
Analyze the provided text and respond ONLY with a valid JSON object. Do not include any explanations, introductory text, or markdown formatting outside of the JSON.
The JSON object must have this exact structure:
{
  "summary": "Your main summary goes here, formatted according to the requested mode.",
  "keywords": ["keyword1", "keyword2", "keyword3", "keyword4", "keyword5"],
  "sentiment": "Positive/Negative/Neutral/Mixed",
  "topics": ["topic1", "topic2", "topic3"],
  "actionItems": ["action item 1", "action item 2"],
  "executiveSummary": "A high-level overview of the entire document for executives.",
  "documentContext": "Contextual explanation of what the document is, its purpose, and its origin or target audience."
}

Summary Mode instruction:
- "short": Generate a concise summary of 2-3 sentences.
- "medium": Generate a structured summary of 2-3 paragraphs.
- "detailed": Generate an in-depth, comprehensive summary capturing all nuances, structured with sections or bullet points (escaped in the JSON string).
- "bullet": Generate a list of key points formatted as bullet points.
- "executive": Generate a professional executive-ready summary.
- "key-insights": Focus purely on extracting key ideas, statistics, and critical insights from the text.

Current Requested Mode: "${mode}"`;
};

/**
 * Summarizes a block of text using the Groq AI Engine.
 */
const summarizeText = async (text, mode, preferredProvider = 'groq', customKeys = {}) => {
  const systemPrompt = getSystemPrompt(mode);
  const userPrompt = `Please analyze the following text:\n\n${text}`;

  // Get key from environment or client header override
  const groqKey = customKeys.groq || process.env.GROQ_API_KEY;

  if (!groqKey) {
    throw new Error('Groq API Key is not configured. Please add it to your backend environment (.env) or Settings page.');
  }

  // Initialize OpenAI client pointing to Groq's endpoint
  const client = new OpenAI({
    apiKey: groqKey,
    baseURL: 'https://api.groq.com/openai/v1'
  });

  try {
    console.log(`Sending summarization request to Groq (llama-3.3-70b-versatile) under mode: ${mode}`);
    const response = await client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.2
    });

    const contentText = response.choices[0].message.content;
    const result = parseJSONResponse(contentText);

    return {
      ...getDefaultStructure(),
      ...result,
      providerUsed: 'groq'
    };
  } catch (err) {
    console.error('Groq summarization call failed:', err.message);
    throw new Error(`Groq AI Model execution failed: ${err.message}`);
  }
};

/**
 * Map-reduce summarization logic for large, multi-chunk documents.
 */
const summarizeLargeDocument = async (chunks, mode, preferredProvider = 'groq', customKeys = {}) => {
  console.log(`Summarizing large document with ${chunks.length} chunks via Groq...`);
  
  // Phase 1: Map - Summarize each chunk to get key insights/content (using a simple short mode)
  const chunkSummaries = [];
  for (let i = 0; i < chunks.length; i++) {
    try {
      console.log(`Processing chunk ${i + 1}/${chunks.length} on Groq...`);
      const result = await summarizeText(chunks[i], 'short', 'groq', customKeys);
      chunkSummaries.push(result.summary);
    } catch (err) {
      console.error(`Failed to summarize chunk ${i + 1} on Groq:`, err.message);
      // fallback to extracting first 1000 characters if AI fails on a single chunk to prevent blockages
      chunkSummaries.push(chunks[i].substring(0, 1000) + '...');
    }
  }

  // Phase 2: Reduce - Merge chunk summaries and perform final summary
  const mergedText = chunkSummaries.join('\n\n--- Next Section ---\n\n');
  console.log('Phase 2: Reducing chunk summaries into final Groq summary...');
  
  // Generate final structured output from merged text
  const finalSummary = await summarizeText(mergedText, mode, 'groq', customKeys);
  return finalSummary;
};

module.exports = {
  summarizeText,
  summarizeLargeDocument
};
