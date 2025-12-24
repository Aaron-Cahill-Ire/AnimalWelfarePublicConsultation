import { useState, useCallback } from 'react';
import { generateDraft, modifyDraft, interpretFreeText } from '../services/draftGenerator';

/**
 * useClaude - React hook for Claude API interactions
 * 
 * This hook provides:
 * - Loading state management during API calls
 * - Error handling with user-friendly messages
 * - Methods for generating and modifying drafts
 * - Method for interpreting free-text input
 * 
 * Usage:
 * const { isGenerating, error, generateSubmissionDraft, modifySubmissionDraft } = useClaude();
 */
export function useClaude() {
  // Is an API call in progress?
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Error message from last failed call
  const [error, setError] = useState(null);
  
  // The current draft (stored here for easy access)
  const [currentDraft, setCurrentDraft] = useState(null);

  /**
   * Clear any error state
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  /**
   * Generate a new submission draft
   * 
   * @param {Object} submissionState - The full submission state
   * @returns {Promise<string|null>} The generated draft or null on error
   */
  const generateSubmissionDraft = useCallback(async (submissionState) => {
    setIsGenerating(true);
    setError(null);
    
    try {
      const draft = await generateDraft(submissionState);
      setCurrentDraft(draft);
      return draft;
    } catch (err) {
      const errorMessage = err.message || 'Failed to generate draft. Please try again.';
      setError(errorMessage);
      console.error('Draft generation error:', err);
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  /**
   * Modify the current draft
   * 
   * @param {string} modification - Description of what to change
   * @returns {Promise<string|null>} The modified draft or null on error
   */
  const modifySubmissionDraft = useCallback(async (modification) => {
    if (!currentDraft) {
      setError('No draft to modify. Please generate a draft first.');
      return null;
    }
    
    setIsGenerating(true);
    setError(null);
    
    try {
      const modifiedDraft = await modifyDraft(currentDraft, modification);
      setCurrentDraft(modifiedDraft);
      return modifiedDraft;
    } catch (err) {
      const errorMessage = err.message || 'Failed to modify draft. Please try again.';
      setError(errorMessage);
      console.error('Draft modification error:', err);
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, [currentDraft]);

  /**
   * Interpret free-text input from the user
   * 
   * @param {string} userMessage - What the user typed
   * @param {Object} context - Current conversation context
   * @returns {Promise<string|null>} Claude's response or null on error
   */
  const interpretUserMessage = useCallback(async (userMessage, context) => {
    setIsGenerating(true);
    setError(null);
    
    try {
      const response = await interpretFreeText(userMessage, context);
      return response;
    } catch (err) {
      const errorMessage = err.message || 'Failed to process message. Please try again.';
      setError(errorMessage);
      console.error('Interpretation error:', err);
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  /**
   * Reset the draft state
   */
  const resetDraft = useCallback(() => {
    setCurrentDraft(null);
  }, []);

  return {
    // State
    isGenerating,
    error,
    currentDraft,
    
    // Actions
    generateSubmissionDraft,
    modifySubmissionDraft,
    interpretUserMessage,
    clearError,
    resetDraft,
    
    // Direct setter for draft (useful for external updates)
    setCurrentDraft,
  };
}

export default useClaude;


