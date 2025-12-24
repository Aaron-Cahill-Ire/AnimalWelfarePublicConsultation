# Claude API Integration

This document details how the Animal Welfare Submission Assistant integrates with the Claude API for natural language understanding and generation.

---

## Overview

The app uses Claude API for:
1. **Free-text interpretation** - Understanding user messages when they type instead of clicking chips
2. **Deep exploration** - Answering questions not covered by scripted responses
3. **Counterargument discussion** - Nuanced back-and-forth about opposing views
4. **Draft generation** - Creating the final submission email
5. **Draft modification** - Refining the generated draft based on user feedback

---

## API Configuration

### Environment Variables

```bash
# .env file (gitignored)
VITE_ANTHROPIC_API_KEY=sk-ant-api03-...
```

### SDK Installation

The project uses the official Anthropic SDK (already in `package.json`):

```bash
npm install @anthropic-ai/sdk
```

### Client Setup

```javascript
// src/services/claudeApi.js

import Anthropic from '@anthropic-ai/sdk';

// Initialize the client with API key from environment
// Note: For browser usage, we need dangerouslyAllowBrowser: true (PoC only)
const anthropic = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true  // Required for client-side calls - NOT for production!
});

// Default model configuration
const DEFAULT_MODEL = 'claude-sonnet-4-20250514';
```

---

## API Call Function

```javascript
// src/services/claudeApi.js

import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true
});

/**
 * Call Claude API using the official SDK
 * 
 * @param {Object} options
 * @param {Array} options.messages - Array of message objects { role: 'user'|'assistant', content: string }
 * @param {string} options.systemPrompt - System prompt to set context
 * @param {number} options.maxTokens - Maximum tokens in response (default: 1024)
 * @returns {Promise<string>} The text content of Claude's response
 */
export const callClaude = async ({ messages, systemPrompt, maxTokens = 1024 }) => {
  try {
    const response = await anthropic.messages.create({
      model: DEFAULT_MODEL,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: messages
    });

    // Extract text from response content
    // Response format: { content: [{ type: 'text', text: '...' }], ... }
    const textContent = response.content.find(block => block.type === 'text');
    
    if (!textContent) {
      throw new Error('No text content in response');
    }
    
    return textContent.text;
    
  } catch (error) {
    // The SDK provides typed errors we can handle specifically
    if (error instanceof Anthropic.APIError) {
      console.error(`Claude API error: ${error.status} - ${error.message}`);
      
      // Handle specific error types
      if (error.status === 429) {
        throw new Error('Rate limited. Please try again in a moment.');
      }
      if (error.status === 401) {
        throw new Error('Invalid API key. Please check your configuration.');
      }
    }
    
    console.error('Claude API error:', error);
    throw error;
  }
};

/**
 * Convenience function for simple single-turn conversations
 */
export const askClaude = async (question, systemPrompt = '', maxTokens = 1024) => {
  return callClaude({
    messages: [{ role: 'user', content: question }],
    systemPrompt,
    maxTokens
  });
};
```

---

## When to Call Claude vs. Use Scripted Responses

| Scenario | Approach |
|----------|----------|
| User clicks a chip | **Scripted** - Chip has known intent |
| User navigates between stages | **Scripted** - Flow is deterministic |
| User asks about a documented argument | **Scripted** - Pull from knowledge base |
| User types a question | **Claude** - Interpret intent, generate response |
| User asks "why" or wants elaboration | **Claude** - Generate contextual explanation |
| User engages in debate/discussion | **Claude** - Handle nuance |
| Generating final draft | **Claude** - Required |
| Modifying draft | **Claude** - Required |

---

## Prompt Templates

### 1. Free-text Interpretation

Used when the user types a message instead of clicking a chip.

```javascript
// src/services/draftGenerator.js

export const buildInterpretationPrompt = ({ stage, currentTopic, submissionState, knowledgeBase }) => {
  return {
    systemPrompt: `You are a helpful assistant guiding someone through a submission to Ireland's Animal Welfare Strategy 2026-2030 consultation.

Your role:
- Help users understand animal welfare issues
- Answer questions based on the knowledge base provided
- Keep responses concise (2-3 paragraphs max)
- Stay neutral but informative
- End with a question or prompt to continue
- If the user expresses a preference or opinion, acknowledge it warmly

Current conversation stage: ${stage}
${currentTopic ? `Current topic being explored: ${currentTopic}` : ''}

User's current selections:
- Topics: ${submissionState.selectedTopics.join(', ') || 'None yet'}
- Arguments: ${formatArguments(submissionState.selectedArguments)}

IMPORTANT: Base your responses on the knowledge base below. Don't invent facts not present in the knowledge base.

KNOWLEDGE BASE:
${formatRelevantKnowledge(currentTopic, knowledgeBase)}`,

    userMessage: '' // Will be filled with actual user message
  };
};
```

### 2. Deep Exploration

Used when users ask detailed questions.

```javascript
export const buildExplorationPrompt = ({ question, topic, argument, knowledgeBase }) => {
  return {
    systemPrompt: `You are an expert on animal welfare issues in Ireland, helping someone understand the topic of ${topic.title}.

The user is exploring the argument: "${argument.label}"

Base your response on this information:
- Summary: ${argument.summary}
- Detail: ${argument.detail}
- Evidence: ${argument.evidence.join('; ')}
- Policy Ask: ${argument.policyAsk}

Guidelines:
- Answer their specific question directly
- Reference evidence where relevant
- Be factual but compassionate
- Keep response to 2-3 paragraphs
- Suggest what they might want to explore next

If their question goes beyond the provided information, acknowledge the limits of your knowledge and suggest they research further or consult experts.`,

    userMessage: question
  };
};
```

### 3. Counterargument Discussion

Used when discussing opposing views.

```javascript
export const buildCounterargumentPrompt = ({ counterargument, topic, knowledgeBase }) => {
  return {
    systemPrompt: `You are facilitating a nuanced discussion about animal welfare policy.

The user is exploring counterarguments to ${topic.title} reforms.

Present this counterargument fairly, then provide the response:

COUNTERARGUMENT: "${counterargument.label}"
The opposing view: ${counterargument.argument}
Response/rebuttal: ${counterargument.response}

Guidelines:
- Present the opposing view fairly and without dismissiveness
- Acknowledge legitimate concerns
- Then explain how the counterargument can be addressed
- Don't be preachy or condescending
- Enable the user to form their own view
- Keep total response to 2-3 paragraphs`,

    userMessage: `Tell me about the counterargument: ${counterargument.label}`
  };
};
```

### 4. Draft Generation

Used to create the final submission email.

```javascript
export const buildDraftPrompt = ({ submissionState, knowledgeBase }) => {
  const { selectedTopics, selectedArguments, personalDetails, freeformNotes } = submissionState;
  
  return {
    systemPrompt: `You are helping someone write a submission to Ireland's Animal Welfare Strategy 2026-2030 consultation.

Generate a submission email that will be sent to: animalwelfareconsultation@agriculture.gov.ie

REQUIREMENTS:
- Write in first person as the user
- Be respectful but clear about the issues
- Reference specific evidence where relevant
- Include the policy asks for each selected argument
- Mention their Irish connection if provided
- Keep to 400-600 words
- Do NOT copy text verbatim from sources - rephrase in natural language
- Use a warm but serious tone
- End with a clear call to action

STRUCTURE:
1. Brief introduction (who you are, why you care)
2. Main body (2-3 topics with key arguments)
3. Conclusion (call to action, thanks for considering)

DO NOT:
- Use bullet points or numbered lists (this is a letter)
- Include subject line or email headers
- Be preachy or aggressive
- Use excessive statistics
- Copy phrases verbatim from the source material`,

    userMessage: `Please write my submission based on:

## My Selected Topics and Arguments:
${formatSelectionsForDraft(selectedTopics, selectedArguments, knowledgeBase)}

## About Me:
${formatPersonalDetails(personalDetails)}

## Additional Notes from Our Conversation:
${freeformNotes.length > 0 ? freeformNotes.join('\n') : 'None'}

## Source Material (use for facts, rephrase in my voice):
${formatRelevantContent(selectedTopics, selectedArguments, knowledgeBase)}`
  };
};
```

### 5. Draft Modification

Used when user wants to adjust the generated draft.

```javascript
export const buildModificationPrompt = ({ currentDraft, modificationRequest }) => {
  return {
    systemPrompt: `You are revising a submission to Ireland's Animal Welfare Strategy consultation.

Guidelines:
- Make the requested change while preserving the core arguments
- Keep the same tone unless asked to change it
- Maintain personal details and context
- Keep the same approximate length unless asked to change it
- Return only the revised submission, no explanations`,

    userMessage: `Here is the current draft:

---
${currentDraft}
---

Please revise it to: ${modificationRequest}

Return only the revised submission.`
  };
};
```

---

## Modification Request Mappings

| Chip Label | Modification Instruction |
|------------|-------------------------|
| "Make it shorter" | "Condense this to about 300 words while keeping the main points" |
| "Make it more formal" | "Use more formal, professional language throughout" |
| "Make it more personal" | "Add more personal feeling and emotional connection" |
| "Make it stronger" | "Make the language more assertive and urgent" |
| "Add more evidence" | "Include more specific facts and statistics from the arguments" |
| "Regenerate completely" | (Full regeneration with original prompt) |

---

## Response Parsing

### Extracting Intent from Free-text

```javascript
export const parseIntentResponse = (claudeResponse) => {
  // Claude will be prompted to return structured intent when needed
  // For most cases, we just use the text response directly
  return {
    response: claudeResponse,
    detectedIntent: null,  // Could be enhanced to detect intents
    suggestedChips: null   // Could be enhanced to suggest next chips
  };
};
```

---

## Error Handling

```javascript
// src/hooks/useClaude.js

import { useState, useCallback } from 'react';
import Anthropic from '@anthropic-ai/sdk';
import { callClaude } from '../services/claudeApi';
import {
  buildInterpretationPrompt,
  buildExplorationPrompt,
  buildDraftPrompt,
  buildModificationPrompt
} from '../services/draftGenerator';

/**
 * React hook for Claude API interactions
 * Provides loading states, error handling, and typed API methods
 */
export const useClaude = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Generic API call handler with error management
   */
  const handleApiCall = useCallback(async (promptBuilder, params) => {
    setIsGenerating(true);
    setError(null);
    
    try {
      const { systemPrompt, userMessage } = promptBuilder(params);
      
      const response = await callClaude({
        messages: [{ role: 'user', content: userMessage }],
        systemPrompt,
        maxTokens: params.maxTokens || 1024
      });
      
      return response;
      
    } catch (err) {
      // Handle SDK-specific errors with user-friendly messages
      let errorMessage = 'Something went wrong. Please try again.';
      
      if (err instanceof Anthropic.RateLimitError) {
        errorMessage = 'Too many requests. Please wait a moment and try again.';
      } else if (err instanceof Anthropic.AuthenticationError) {
        errorMessage = 'API key issue. Please check configuration.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      
      // Return fallback for non-critical calls
      if (params.fallback) {
        return params.fallback;
      }
      
      throw new Error(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  }, []);

  // Clear error state
  const clearError = useCallback(() => setError(null), []);

  return {
    // State
    isGenerating,
    error,
    clearError,
    
    // API Methods
    interpretFreeText: useCallback(
      (message, context) => handleApiCall(buildInterpretationPrompt, { ...context, userMessage: message }),
      [handleApiCall]
    ),
    
    exploreTopic: useCallback(
      (question, context) => handleApiCall(buildExplorationPrompt, { question, ...context }),
      [handleApiCall]
    ),
    
    generateDraft: useCallback(
      (submissionState, knowledgeBase) => handleApiCall(buildDraftPrompt, { 
        submissionState, 
        knowledgeBase, 
        maxTokens: 2048  // Drafts need more tokens
      }),
      [handleApiCall]
    ),
    
    modifyDraft: useCallback(
      (draft, instruction) => handleApiCall(buildModificationPrompt, { 
        currentDraft: draft, 
        modificationRequest: instruction 
      }),
      [handleApiCall]
    )
  };
};
```

---

## Rate Limiting & Costs

### Considerations

| Call Type | Approx Tokens | Frequency |
|-----------|---------------|-----------|
| Free-text interpretation | 500-1000 | Per user message |
| Deep exploration | 300-600 | On-demand |
| Draft generation | 1500-2500 | Once per session |
| Draft modification | 1000-1500 | 1-3 per session |

### Cost Estimate (Claude Sonnet)
- ~$0.01-0.03 per complete user session
- Acceptable for PoC
- Would need monitoring for production

### Rate Limit Handling

The Anthropic SDK has built-in retry logic, but we can add custom handling:

```javascript
import Anthropic from '@anthropic-ai/sdk';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Call Claude with custom retry logic for rate limits
 */
export const callClaudeWithRetry = async (params, maxRetries = 3) => {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await callClaude(params);
    } catch (error) {
      // SDK provides typed errors for easy checking
      if (error instanceof Anthropic.RateLimitError && attempt < maxRetries - 1) {
        console.warn(`Rate limited, retrying in ${(attempt + 1)}s...`);
        await delay(1000 * (attempt + 1));
        continue;
      }
      throw error;
    }
  }
};
```

The SDK also provides these error types for specific handling:
- `Anthropic.APIError` - Base class for all API errors
- `Anthropic.AuthenticationError` - Invalid API key (401)
- `Anthropic.RateLimitError` - Rate limited (429)
- `Anthropic.BadRequestError` - Invalid request (400)
```

---

## Security Considerations (PoC vs Production)

### Current PoC Approach
- API key in `.env` file, accessed via `import.meta.env`
- SDK initialized with `dangerouslyAllowBrowser: true`
- Key visible in browser network requests
- Acceptable for controlled PoC testing
- **NOT suitable for public deployment**

### Production Approach

For production, use a serverless function to hide the API key:

```javascript
// Netlify Function: /netlify/functions/claude.js
import Anthropic from '@anthropic-ai/sdk';

// SDK initialized server-side - no dangerouslyAllowBrowser needed
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY  // Server-side env var
});

export const handler = async (event) => {
  try {
    const { messages, systemPrompt, maxTokens = 1024 } = JSON.parse(event.body);
    
    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: maxTokens,
      system: systemPrompt,
      messages
    });
    
    const textContent = response.content.find(block => block.type === 'text');
    
    return {
      statusCode: 200,
      body: JSON.stringify({ text: textContent?.text || '' })
    };
    
  } catch (error) {
    console.error('Claude API error:', error);
    return {
      statusCode: error.status || 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};
```

Frontend would then call the serverless function instead:

```javascript
// src/services/claudeApi.js (production version)
export const callClaude = async ({ messages, systemPrompt, maxTokens }) => {
  const response = await fetch('/.netlify/functions/claude', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, systemPrompt, maxTokens })
  });
  
  const data = await response.json();
  if (!response.ok) throw new Error(data.error);
  return data.text;
};
```
```

---

## Testing API Integration

### Manual Testing

```javascript
// Browser console test (with SDK)
import { askClaude } from './services/claudeApi';

const testClaude = async () => {
  try {
    const response = await askClaude(
      'Say hello in Irish',
      'You are a friendly assistant.',
      100
    );
    console.log('Response:', response);
  } catch (error) {
    console.error('Test failed:', error);
  }
};

// Run test
testClaude();
```

### Mock Mode for Development

To develop without making real API calls:

```javascript
// src/services/claudeApi.js

import Anthropic from '@anthropic-ai/sdk';

const USE_MOCK = import.meta.env.VITE_USE_MOCK_API === 'true';
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Only initialize the real client if not mocking
const anthropic = USE_MOCK ? null : new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true
});

/**
 * Mock response generator for development
 */
const getMockResponse = ({ messages, systemPrompt }) => {
  const userMessage = messages[messages.length - 1]?.content || '';
  
  // Return contextual mock responses based on content
  if (userMessage.toLowerCase().includes('draft')) {
    return '[Mock Draft] Dear Minister, I am writing to express my concerns about animal welfare in Ireland...';
  }
  
  if (userMessage.toLowerCase().includes('cattle') || userMessage.toLowerCase().includes('export')) {
    return '[Mock] Live cattle export is a significant welfare concern. Young calves are transported long distances, often enduring journeys of 20+ hours. Would you like to include this in your submission?';
  }
  
  return `[Mock response] Thank you for your message about: "${userMessage.substring(0, 50)}..." How would you like to proceed?`;
};

/**
 * Call Claude API - uses mock in development, real SDK in production
 */
export const callClaude = async ({ messages, systemPrompt, maxTokens = 1024 }) => {
  if (USE_MOCK) {
    await delay(800); // Simulate realistic network delay
    return getMockResponse({ messages, systemPrompt });
  }
  
  // Real SDK call
  const response = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: maxTokens,
    system: systemPrompt,
    messages
  });
  
  return response.content.find(block => block.type === 'text')?.text || '';
};
```

### Environment Configuration

```bash
# .env.development (for local dev with mock)
VITE_USE_MOCK_API=true

# .env.development.local (for local dev with real API)
VITE_USE_MOCK_API=false
VITE_ANTHROPIC_API_KEY=sk-ant-api03-...

# .env.production
VITE_USE_MOCK_API=false
# API key should be in serverless function env, not here!
```

