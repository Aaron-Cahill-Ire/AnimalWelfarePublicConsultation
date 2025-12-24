/**
 * Chat Engine Service
 * 
 * This is the brain of the conversation flow. It:
 * 1. Processes user input (chip clicks or text)
 * 2. Determines state updates based on input
 * 3. Generates appropriate responses and chips
 * 4. Manages stage transitions
 * 
 * The engine uses a combination of:
 * - Scripted responses for predictable flows (chip clicks)
 * - Pattern matching for common text inputs
 * - Claude API for complex free-text interpretation (Phase 4)
 */

import { STAGES } from '../hooks/useSubmissionState';
import knowledgeBase, { getTopic, getArgument, getTopicList } from '../data/knowledgeBase';

/**
 * Get the opening message when the app loads
 * 
 * REVISED: Now offers three distinct paths:
 * 1. Learn more about the consultation first
 * 2. Start selecting issues (multi-select)
 * 3. Skip straight to making a quick submission
 * 
 * Each button has a UNIQUE path - no duplicates.
 */
export function getOpeningMessage() {
  return {
    content: `Did you know **81% of Irish people** want better protections for farm animals? You're probably one of them.

The government is asking for your input on Ireland's Animal Welfare Strategy for 2026-2030. This is a real opportunity to shape policy — and it only takes a few minutes.

**You don't need to be an expert or an activist.** Your perspective as an ordinary person matters.

How would you like to proceed?`,
    chips: [
      { id: 'learn_first', label: '📚 Tell me more about this consultation' },
      { id: 'start_selecting', label: '🎯 Let me pick issues I care about' },
      { id: 'skip_to_submission', label: '⚡ Quick submission (just the essentials)' },
    ],
  };
}

/**
 * Process user input and generate a response
 * 
 * This is the main entry point for the chat engine.
 * It takes the user's input and current state, and returns:
 * - response: The bot's reply
 * - chips: Suggested next actions
 * - stateUpdates: Changes to apply to submission state
 * 
 * @param {string} input - User's message
 * @param {Object} submissionState - Current submission state
 * @returns {Object} { response, chips, stateUpdates }
 */
export function processInput(input, submissionState) {
  const { currentStage, currentTopic, selectedTopics } = submissionState;
  const normalizedInput = input.toLowerCase().trim();

  // Route to appropriate handler based on current stage
  switch (currentStage) {
    case STAGES.OPENING:
      return handleOpeningStage(normalizedInput, submissionState);
    
    case STAGES.INITIAL_SELECTION:
      return handleInitialSelectionStage(normalizedInput, submissionState);
    
    case STAGES.FOCUS_SELECTION:
      return handleFocusSelectionStage(normalizedInput, submissionState);
    
    case STAGES.TOPIC_SELECTION:
      return handleTopicSelectionStage(normalizedInput, submissionState);
    
    case STAGES.TOPIC_EXPLORATION:
      return handleTopicExplorationStage(normalizedInput, submissionState);
    
    case STAGES.PERSONAL_DETAILS:
      return handlePersonalDetailsStage(normalizedInput, submissionState);
    
    case STAGES.DRAFT_GENERATION:
      return handleDraftGenerationStage(normalizedInput, submissionState);
    
    case STAGES.DRAFT_REVIEW:
      return handleDraftReviewStage(normalizedInput, submissionState);
    
    default:
      return handleOpeningStage(normalizedInput, submissionState);
  }
}

/**
 * Handle input during the OPENING stage
 * 
 * REVISED: Three distinct paths with NO duplicates:
 * 1. learn_first → Educational info then back to choice
 * 2. start_selecting → Multi-select issues (INITIAL_SELECTION stage)
 * 3. skip_to_submission → Straight to personal details for quick submission
 */
function handleOpeningStage(input, state) {
  // Path 1: "Tell me more about this consultation" - Educational path
  if (input.includes('learn_first') || input.includes('tell me more') || input.includes('about')) {
    return {
      content: `**What's this consultation about?**

The Department of Agriculture is developing Ireland's Animal Welfare Strategy for 2026-2030. They're asking the public what should be prioritised.

Your submission goes directly to: **${knowledgeBase.meta.consultationEmail}**

**Why bother?**
✅ It's official — this is a legal consultation process
✅ Numbers matter — the more responses, the harder to ignore
✅ Real impact — previous consultations have led to policy changes

**The key issues:** Some of Ireland's practices don't meet EU standards we've already agreed to. For example, **99% of Irish pigs** have tails docked despite an EU ban on routine docking.

Ready to have your say?`,
      chips: [
        { id: 'start_selecting', label: '🎯 Yes, let me pick my issues' },
        { id: 'skip_to_submission', label: '⚡ Quick submission' },
      ],
      stateUpdates: {},
    };
  }

  // Path 2: "Let me pick issues I care about" - Multi-select path
  if (input.includes('start_selecting') || input.includes('pick') || input.includes('issues') || input.includes('select')) {
    return getInitialSelectionResponse(state);
  }

  // Path 3: "Quick submission" - Skip straight to personal details
  if (input.includes('skip_to_submission') || input.includes('quick submission') || input.includes('just the essentials')) {
    return {
      content: `Got it — let's keep this quick!

I'll help you submit a general message of support for better animal welfare standards. You can personalise it with a few details about yourself.

**Your submission will call for:**
• Better enforcement of existing animal welfare laws
• Alignment with EU standards Ireland has already agreed to
• A strategy that reflects the 81% of Irish people who want better protections

Let's add a personal touch to make your voice heard:`,
      chips: [
        { id: 'ireland', label: "🇮🇪 I'm based in Ireland" },
        { id: 'abroad', label: "✈️ I'm Irish, living abroad" },
        { id: 'anonymous', label: "👤 Keep it anonymous" },
      ],
      stateUpdates: { 
        stage: STAGES.PERSONAL_DETAILS,
        // Select 'general' topic for quick submission
        selectTopic: 'general',
      },
    };
  }

  // Default: Show initial selection
  return getInitialSelectionResponse(state);
}

/**
 * Get the INITIAL_SELECTION response - Multi-select topics
 * 
 * This is where users can select MULTIPLE topics at once using
 * checkbox-style chips. The UI component (MultiSelectChipGroup)
 * handles the toggle behavior.
 */
function getInitialSelectionResponse(state) {
  return {
    content: `**What issues matter to you?**

Select ALL that apply — you can choose as many as you like. Then we'll decide which to focus on first.

Here are the main areas where Ireland needs to improve:`,
    chips: [
      { id: 'cattle', label: 'Cattle Export', emoji: '🐄' },
      { id: 'pigs', label: 'Pig Welfare', emoji: '🐷' },
      { id: 'poultry', label: 'Hens & Chickens', emoji: '🐔' },
      { id: 'sheep', label: 'Sheep Welfare', emoji: '🐑' },
      { id: 'marine', label: 'Fish Farming', emoji: '🐟' },
      { id: 'general', label: 'Enforcement & Accountability', emoji: '📋' },
    ],
    stateUpdates: { stage: STAGES.INITIAL_SELECTION },
    isMultiSelect: true,  // Flag for UI to show multi-select component
  };
}

/**
 * Handle the INITIAL_SELECTION stage
 * 
 * This stage uses multi-select UI. The actual selection is managed
 * in the App component. This handler processes the "confirm" action
 * when the user is done selecting.
 */
function handleInitialSelectionStage(input, state) {
  // User has confirmed their selections - move to focus selection
  if (input.includes('confirm_selections') || input.includes('continue')) {
    // Check if they have selections
    if (!state.selectedTopics || state.selectedTopics.length === 0) {
      return {
        content: `Please select at least one issue you care about before continuing.`,
        chips: [
          { id: 'cattle', label: 'Cattle Export', emoji: '🐄' },
          { id: 'pigs', label: 'Pig Welfare', emoji: '🐷' },
          { id: 'poultry', label: 'Hens & Chickens', emoji: '🐔' },
          { id: 'sheep', label: 'Sheep Welfare', emoji: '🐑' },
          { id: 'marine', label: 'Fish Farming', emoji: '🐟' },
          { id: 'general', label: 'Enforcement & Accountability', emoji: '📋' },
        ],
        stateUpdates: {},
        isMultiSelect: true,
      };
    }

    // If only one topic selected, skip focus selection and go straight to exploration
    if (state.selectedTopics.length === 1) {
      const topicId = state.selectedTopics[0];
      return getTopicExplorationResponse(topicId, state);
    }

    // Multiple topics - ask which to focus on first
    return getFocusSelectionResponse(state);
  }

  // User clicked "skip to submission"
  if (input.includes('skip') || input.includes('quick')) {
    return {
      content: `Got it — let's keep this quick!

I'll help you submit a general message of support for better animal welfare standards.`,
      chips: [
        { id: 'ireland', label: "🇮🇪 I'm based in Ireland" },
        { id: 'abroad', label: "✈️ I'm Irish, living abroad" },
        { id: 'anonymous', label: "👤 Keep it anonymous" },
      ],
      stateUpdates: { 
        stage: STAGES.PERSONAL_DETAILS,
        selectTopic: 'general',
      },
    };
  }

  // Default: Show the multi-select again
  return getInitialSelectionResponse(state);
}

/**
 * Get the FOCUS_SELECTION response
 * 
 * After selecting multiple topics, ask which one to explore first.
 * Each option leads to a UNIQUE path (exploring that specific topic).
 */
function getFocusSelectionResponse(state) {
  const selectedTopicData = state.selectedTopics.map(id => getTopic(id));
  
  // Build chips from their selections - each is unique
  const focusChips = selectedTopicData.map(topic => ({
    id: `focus_${topic.id}`,
    label: `${topic.emoji} ${topic.title}`,
  }));

  // Add options that lead to different paths
  focusChips.push({ id: 'explore_all_briefly', label: '📋 Touch on all briefly' });
  focusChips.push({ id: 'skip_to_draft', label: '⚡ Skip to draft (use my selections)' });

  const topicList = selectedTopicData
    .map(t => `${t.emoji} ${t.title}`)
    .join(', ');

  return {
    content: `Great choices! You've selected: **${topicList}**

**Which would you like to explore first?**

I'll help you understand the issues and build your arguments. Each topic you explore will make your submission stronger.`,
    chips: focusChips,
    stateUpdates: { stage: STAGES.FOCUS_SELECTION },
  };
}

/**
 * Handle the FOCUS_SELECTION stage
 * 
 * User chooses which topic to focus on first.
 */
function handleFocusSelectionStage(input, state) {
  // Check for focus_[topicId] pattern
  const focusMatch = input.match(/focus[_\s]+(\w+)/);
  if (focusMatch) {
    const topicId = focusMatch[1];
    if (state.selectedTopics.includes(topicId)) {
      return getTopicExplorationResponse(topicId, state);
    }
  }

  // Check for topic keywords
  const topicMatch = matchTopicInput(input);
  if (topicMatch && state.selectedTopics.includes(topicMatch)) {
    return getTopicExplorationResponse(topicMatch, state);
  }

  // "Explore all briefly" - quick overview of all selected topics
  if (input.includes('explore_all') || input.includes('all briefly') || input.includes('touch on all')) {
    return getAllTopicsSummaryResponse(state);
  }

  // "Skip to draft" - go straight to personal details then draft
  if (input.includes('skip_to_draft') || input.includes('skip to draft') || input.includes('use my selections')) {
    return getPersonalDetailsResponse(state);
  }

  // Default: show focus selection again
  return getFocusSelectionResponse(state);
}

/**
 * Get a brief summary of all selected topics
 */
function getAllTopicsSummaryResponse(state) {
  const selectedTopicData = state.selectedTopics.map(id => getTopic(id));
  
  const summaries = selectedTopicData.map(topic => 
    `**${topic.emoji} ${topic.title}**\n${topic.coreAsk}`
  ).join('\n\n');

  return {
    content: `Here's a quick overview of your selected issues:

${summaries}

Your submission will call for action on all of these. Would you like to explore any topic in more detail, or proceed to generate your draft?`,
    chips: [
      ...selectedTopicData.slice(0, 3).map(t => ({
        id: `explore_${t.id}`,
        label: `${t.emoji} Explore ${t.title}`,
      })),
      { id: 'generate', label: '✍️ Generate my draft' },
    ],
    stateUpdates: { stage: STAGES.TOPIC_EXPLORATION },
  };
}

/**
 * Generate the topic selection message with all 6 topics
 * 
 * NOTE: This is now used as a fallback. The main entry point is
 * getInitialSelectionResponse() for multi-select. This function
 * is kept for compatibility and for adding additional topics.
 */
function getTopicSelectionResponse(state) {
  const selectedCount = state.selectedTopics?.length || 0;
  const selectionNote = selectedCount > 0 
    ? `\n\n✓ You've selected ${selectedCount} topic${selectedCount > 1 ? 's' : ''} so far.`
    : '';

  return {
    content: `Here are the main areas. **Pick 1-3 that matter to you** — you don't need to cover everything.

🐄 **Cattle Export** — Calves shipped across Europe at just 14 days old

🐷 **Pig Welfare** — 99% have tails docked despite EU ban; most in intensive confinement

🐔 **Hens & Chickens** — 1.5 million hens in cages; fast-growing breeds with health problems

🐑 **Sheep** — Tail docking without pain relief

🐟 **Fish Farming** — Overcrowding and handling standards

📋 **Enforcement** — Holding government to existing laws and commitments${selectionNote}

Which matters most to you?`,
    chips: [
      { id: 'cattle', label: '🐄 Cattle Export' },
      { id: 'pigs', label: '🐷 Pig Welfare' },
      { id: 'poultry', label: '🐔 Hens & Chickens' },
      { id: 'sheep', label: '🐑 Sheep' },
      { id: 'marine', label: '🐟 Fish Farming' },
      { id: 'general', label: '📋 Enforcement' },
      { id: 'skip_to_submission', label: '⚡ Skip — just submit quickly' },
    ],
    stateUpdates: { stage: STAGES.TOPIC_SELECTION },
  };
}

/**
 * Handle input during the TOPIC_SELECTION stage
 */
function handleTopicSelectionStage(input, state) {
  // Handle skip to submission
  if (input.includes('skip_to_submission') || input.includes('skip') && input.includes('submit')) {
    return {
      content: `Got it — let's keep this quick!`,
      chips: [
        { id: 'ireland', label: "🇮🇪 I'm based in Ireland" },
        { id: 'abroad', label: "✈️ I'm Irish, living abroad" },
        { id: 'anonymous', label: "👤 Keep it anonymous" },
      ],
      stateUpdates: { 
        stage: STAGES.PERSONAL_DETAILS,
        selectTopic: 'general',
      },
    };
  }

  // Check for topic selection
  const topicMatch = matchTopicInput(input);
  
  if (topicMatch) {
    const topic = getTopic(topicMatch);
    const alreadySelected = state.selectedTopics?.includes(topicMatch);

    if (alreadySelected) {
      return {
        content: `You've already selected **${topic.title}**. Would you like to explore it now, or choose a different topic?`,
        chips: [
          { id: `explore_${topicMatch}`, label: `${topic.emoji} Explore ${topic.title}` },
          { id: 'different', label: 'Choose a different topic' },
          ...(state.selectedTopics.length >= 1 ? [{ id: 'continue', label: "Continue with my selections" }] : []),
          { id: 'skip_to_submission', label: '⚡ Skip — just submit' },
        ],
        stateUpdates: {},
      };
    }

    // Add the topic and ask what to do next
    return {
      content: `Great choice! **${topic.emoji} ${topic.title}** is an important issue.

${topic.summary}

What would you like to do?`,
      chips: [
        { id: `explore_${topicMatch}`, label: `🔍 Explore ${topic.title} in detail` },
        { id: 'add_more', label: '➕ Add another topic' },
        { id: 'generate', label: '✍️ Generate my draft now' },
      ],
      stateUpdates: { 
        selectTopic: topicMatch,
      },
    };
  }

  // "Add another topic" or "different"
  if (input.includes('add') || input.includes('another') || input.includes('different')) {
    return getTopicSelectionResponse(state);
  }

  // "Continue" or "Let's continue" or "explore"
  if (input.includes('continue') || input.includes("let's") || input.includes('explore')) {
    if (!state.selectedTopics || state.selectedTopics.length === 0) {
      return {
        content: `You haven't selected any topics yet. Please choose at least one topic to focus on, or skip straight to a quick submission.`,
        chips: [
          { id: 'cattle', label: '🐄 Cattle Export' },
          { id: 'pigs', label: '🐷 Pig Welfare' },
          { id: 'poultry', label: '🐔 Poultry Welfare' },
          { id: 'skip_to_submission', label: '⚡ Skip — quick submission' },
        ],
        stateUpdates: {},
      };
    }

    // If multiple topics, ask which to focus on
    if (state.selectedTopics.length > 1) {
      return getFocusSelectionResponse(state);
    }

    // Start exploring the first topic
    const firstTopic = state.selectedTopics[0];
    return getTopicExplorationResponse(firstTopic, state);
  }

  // Default: This is free-text - let Claude handle it
  return {
    ...getTopicSelectionResponse(state),
    isFreeText: true,
    originalInput: input,
  };
}

/**
 * Generate topic exploration response
 * 
 * Each button leads to a UNIQUE path:
 * - Argument chips → detailed exploration of that specific argument
 * - Counterarguments → shows opponent views
 * - Economics → shows economic viability
 * - Next topic → moves to next selected topic
 * - Generate draft → skips ahead to personal details
 */
function getTopicExplorationResponse(topicId, state) {
  const topic = getTopic(topicId);
  if (!topic) {
    return getTopicSelectionResponse(state);
  }

  // Build unique argument chips with topic prefix to ensure uniqueness
  const argumentChips = topic.arguments.map(arg => ({
    id: `${topicId}_${arg.id}`,
    label: arg.label,
  }));

  // Determine navigation options based on state
  const hasMoreTopics = state.selectedTopics && 
    state.selectedTopics.indexOf(topicId) < state.selectedTopics.length - 1;

  const navChips = [];
  if (hasMoreTopics) {
    const nextTopicIndex = state.selectedTopics.indexOf(topicId) + 1;
    const nextTopicId = state.selectedTopics[nextTopicIndex];
    const nextTopic = getTopic(nextTopicId);
    if (nextTopic) {
      navChips.push({ 
        id: `next_to_${nextTopicId}`, 
        label: `➡️ Next: ${nextTopic.emoji} ${nextTopic.title}` 
      });
    }
  }
  navChips.push({ id: 'generate_draft_now', label: '✍️ Generate my draft' });

  return {
    content: `Let's explore **${topic.emoji} ${topic.title}**.

${topic.summary}

**What we're asking for:** ${topic.coreAsk}

What aspects interest you most?`,
    chips: [
      ...argumentChips,
      { id: `${topicId}_counterarguments`, label: '⚖️ What do opponents say?' },
      { id: `${topicId}_economics`, label: '💰 Is this economically viable?' },
      ...navChips,
    ],
    stateUpdates: { 
      stage: STAGES.TOPIC_EXPLORATION,
      setCurrentTopic: topicId,
    },
  };
}

/**
 * Handle input during the TOPIC_EXPLORATION stage
 */
function handleTopicExplorationStage(input, state) {
  const topic = getTopic(state.currentTopic);
  if (!topic) {
    return getTopicSelectionResponse(state);
  }

  // Check for "next_to_[topicId]" pattern - navigate to specific topic
  const nextToMatch = input.match(/next_to_(\w+)/);
  if (nextToMatch) {
    const nextTopicId = nextToMatch[1];
    if (state.selectedTopics?.includes(nextTopicId)) {
      return getTopicExplorationResponse(nextTopicId, state);
    }
  }

  // Check for "generate_draft_now" - skip to personal details
  if (input.includes('generate_draft_now') || input.includes('generate my draft')) {
    return getPersonalDetailsResponse(state);
  }

  // Check for "[topicId]_[argumentId]" pattern
  const topicArgMatch = input.match(/(\w+)_(\w+)/);
  if (topicArgMatch) {
    const argId = topicArgMatch[2];
    
    // Check for counterarguments
    if (argId === 'counterarguments' || input.includes('counterarguments')) {
      const counterargs = topic.counterarguments;
      if (counterargs && counterargs.length > 0) {
        const formatted = counterargs.map(ca => 
          `**"${ca.label}"**\n*Argument:* ${ca.argument}\n*Response:* ${ca.response}`
        ).join('\n\n');

        return {
          content: `Fair question - it's important to understand all sides. Here are the main counterarguments for ${topic.title}:

${formatted}

Understanding these helps make your submission more robust. What would you like to explore next?`,
          chips: [
            ...topic.arguments.slice(0, 2).map(a => ({ 
              id: `${topic.id}_${a.id}`, 
              label: a.label 
            })),
            { id: `${topic.id}_economics`, label: '💰 Economic viability' },
            { id: 'generate_draft_now', label: '✍️ Generate my draft' },
          ],
          stateUpdates: {},
        };
      }
    }

    // Check for economics
    if (argId === 'economics' || input.includes('economics') || input.includes('economic')) {
      const econ = topic.economicViability;
      return {
        content: `Let's look at the economics of ${topic.title}:

${econ.summary}

**Key points:**
${econ.details.map(d => `• ${d}`).join('\n')}

**Bottom line:** ${econ.keyTakeaway}

What else would you like to explore?`,
        chips: [
          ...topic.arguments.slice(0, 2).map(a => ({ 
            id: `${topic.id}_${a.id}`, 
            label: a.label 
          })),
          { id: 'generate_draft_now', label: '✍️ Generate my draft' },
        ],
        stateUpdates: {},
      };
    }

    // Check for argument selection
    const argument = topic.arguments.find(arg => 
      arg.id === argId || argId.includes(arg.id)
    );
    if (argument) {
      return getArgumentDetailResponse(topic, argument, state);
    }
  }

  // Check for argument by label
  const argumentByLabel = topic.arguments.find(arg => 
    input.toLowerCase().includes(arg.label.toLowerCase())
  );
  if (argumentByLabel) {
    return getArgumentDetailResponse(topic, argumentByLabel, state);
  }

  // "Include this" or "Add this"
  if (input.includes('include') || input.includes('add this')) {
    return {
      content: `Which point would you like to include in your submission?`,
      chips: topic.arguments.map(arg => ({
        id: `include_${topic.id}_${arg.id}`,
        label: `✓ ${arg.label}`,
      })),
      stateUpdates: {},
    };
  }

  // Check for include_[topicId]_[argumentId] pattern
  const includeMatch = input.match(/include[_\s]+(?:(\w+)[_\s]+)?(\w+)/);
  if (includeMatch) {
    const argId = includeMatch[2];
    const arg = topic.arguments.find(a => a.id === argId || a.id.includes(argId));
    if (arg) {
      // Determine next actions
      const hasMoreTopics = state.selectedTopics && 
        state.selectedTopics.indexOf(state.currentTopic) < state.selectedTopics.length - 1;
      
      const navChips = [];
      if (hasMoreTopics) {
        const nextTopicIndex = state.selectedTopics.indexOf(state.currentTopic) + 1;
        const nextTopicId = state.selectedTopics[nextTopicIndex];
        const nextTopic = getTopic(nextTopicId);
        if (nextTopic) {
          navChips.push({ 
            id: `next_to_${nextTopicId}`, 
            label: `➡️ Next: ${nextTopic.emoji} ${nextTopic.title}` 
          });
        }
      }

      return {
        content: `✓ Added **"${arg.label}"** to your submission!

**Policy ask:** ${arg.policyAsk}

What else would you like to explore?`,
        chips: [
          ...topic.arguments.filter(a => a.id !== arg.id).slice(0, 2).map(a => ({
            id: `${topic.id}_${a.id}`,
            label: a.label,
          })),
          { id: `${topic.id}_counterarguments`, label: '⚖️ Counterarguments' },
          ...navChips,
          { id: 'generate_draft_now', label: '✍️ Generate my draft' },
        ],
        stateUpdates: {
          selectArgument: { topicId: topic.id, argumentId: arg.id },
        },
      };
    }
  }

  // "What do opponents say?" / Counterarguments (fallback)
  if (input.includes('opponent') || input.includes('counter') || input.includes('against')) {
    const counterargs = topic.counterarguments;
    if (counterargs && counterargs.length > 0) {
      const formatted = counterargs.map(ca => 
        `**"${ca.label}"**\n*Argument:* ${ca.argument}\n*Response:* ${ca.response}`
      ).join('\n\n');

      return {
        content: `Fair question - it's important to understand all sides. Here are the main counterarguments for ${topic.title}:

${formatted}

Understanding these helps make your submission more robust.`,
        chips: [
          ...topic.arguments.slice(0, 2).map(a => ({ 
            id: `${topic.id}_${a.id}`, 
            label: a.label 
          })),
          { id: `${topic.id}_economics`, label: '💰 Economic viability' },
          { id: 'generate_draft_now', label: '✍️ Generate my draft' },
        ],
        stateUpdates: {},
      };
    }
  }

  // "Is this economically viable?" / Economics (fallback)
  if (input.includes('viable') || input.includes('cost')) {
    const econ = topic.economicViability;
    return {
      content: `Let's look at the economics of ${topic.title}:

${econ.summary}

**Key points:**
${econ.details.map(d => `• ${d}`).join('\n')}

**Bottom line:** ${econ.keyTakeaway}`,
      chips: [
        ...topic.arguments.slice(0, 2).map(a => ({ 
          id: `${topic.id}_${a.id}`, 
          label: a.label 
        })),
        { id: 'generate_draft_now', label: '✍️ Generate my draft' },
      ],
      stateUpdates: {},
    };
  }

  // "Next topic" (fallback)
  if (input.includes('next topic') || input.includes('next_topic')) {
    const currentIndex = state.selectedTopics?.indexOf(state.currentTopic) || 0;
    const nextIndex = currentIndex + 1;
    
    if (nextIndex < (state.selectedTopics?.length || 0)) {
      const nextTopicId = state.selectedTopics[nextIndex];
      return getTopicExplorationResponse(nextTopicId, state);
    } else {
      return getPersonalDetailsResponse(state);
    }
  }

  // "Generate my draft" / "Ready" (fallback)
  if (input.includes('generate') || input.includes('draft') || input.includes('ready')) {
    return getPersonalDetailsResponse(state);
  }

  // "Back to topics"
  if (input.includes('back') && input.includes('topic')) {
    return getTopicSelectionResponse(state);
  }

  // "Tell me more"
  if (input.includes('tell me more') || input.includes('more detail')) {
    return {
      content: `What specifically would you like to know more about?`,
      chips: topic.arguments.map(a => ({ 
        id: `${topic.id}_${a.id}`, 
        label: a.label 
      })),
      stateUpdates: {},
    };
  }

  // Default: show topic exploration options again
  return {
    content: `What aspect of **${topic.title}** would you like to explore?`,
    chips: [
      ...topic.arguments.slice(0, 3).map(a => ({ 
        id: `${topic.id}_${a.id}`, 
        label: a.label 
      })),
      { id: 'generate_draft_now', label: '✍️ Generate my draft' },
    ],
    stateUpdates: {},
    isFreeText: true,
    originalInput: input,
  };
}

/**
 * Generate argument detail response
 * 
 * Each button leads to a UNIQUE path with topic+argument prefixes
 */
function getArgumentDetailResponse(topic, argument, state) {
  const evidenceList = argument.evidence.map(e => `• ${e}`).join('\n');

  // Build navigation options
  const hasMoreTopics = state.selectedTopics && 
    state.selectedTopics.indexOf(topic.id) < state.selectedTopics.length - 1;
  
  const navChips = [];
  if (hasMoreTopics) {
    const nextTopicIndex = state.selectedTopics.indexOf(topic.id) + 1;
    const nextTopicId = state.selectedTopics[nextTopicIndex];
    const nextTopic = getTopic(nextTopicId);
    if (nextTopic) {
      navChips.push({ 
        id: `next_to_${nextTopicId}`, 
        label: `➡️ Next topic: ${nextTopic.emoji}` 
      });
    }
  }

  return {
    content: `**${argument.label}**

${argument.detail}

**Evidence:**
${evidenceList}

**Policy ask:** ${argument.policyAsk}

Would you like to include this in your submission?`,
    chips: [
      { id: `include_${topic.id}_${argument.id}`, label: '✓ Include this point' },
      { id: `skip_${topic.id}_${argument.id}`, label: '⏭️ Skip this point' },
      { id: `${topic.id}_counterarguments`, label: '⚖️ Counterarguments' },
      ...navChips,
      { id: 'generate_draft_now', label: '✍️ Generate my draft' },
    ],
    stateUpdates: {},
  };
}

/**
 * Generate personal details collection response
 * 
 * Framed to make sharing details feel natural and beneficial,
 * not intrusive. Emphasises that personal submissions carry more weight.
 */
function getPersonalDetailsResponse(state) {
  const argCount = Object.values(state.selectedArguments || {})
    .reduce((sum, args) => sum + args.length, 0);

  return {
    content: `Great — you're nearly done!

${argCount > 0 ? `You've selected **${argCount} points** for your submission.` : ''}

**One quick thing:** Personal submissions carry more weight than anonymous ones. Sharing a bit about yourself makes your voice harder to dismiss.

This is optional, but helpful:`,
    chips: [
      { id: 'ireland', label: "I'm based in Ireland" },
      { id: 'abroad', label: "I'm Irish, living abroad" },
      { id: 'consumer', label: "I'm an ordinary person who cares" },
      { id: 'agriculture', label: 'I work in farming/agriculture' },
      { id: 'veterinary', label: 'I work in animal care' },
      { id: 'skip_details', label: 'Skip — keep it anonymous' },
    ],
    stateUpdates: { stage: STAGES.PERSONAL_DETAILS },
  };
}

/**
 * Handle input during the PERSONAL_DETAILS stage
 */
function handlePersonalDetailsStage(input, state) {
  // Location selections
  if (input.includes('ireland') && !input.includes('abroad')) {
    return {
      content: `Thanks! Are you connected to this issue in any particular way?`,
      chips: [
        { id: 'agriculture', label: 'I work in agriculture/farming' },
        { id: 'veterinary', label: 'I work in veterinary care' },
        { id: 'consumer', label: "I'm a concerned consumer" },
        { id: 'welfare_org', label: 'I work with an animal welfare org' },
        { id: 'done_details', label: "That's all, generate my draft" },
      ],
      stateUpdates: {
        setPersonalDetails: { location: 'ireland_resident' },
      },
    };
  }

  if (input.includes('abroad') || input.includes('overseas')) {
    return {
      content: `That's great - showing that Irish people abroad care about this strengthens the message.

Are you connected to this issue in any particular way?`,
      chips: [
        { id: 'consumer', label: "I'm a concerned citizen" },
        { id: 'welfare_org', label: 'I work with an animal welfare org' },
        { id: 'done_details', label: "That's all, generate my draft" },
      ],
      stateUpdates: {
        setPersonalDetails: { location: 'irish_abroad' },
      },
    };
  }

  // Connection selections
  if (input.includes('agriculture') || input.includes('farming') || input.includes('farmer')) {
    return {
      content: `Your perspective from within agriculture is valuable. Would you like to add a brief detail about your work? This can add credibility to your submission.

For example: "I've worked on dairy farms for 20 years"

(Type your response or skip)`,
      chips: [
        { id: 'done_details', label: 'Skip - generate my draft' },
      ],
      stateUpdates: {
        setPersonalDetails: { connection: 'agriculture' },
      },
    };
  }

  if (input.includes('veterinary') || input.includes('vet')) {
    return {
      content: `Your veterinary perspective carries significant weight. Would you like to add a brief detail?

For example: "I'm a veterinary nurse in Cork"

(Type your response or skip)`,
      chips: [
        { id: 'done_details', label: 'Skip - generate my draft' },
      ],
      stateUpdates: {
        setPersonalDetails: { connection: 'veterinary' },
      },
    };
  }

  if (input.includes('consumer') || input.includes('concerned')) {
    return {
      content: `Perfect - consumer voices are important in this consultation.`,
      chips: [
        { id: 'done_details', label: 'Generate my draft' },
      ],
      stateUpdates: {
        setPersonalDetails: { connection: 'consumer' },
        stage: STAGES.DRAFT_GENERATION,
      },
    };
  }

  if (input.includes('welfare') || input.includes('org')) {
    return {
      content: `Thanks for your advocacy work. Would you like to mention the organisation?

(Type the name or skip)`,
      chips: [
        { id: 'done_details', label: 'Skip - generate my draft' },
      ],
      stateUpdates: {
        setPersonalDetails: { connection: 'animal_welfare_org' },
      },
    };
  }

  // Skip or Generate - this triggers actual draft generation
  if (input.includes('skip') || input.includes('done') || input.includes('generate')) {
    return {
      content: `No problem! I'll generate your draft now.

Preparing your personalised submission...`,
      chips: [],
      stateUpdates: { stage: STAGES.DRAFT_GENERATION },
      requiresApi: true,
      apiAction: 'generate_draft',
    };
  }

  // Free text - likely a detail they're adding (longer non-question text)
  if (input.length > 10 && !input.includes('?')) {
    return {
      content: `Got it, I'll include that context. Ready to generate your draft!`,
      chips: [
        { id: 'done_details', label: 'Generate my draft' },
      ],
      stateUpdates: {
        setPersonalDetails: { connectionDetail: input },
      },
    };
  }

  // Default: This could be a question or comment - let Claude interpret it
  return {
    ...getPersonalDetailsResponse(state),
    isFreeText: true,
    originalInput: input,
  };
}

/**
 * Handle DRAFT_GENERATION stage
 */
function handleDraftGenerationStage(input, state) {
  // This stage is mainly handled by the Claude API
  // Return a placeholder that signals to call the API
  return {
    content: `Generating your personalised submission...`,
    chips: [],
    stateUpdates: { stage: STAGES.DRAFT_REVIEW },
    requiresApi: true,
    apiAction: 'generate_draft',
  };
}

/**
 * Handle DRAFT_REVIEW stage
 */
function handleDraftReviewStage(input, state) {
  // Modification requests
  if (input.includes('shorter')) {
    return {
      content: `Making it shorter...`,
      chips: [],
      stateUpdates: {},
      requiresApi: true,
      apiAction: 'modify_draft',
      apiParams: { modification: 'Condense this to about 300 words while keeping the main points' },
    };
  }

  if (input.includes('formal')) {
    return {
      content: `Making it more formal...`,
      chips: [],
      stateUpdates: {},
      requiresApi: true,
      apiAction: 'modify_draft',
      apiParams: { modification: 'Use more formal, professional language throughout' },
    };
  }

  if (input.includes('personal')) {
    return {
      content: `Making it more personal...`,
      chips: [],
      stateUpdates: {},
      requiresApi: true,
      apiAction: 'modify_draft',
      apiParams: { modification: 'Add more personal feeling and emotional connection' },
    };
  }

  if (input.includes('stronger')) {
    return {
      content: `Making it stronger...`,
      chips: [],
      stateUpdates: {},
      requiresApi: true,
      apiAction: 'modify_draft',
      apiParams: { modification: 'Make the language more assertive and urgent' },
    };
  }

  if (input.includes('evidence')) {
    return {
      content: `Adding more evidence...`,
      chips: [],
      stateUpdates: {},
      requiresApi: true,
      apiAction: 'modify_draft',
      apiParams: { modification: 'Include more specific facts and statistics from the arguments' },
    };
  }

  if (input.includes('regenerate')) {
    return {
      content: `Regenerating from scratch...`,
      chips: [],
      stateUpdates: {},
      requiresApi: true,
      apiAction: 'generate_draft',
    };
  }

  if (input.includes('happy') || input.includes('done') || input.includes('good')) {
    return {
      content: `Great! Here's how to submit:

1. Click **"Copy to clipboard"** to copy your submission
2. Click **"Open Gmail"** to start a new email to the consultation
3. Paste your submission and send!

Don't forget to also fill in the official response form (optional but recommended).

Thank you for taking action for animal welfare! 🐾`,
      chips: [
        { id: 'copy', label: '📋 Copy to clipboard' },
        { id: 'gmail', label: '✉️ Open Gmail' },
        { id: 'form', label: '📝 Response form' },
        { id: 'add_topics', label: 'Add more topics' },
      ],
      stateUpdates: {},
    };
  }

  // Default: show review options
  return {
    content: `How does your draft look? You can refine it or send as-is.`,
    chips: [
      { id: 'shorter', label: 'Make it shorter' },
      { id: 'formal', label: 'Make it more formal' },
      { id: 'personal', label: 'Make it more personal' },
      { id: 'stronger', label: 'Make it stronger' },
      { id: 'happy', label: "I'm happy with this" },
    ],
    stateUpdates: {},
  };
}

/**
 * Match user input to a topic ID
 */
function matchTopicInput(input) {
  const topicKeywords = {
    cattle: ['cattle', 'cow', 'calf', 'calves', 'beef', 'export', 'live export'],
    pigs: ['pig', 'pork', 'sow', 'swine', 'bacon', 'ham'],
    poultry: ['poultry', 'chicken', 'hen', 'egg', 'broiler', 'bird', 'turkey'],
    sheep: ['sheep', 'lamb', 'wool', 'ovine'],
    marine: ['marine', 'fish', 'salmon', 'aquaculture', 'sea'],
    general: ['general', 'government', 'accountability', 'compliance', 'public'],
  };

  for (const [topicId, keywords] of Object.entries(topicKeywords)) {
    if (keywords.some(kw => input.includes(kw))) {
      return topicId;
    }
  }

  return null;
}

export default {
  getOpeningMessage,
  processInput,
};

