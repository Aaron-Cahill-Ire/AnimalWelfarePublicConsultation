import React, { useEffect, useCallback, useState, useRef, useMemo } from 'react';
import ChatContainer from './ChatContainer';
import DraftModal from './DraftModal';
import { useChat } from '../hooks/useChat';
import { useSubmissionState, STAGES } from '../hooks/useSubmissionState';
import { useClaude } from '../hooks/useClaude';
import chatEngine from '../services/chatEngine';

/**
 * App - Root Component
 * 
 * This is the main application component that:
 * 1. Manages the conversation via useChat hook
 * 2. Tracks submission progress via useSubmissionState hook
 * 3. Uses chatEngine to process input and generate responses
 * 4. Uses Claude API for draft generation and free-text interpretation
 * 5. Coordinates the entire conversation flow
 * 6. Manages multi-select state for initial topic selection
 */
function App() {
  // Chat state: messages and typing indicator
  const chat = useChat([]);
  
  // Submission state: topics, arguments, personal details, stage
  const submission = useSubmissionState();
  
  // Claude API integration
  const claude = useClaude();
  
  // Modal visibility state
  const [showDraftModal, setShowDraftModal] = useState(false);

  // Ref to ensure initialization only happens once (prevents React StrictMode double-mount)
  const initializedRef = useRef(false);

  // Multi-select state for INITIAL_SELECTION stage
  // We track temporary selections here until user confirms
  const [tempSelectedTopics, setTempSelectedTopics] = useState([]);

  /**
   * Initialize the conversation on first load
   * 
   * Uses a ref to prevent the opening message from being added twice
   * due to React 18's StrictMode double-invoking effects in development.
   */
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const opening = chatEngine.getOpeningMessage();
    chat.addAssistantMessage(opening.content, opening.chips);
  }, []);

  /**
   * Apply state updates from chatEngine response
   */
  const applyStateUpdates = useCallback((updates) => {
    if (!updates) return;

    if (updates.stage) {
      submission.setStage(updates.stage);
      // Reset temp selections when entering INITIAL_SELECTION
      if (updates.stage === STAGES.INITIAL_SELECTION) {
        setTempSelectedTopics([]);
      }
    }
    if (updates.selectTopic) {
      submission.selectTopic(updates.selectTopic);
    }
    if (updates.deselectTopic) {
      submission.deselectTopic(updates.deselectTopic);
    }
    if (updates.selectArgument) {
      const { topicId, argumentId } = updates.selectArgument;
      submission.selectArgument(topicId, argumentId);
    }
    if (updates.setCurrentTopic) {
      submission.setCurrentTopic(updates.setCurrentTopic);
    }
    if (updates.setPersonalDetails) {
      submission.setPersonalDetails(updates.setPersonalDetails);
    }
    if (updates.addNote) {
      submission.addNote(updates.addNote);
    }
  }, [submission]);

  /**
   * Handle toggling a topic in multi-select mode
   */
  const handleMultiSelectToggle = useCallback((topicId) => {
    setTempSelectedTopics(prev => {
      if (prev.includes(topicId)) {
        return prev.filter(id => id !== topicId);
      } else {
        return [...prev, topicId];
      }
    });
  }, []);

  /**
   * Handle confirming multi-select choices
   */
  const handleMultiSelectConfirm = useCallback(async () => {
    // Apply all selected topics to the submission state
    tempSelectedTopics.forEach(topicId => {
      submission.selectTopic(topicId);
    });

    // Add user message showing what they selected
    const topicLabels = tempSelectedTopics.map(id => {
      const topics = { 
        cattle: '🐄 Cattle Export', 
        pigs: '🐷 Pig Welfare', 
        poultry: '🐔 Hens & Chickens',
        sheep: '🐑 Sheep Welfare',
        marine: '🐟 Fish Farming',
        general: '📋 Enforcement'
      };
      return topics[id] || id;
    });
    chat.addUserMessage(`Selected: ${topicLabels.join(', ')}`);

    // Build state for chatEngine (include the newly selected topics)
    const currentState = {
      currentStage: STAGES.INITIAL_SELECTION,
      currentTopic: submission.currentTopic,
      selectedTopics: tempSelectedTopics,
      selectedArguments: submission.selectedArguments,
      personalDetails: submission.personalDetails,
      freeformNotes: submission.freeformNotes,
      hasMoreTopics: submission.hasMoreTopics,
    };

    // Process through chatEngine
    const result = chatEngine.processInput('confirm_selections', currentState);
    
    // Apply state updates (this will set the stage to FOCUS_SELECTION or TOPIC_EXPLORATION)
    applyStateUpdates(result.stateUpdates);

    // Clear temp selections
    setTempSelectedTopics([]);

    // Add bot response
    await chat.addAssistantMessageWithDelay(result.content, result.chips, 800);
  }, [tempSelectedTopics, submission, chat, applyStateUpdates]);

  /**
   * Handle "skip to submission" from multi-select
   */
  const handleSkipToSubmission = useCallback(async () => {
    chat.addUserMessage("Skip — I just want to submit quickly");

    // Select 'general' topic if nothing selected
    if (tempSelectedTopics.length === 0) {
      submission.selectTopic('general');
    } else {
      tempSelectedTopics.forEach(topicId => {
        submission.selectTopic(topicId);
      });
    }

    // Move to personal details
    submission.setStage(STAGES.PERSONAL_DETAILS);
    setTempSelectedTopics([]);

    await chat.addAssistantMessageWithDelay(
      `Got it — let's keep this quick!\n\nI'll help you submit a message supporting better animal welfare standards. Just a couple of quick questions:`,
      [
        { id: 'ireland', label: "🇮🇪 I'm based in Ireland" },
        { id: 'abroad', label: "✈️ I'm Irish, living abroad" },
        { id: 'anonymous', label: "👤 Keep it anonymous" },
      ],
      800
    );
  }, [tempSelectedTopics, submission, chat]);

  /**
   * Build the multi-select state object for the UI
   * Only active during INITIAL_SELECTION stage
   */
  const multiSelectState = useMemo(() => {
    if (submission.currentStage !== STAGES.INITIAL_SELECTION) {
      return null;
    }
    return {
      isActive: true,
      selectedIds: tempSelectedTopics,
      onToggle: handleMultiSelectToggle,
      onConfirm: handleMultiSelectConfirm,
      onSkipToSubmission: handleSkipToSubmission,
      confirmLabel: tempSelectedTopics.length > 0 
        ? `Continue with ${tempSelectedTopics.length} selection${tempSelectedTopics.length > 1 ? 's' : ''}`
        : 'Continue with my selections',
      minSelections: 1,
    };
  }, [
    submission.currentStage, 
    tempSelectedTopics, 
    handleMultiSelectToggle, 
    handleMultiSelectConfirm,
    handleSkipToSubmission,
  ]);

  /**
   * Handle sending a message (from text input or chip click)
   * 
   * When the user types free-text that the chatEngine doesn't recognize,
   * we route it to Claude for intelligent interpretation and response.
   */
  const handleSendMessage = useCallback(async (content) => {
    if (!content.trim()) return;

    // Add user message to chat
    chat.addUserMessage(content);

    // Get current state for chatEngine
    const currentState = {
      currentStage: submission.currentStage,
      currentTopic: submission.currentTopic,
      selectedTopics: submission.selectedTopics,
      selectedArguments: submission.selectedArguments,
      personalDetails: submission.personalDetails,
      freeformNotes: submission.freeformNotes,
      hasMoreTopics: submission.hasMoreTopics,
    };

    // Process input through chatEngine
    const result = chatEngine.processInput(content, currentState);

    // Apply state updates
    applyStateUpdates(result.stateUpdates);

    // Handle API actions
    if (result.requiresApi) {
      if (result.apiAction === 'generate_draft') {
        await handleGenerateDraft();
        return;
      }
      if (result.apiAction === 'modify_draft') {
        await handleModifyDraft(result.apiParams.modification);
        return;
      }
    }

    // If this is free-text that the chatEngine didn't understand,
    // use Claude to interpret and respond intelligently
    if (result.isFreeText) {
      await handleFreeTextInput(content, result.chips, currentState);
      return;
    }

    // Add bot response with typing delay
    await chat.addAssistantMessageWithDelay(
      result.content,
      result.chips,
      800
    );
  }, [chat, submission, applyStateUpdates]);

  /**
   * Generate draft submission using Claude API
   */
  const handleGenerateDraft = useCallback(async () => {
    chat.startTyping();
    
    // Add generating message
    await chat.addAssistantMessageWithDelay(
      "✨ Generating your personalised submission... This may take a moment.",
      [],
      500
    );

    try {
      // Call Claude API to generate draft
      const draft = await claude.generateSubmissionDraft(submission.state);
      
      if (draft) {
        // Update stage
        submission.setStage(STAGES.DRAFT_REVIEW);
        
        // Show the draft modal
        setShowDraftModal(true);
        
        // Add success message to chat
        chat.addAssistantMessage(
          "Your draft is ready! I've opened it in a panel where you can review and refine it.\n\nWhen you're happy with it, you can copy it to your clipboard and open Gmail to send.",
          [
            { id: 'view_draft', label: '📝 View draft' },
            { id: 'regenerate', label: '🔄 Regenerate' },
          ]
        );
      } else {
        // Handle error
        chat.addAssistantMessage(
          "I had trouble generating your draft. " + (claude.error || "Please try again."),
          [
            { id: 'retry_generate', label: 'Try again' },
            { id: 'back_topics', label: 'Go back to topics' },
          ]
        );
      }
    } catch (error) {
      console.error('Draft generation error:', error);
      chat.addAssistantMessage(
        "Something went wrong while generating your draft. Please try again.",
        [
          { id: 'retry_generate', label: 'Try again' },
          { id: 'back_topics', label: 'Go back to topics' },
        ]
      );
    } finally {
      chat.stopTyping();
    }
  }, [chat, claude, submission]);

  /**
   * Modify the current draft
   */
  const handleModifyDraft = useCallback(async (modification) => {
    const modifiedDraft = await claude.modifySubmissionDraft(modification);
    
    if (modifiedDraft) {
      // Draft modal will auto-update via claude.currentDraft
      chat.addAssistantMessage(
        "I've updated your draft. Take a look!",
        [
          { id: 'view_draft', label: '📝 View draft' },
          { id: 'happy', label: "I'm happy with this" },
        ]
      );
    } else {
      chat.addAssistantMessage(
        "I had trouble modifying your draft. " + (claude.error || "Please try again."),
        [
          { id: 'view_draft', label: 'View current draft' },
          { id: 'regenerate', label: 'Regenerate completely' },
        ]
      );
    }
  }, [chat, claude]);

  /**
   * Handle free-text input that the chatEngine didn't understand
   * 
   * This sends the user's message to Claude for intelligent interpretation.
   * Claude can answer questions, address concerns, or clarify based on
   * the current conversation context and the knowledge base.
   * 
   * @param {string} userMessage - What the user typed
   * @param {Array} fallbackChips - Chips to show after Claude's response
   * @param {Object} currentState - Current submission state for context
   */
  const handleFreeTextInput = useCallback(async (userMessage, fallbackChips, currentState) => {
    // Start typing indicator
    chat.startTyping();

    try {
      // Build context for Claude
      const context = {
        stage: currentState.currentStage,
        currentTopic: currentState.currentTopic,
        submissionState: {
          selectedTopics: currentState.selectedTopics,
          selectedArguments: currentState.selectedArguments,
        },
      };

      // Call Claude to interpret the message
      const claudeResponse = await claude.interpretUserMessage(userMessage, context);

      chat.stopTyping();

      if (claudeResponse) {
        // Add Claude's response with the contextual chips
        await chat.addAssistantMessageWithDelay(
          claudeResponse,
          fallbackChips,
          300  // Shorter delay since we've already been "typing"
        );
      } else {
        // Fallback if Claude fails - show a helpful message
        await chat.addAssistantMessageWithDelay(
          "I'm not sure I understood that. Could you try rephrasing, or select one of the options below?",
          fallbackChips,
          300
        );
      }
    } catch (error) {
      console.error('Free-text interpretation error:', error);
      chat.stopTyping();
      
      // Show error with fallback chips
      await chat.addAssistantMessageWithDelay(
        "I had trouble understanding that. Please try again or select an option below.",
        fallbackChips,
        300
      );
    }
  }, [chat, claude]);

  /**
   * Handle chip clicks that need special handling
   */
  const handleSpecialChips = useCallback((content) => {
    const normalizedContent = content.toLowerCase();
    
    // View draft chip
    if (normalizedContent.includes('view draft')) {
      setShowDraftModal(true);
      return true;
    }
    
    // Retry generate
    if (normalizedContent.includes('retry') || normalizedContent.includes('try again')) {
      handleGenerateDraft();
      return true;
    }
    
    return false;
  }, [handleGenerateDraft]);

  /**
   * Enhanced message handler that checks for special chips first
   */
  const handleMessage = useCallback(async (content) => {
    // Check for special chip handling first
    if (handleSpecialChips(content)) {
      // Add user message but don't process through chat engine
      chat.addUserMessage(content);
      return;
    }
    
    // Otherwise, use normal flow
    await handleSendMessage(content);
  }, [handleSpecialChips, handleSendMessage, chat]);

  return (
    <div className="flex flex-col h-screen bg-pattern">
      {/* Header - Designed to feel like a government service, not activism */}
      <header className="flex-shrink-0 bg-white border-b border-[var(--color-border)] shadow-sm">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <span className="text-2xl" role="img" aria-label="Ireland">
            🇮🇪
          </span>
          <div>
            <h1 className="text-lg font-bold text-[var(--color-primary-dark)]">
              Have Your Say
            </h1>
            <p className="text-xs text-[var(--color-text-muted)]">
              Animal Welfare Strategy 2026-2030 • Public Consultation
            </p>
          </div>
          
          {/* Progress indicator */}
          <div className="ml-auto text-xs text-[var(--color-text-muted)] hidden sm:block">
            {getStageLabel(submission.currentStage)}
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-hidden">
        <ChatContainer
          messages={chat.messages}
          isTyping={chat.isTyping || claude.isGenerating}
          onSendMessage={handleMessage}
          multiSelectState={multiSelectState}
        />
      </main>

      {/* Draft Modal */}
      {showDraftModal && claude.currentDraft && (
        <DraftModal
          draft={claude.currentDraft}
          isLoading={claude.isGenerating}
          onModify={(instruction) => {
            claude.modifySubmissionDraft(instruction);
          }}
          onClose={() => setShowDraftModal(false)}
        />
      )}
    </div>
  );
}

/**
 * Get a human-readable label for the current stage
 */
function getStageLabel(stage) {
  const labels = {
    [STAGES.OPENING]: '👋 Welcome',
    [STAGES.TOPIC_SELECTION]: '📋 Choosing topics',
    [STAGES.TOPIC_EXPLORATION]: '🔍 Exploring topics',
    [STAGES.PERSONAL_DETAILS]: '👤 Your details',
    [STAGES.DRAFT_GENERATION]: '✍️ Writing draft',
    [STAGES.DRAFT_REVIEW]: '📝 Review draft',
  };
  return labels[stage] || '';
}

export default App;
