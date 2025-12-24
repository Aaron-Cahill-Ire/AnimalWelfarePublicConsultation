/**
 * Draft Generator Service
 * 
 * This service constructs prompts for Claude to generate and modify
 * submission drafts. It formats the user's selections and personal
 * details into structured prompts.
 */

import knowledgeBase, { getTopic, getArgument } from '../data/knowledgeBase';
import { callClaude } from './claudeApi';

/**
 * Generate a submission draft based on user's selections
 * 
 * This is the main function for creating a personalised submission.
 * It takes the full submission state and generates a draft email.
 * 
 * @param {Object} submissionState - The full submission state
 * @returns {Promise<string>} The generated draft text
 */
export async function generateDraft(submissionState) {
  const { selectedTopics, selectedArguments, personalDetails, freeformNotes } = submissionState;
  
  // Build the system prompt
  const systemPrompt = `You are helping someone write a submission to Ireland's Animal Welfare Strategy 2026-2030 consultation.

Generate a submission email that will be sent to: ${knowledgeBase.meta.consultationEmail}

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
1. Brief introduction (who you are, why you care) - 1-2 sentences
2. Main body (2-3 topics with key arguments) - bulk of the letter
3. Conclusion (call to action, thanks for considering) - 1-2 sentences

DO NOT:
- Use bullet points or numbered lists (this is a letter, use flowing prose)
- Include subject line or email headers
- Be preachy or aggressive
- Use excessive statistics (pick the most impactful 2-3)
- Copy phrases verbatim from the source material
- Start with "I am writing to..." (too cliché)`;

  // Build the user message with all the context
  const userMessage = `Please write my submission based on:

## My Selected Topics and Arguments:
${formatSelectionsForDraft(selectedTopics, selectedArguments)}

## About Me:
${formatPersonalDetails(personalDetails)}

## Additional Notes from Our Conversation:
${freeformNotes && freeformNotes.length > 0 ? freeformNotes.join('\n') : 'None'}

## Source Material (use for facts, rephrase in my voice):
${formatSourceMaterial(selectedTopics, selectedArguments)}`;

  // Call Claude API
  const draft = await callClaude({
    messages: [{ role: 'user', content: userMessage }],
    systemPrompt,
    maxTokens: 2048,
  });

  return draft;
}

/**
 * Modify an existing draft based on user feedback
 * 
 * @param {string} currentDraft - The current draft text
 * @param {string} modification - What the user wants changed
 * @returns {Promise<string>} The modified draft
 */
export async function modifyDraft(currentDraft, modification) {
  const systemPrompt = `You are revising a submission to Ireland's Animal Welfare Strategy consultation.

Guidelines:
- Make the requested change while preserving the core arguments
- Keep the same tone unless asked to change it
- Maintain personal details and context
- Keep the same approximate length unless asked to change it
- Return ONLY the revised submission, no explanations or preamble
- Do not add any meta-commentary like "Here's the revised version"`;

  const userMessage = `Here is the current draft:

---
${currentDraft}
---

Please revise it to: ${modification}

Return only the revised submission.`;

  const modifiedDraft = await callClaude({
    messages: [{ role: 'user', content: userMessage }],
    systemPrompt,
    maxTokens: 2048,
  });

  return modifiedDraft;
}

/**
 * Interpret free-text user input during conversation
 * 
 * Used when the user types something instead of clicking a chip.
 * Claude helps understand what they mean and provides a contextual response.
 * 
 * @param {string} userMessage - What the user typed
 * @param {Object} context - Current conversation context
 * @returns {Promise<string>} Claude's response
 */
export async function interpretFreeText(userMessage, context) {
  const { stage, currentTopic, submissionState } = context;
  
  const systemPrompt = `You are a helpful assistant guiding someone through a submission to Ireland's Animal Welfare Strategy 2026-2030 consultation.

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
- Topics: ${submissionState?.selectedTopics?.join(', ') || 'None yet'}
- Arguments included: ${formatArgumentCount(submissionState?.selectedArguments)}

IMPORTANT: Base your responses on the knowledge base below. Don't invent facts not present in the knowledge base.

KNOWLEDGE BASE:
${formatKnowledgeForContext(currentTopic)}`;

  const response = await callClaude({
    messages: [{ role: 'user', content: userMessage }],
    systemPrompt,
    maxTokens: 1024,
  });

  return response;
}

// ============ Helper Functions ============

/**
 * Format selected topics and arguments for the draft prompt
 */
function formatSelectionsForDraft(selectedTopics, selectedArguments) {
  if (!selectedTopics || selectedTopics.length === 0) {
    return 'No specific topics selected - write a general submission about animal welfare.';
  }

  return selectedTopics.map(topicId => {
    const topic = getTopic(topicId);
    if (!topic) return '';
    
    const args = selectedArguments?.[topicId] || [];
    const argDetails = args.map(argId => {
      const arg = getArgument(topicId, argId);
      if (!arg) return `- ${argId}`;
      return `- **${arg.label}**: ${arg.summary}\n  Policy ask: ${arg.policyAsk}`;
    }).join('\n');

    return `### ${topic.emoji} ${topic.title}
Core ask: ${topic.coreAsk}
${args.length > 0 ? `\nSelected arguments:\n${argDetails}` : '\nNo specific arguments selected - cover the main issues.'}`;
  }).join('\n\n');
}

/**
 * Format personal details for the draft prompt
 */
function formatPersonalDetails(personalDetails) {
  if (!personalDetails) {
    return 'No personal details provided - write as an anonymous concerned citizen.';
  }

  const parts = [];
  
  if (personalDetails.name) {
    parts.push(`Name: ${personalDetails.name}`);
  }
  
  if (personalDetails.location === 'ireland_resident') {
    parts.push('Location: Lives in Ireland');
    if (personalDetails.locationDetail) {
      parts.push(`Specifically: ${personalDetails.locationDetail}`);
    }
  } else if (personalDetails.location === 'irish_abroad') {
    parts.push('Location: Irish citizen living abroad');
    if (personalDetails.locationDetail) {
      parts.push(`Based in: ${personalDetails.locationDetail}`);
    }
  }
  
  if (personalDetails.connection) {
    const connectionLabels = {
      agriculture: 'Works in agriculture/farming',
      veterinary: 'Works in veterinary care',
      consumer: 'Concerned consumer',
      animal_welfare_org: 'Works with an animal welfare organisation',
    };
    parts.push(`Connection: ${connectionLabels[personalDetails.connection] || personalDetails.connection}`);
    if (personalDetails.connectionDetail) {
      parts.push(`Detail: ${personalDetails.connectionDetail}`);
    }
  }
  
  return parts.length > 0 ? parts.join('\n') : 'Anonymous submission';
}

/**
 * Format source material from knowledge base for the draft
 */
function formatSourceMaterial(selectedTopics, selectedArguments) {
  if (!selectedTopics || selectedTopics.length === 0) {
    return 'Use general animal welfare knowledge.';
  }

  return selectedTopics.map(topicId => {
    const topic = getTopic(topicId);
    if (!topic) return '';
    
    const args = selectedArguments?.[topicId] || [];
    
    // If specific arguments selected, include their details
    if (args.length > 0) {
      const argContent = args.map(argId => {
        const arg = getArgument(topicId, argId);
        if (!arg) return '';
        return `**${arg.label}**
${arg.detail}
Evidence: ${arg.evidence.join('; ')}
Policy ask: ${arg.policyAsk}`;
      }).join('\n\n');
      
      return `## ${topic.title}\n${topic.summary}\n\n${argContent}`;
    }
    
    // Otherwise include all arguments briefly
    return `## ${topic.title}
${topic.summary}
Core ask: ${topic.coreAsk}

Key points:
${topic.arguments.map(a => `- ${a.label}: ${a.summary}`).join('\n')}`;
  }).join('\n\n---\n\n');
}

/**
 * Format argument count for context
 */
function formatArgumentCount(selectedArguments) {
  if (!selectedArguments) return '0';
  const total = Object.values(selectedArguments).reduce(
    (sum, args) => sum + (args?.length || 0),
    0
  );
  return `${total} arguments selected`;
}

/**
 * Format knowledge base content for context
 */
function formatKnowledgeForContext(currentTopic) {
  if (currentTopic) {
    const topic = getTopic(currentTopic);
    if (topic) {
      return `## ${topic.title}
${topic.summary}

Arguments:
${topic.arguments.map(a => `- ${a.label}: ${a.summary}`).join('\n')}

Counterarguments:
${topic.counterarguments.map(c => `- ${c.label}: ${c.argument}`).join('\n')}

Economic viability: ${topic.economicViability.keyTakeaway}`;
    }
  }
  
  // Return overview of all topics
  return Object.values(knowledgeBase.topics).map(topic => 
    `${topic.emoji} **${topic.title}**: ${topic.summary.split('.')[0]}`
  ).join('\n');
}

export default {
  generateDraft,
  modifyDraft,
  interpretFreeText,
};


