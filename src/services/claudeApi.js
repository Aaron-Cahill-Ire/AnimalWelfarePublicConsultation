/**
 * Claude API Service
 * 
 * This service handles all communication with the Anthropic Claude API
 * using the official @anthropic-ai/sdk package.
 * 
 * For the PoC, we call the API directly from the browser using
 * dangerouslyAllowBrowser: true. In production, this should be
 * proxied through a serverless function to protect the API key.
 * 
 * Set VITE_USE_MOCK_API=true in .env to use mock responses (no API calls).
 */

import Anthropic from '@anthropic-ai/sdk';

// Check if we should use mock mode (no API calls)
const USE_MOCK = import.meta.env.VITE_USE_MOCK_API === 'true';

// Get API key - support both naming conventions
const API_KEY = import.meta.env.VITE_CLAUDE_API_KEY || import.meta.env.VITE_ANTHROPIC_API_KEY;

// Initialize the Anthropic client (only if not mocking)
let anthropic = null;
if (!USE_MOCK) {
  if (!API_KEY) {
    console.error('❌ Claude API key not found! Add VITE_CLAUDE_API_KEY to your .env file');
  } else {
    try {
      anthropic = new Anthropic({
        apiKey: API_KEY,
        dangerouslyAllowBrowser: true, // Required for client-side calls - PoC only!
      });
      console.log('✅ Claude API client initialized');
    } catch (error) {
      console.error('❌ Failed to initialize Anthropic client:', error);
    }
  }
} else {
  console.log('🔶 Claude API running in MOCK mode (VITE_USE_MOCK_API=true)');
}

// Model to use for all API calls
const MODEL = 'claude-sonnet-4-20250514';

// Simulate network delay for mock mode
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Call Claude API with messages
 * 
 * This is the main function for making API calls. It handles:
 * - Sending messages with a system prompt
 * - Extracting text from the response
 * - Basic error handling
 * - Mock mode for testing without API credits
 * 
 * @param {Object} options
 * @param {Array} options.messages - Array of { role, content } message objects
 * @param {string} options.systemPrompt - System prompt to set context
 * @param {number} options.maxTokens - Max tokens in response (default: 1024)
 * @returns {Promise<string>} The text content of Claude's response
 */
export async function callClaude({ messages, systemPrompt, maxTokens = 1024 }) {
  // Use mock mode if enabled or if API client not available
  if (USE_MOCK || !anthropic) {
    if (!USE_MOCK && !anthropic) {
      console.warn('⚠️ Falling back to mock mode - Claude API client not initialized. Check your VITE_CLAUDE_API_KEY in .env');
    }
    return getMockResponse(messages, systemPrompt);
  }

  try {
    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: messages,
    });

    // Extract text from response content
    // Response format: { content: [{ type: 'text', text: '...' }], ... }
    const textContent = response.content.find(block => block.type === 'text');
    
    if (!textContent) {
      throw new Error('No text content in response');
    }
    
    return textContent.text;
    
  } catch (error) {
    // Handle specific SDK error types
    if (error instanceof Anthropic.APIError) {
      console.error(`Claude API error: ${error.status} - ${error.message}`);
      
      if (error.status === 429) {
        throw new Error('Rate limited. Please try again in a moment.');
      }
      if (error.status === 401) {
        throw new Error('Invalid API key. Please check your configuration.');
      }
      if (error.status === 400) {
        // Check for billing/credit issues
        if (error.message?.includes('credit balance')) {
          throw new Error('No API credits. Please add credits at console.anthropic.com or enable mock mode.');
        }
        throw new Error('Invalid request. Please try again.');
      }
    }
    
    console.error('Claude API error:', error);
    throw error;
  }
}

/**
 * Generate a mock response for testing without API
 * 
 * This creates realistic-looking responses so you can test
 * the full flow without using API credits.
 */
async function getMockResponse(messages, systemPrompt) {
  // Simulate realistic API delay
  await delay(1500);
  
  const userMessage = messages[messages.length - 1]?.content || '';
  
  // Check if this is a draft generation request
  if (systemPrompt?.includes('submission email')) {
    return generateMockDraft(userMessage);
  }
  
  // Check if this is a modification request
  if (systemPrompt?.includes('revising a submission')) {
    return modifyMockDraft(userMessage);
  }
  
  // Default response for other queries
  return `Thank you for your question. This is a mock response because the API is in mock mode.

To use the real Claude API, please:
1. Add credits to your Anthropic account at console.anthropic.com
2. Set VITE_USE_MOCK_API=false in your .env file
3. Restart the dev server

In the meantime, you can continue testing the app flow with these mock responses.`;
}

/**
 * Generate a mock draft submission
 */
function generateMockDraft(userMessage) {
  // Extract some context from the user message
  const hasCattle = userMessage.toLowerCase().includes('cattle');
  const hasPigs = userMessage.toLowerCase().includes('pig');
  const hasPoultry = userMessage.toLowerCase().includes('poultry');
  
  let topics = [];
  if (hasCattle) topics.push('the live export of cattle');
  if (hasPigs) topics.push('pig welfare in intensive farming');
  if (hasPoultry) topics.push('the conditions of poultry in caged systems');
  if (topics.length === 0) topics.push('animal welfare in Irish farming');
  
  return `As someone who cares deeply about how we treat animals in Ireland, I am writing to submit my response to the Animal Welfare Strategy 2026-2030 consultation.

I want to draw your attention to ${topics.join(' and ')}, which I believe deserve urgent action in the upcoming strategy.

${hasCattle ? `The live export of cattle, particularly young calves, causes significant suffering. Animals endure journeys of 20+ hours in often overcrowded conditions. I urge the Department to reduce maximum journey times to 8 hours and raise the minimum export age for calves.

` : ''}${hasPigs ? `Irish pig farming sees 99% of pigs having their tails docked, despite EU law prohibiting routine docking. This is symptomatic of intensive systems that prioritise efficiency over welfare. I ask that you enforce existing EU regulations and invest in enrichment that would make docking unnecessary.

` : ''}${hasPoultry ? `Over 1.5 million hens in Ireland live in enriched cages with barely more space than an A4 page. These intelligent birds cannot spread their wings or exhibit natural behaviours. I urge Ireland to commit to ending caged systems by 2027, in line with the direction of EU policy.

` : ''}The 2021 strategy contained good intentions but limited concrete outcomes. For the 2026-2030 strategy to be different, it must include measurable targets, annual public reporting, and independent oversight.

Ireland has an opportunity to be a leader in animal welfare. I hope my submission helps inform a strategy that truly improves the lives of farm animals.

Thank you for considering my views.`;
}

/**
 * Modify a mock draft
 */
function modifyMockDraft(userMessage) {
  // Extract the original draft and modification request
  const draftMatch = userMessage.match(/---\n([\s\S]*?)\n---/);
  const originalDraft = draftMatch ? draftMatch[1] : '';
  
  if (userMessage.includes('shorter')) {
    // Return a shortened version
    const sentences = originalDraft.split(/\.\s+/);
    return sentences.slice(0, Math.ceil(sentences.length / 2)).join('. ') + '.';
  }
  
  if (userMessage.includes('formal')) {
    return originalDraft
      .replace(/I want to/g, 'I wish to')
      .replace(/I urge/g, 'I respectfully urge')
      .replace(/I ask/g, 'I respectfully request')
      .replace(/I hope/g, 'It is my hope that');
  }
  
  if (userMessage.includes('stronger')) {
    return originalDraft
      .replace(/I urge/g, 'I demand')
      .replace(/should/g, 'must')
      .replace(/I hope/g, 'I expect')
      .replace(/opportunity/g, 'moral obligation');
  }
  
  // Default: return slightly modified
  return originalDraft + '\n\n[Draft modified as requested]';
}

/**
 * Simple single-turn conversation helper
 * 
 * Convenience function for simple questions that don't need
 * multi-turn context.
 * 
 * @param {string} question - The user's question
 * @param {string} systemPrompt - System prompt for context
 * @param {number} maxTokens - Max tokens in response
 * @returns {Promise<string>} Claude's response text
 */
export async function askClaude(question, systemPrompt = '', maxTokens = 1024) {
  return callClaude({
    messages: [{ role: 'user', content: question }],
    systemPrompt,
    maxTokens,
  });
}

/**
 * Check if the API is configured and working
 * 
 * Useful for validating the setup before making real calls.
 * 
 * @returns {Promise<boolean>} True if API is working
 */
export async function testApiConnection() {
  try {
    const response = await askClaude('Say "OK" and nothing else.', '', 10);
    return response.toLowerCase().includes('ok');
  } catch (error) {
    console.error('API connection test failed:', error);
    return false;
  }
}

export default {
  callClaude,
  askClaude,
  testApiConnection,
};

