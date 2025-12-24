import { useReducer, useCallback } from 'react';

/**
 * useSubmissionState - Manages the user's submission progress
 * 
 * This hook tracks:
 * - Which topics the user has selected (max 3)
 * - Which arguments they've chosen within each topic
 * - Their personal details (name, location, connection)
 * - Free-form notes from the conversation
 * - Current conversation stage
 * 
 * Uses useReducer for predictable state updates and easier debugging.
 */

// Possible conversation stages
export const STAGES = {
  OPENING: 'opening',
  INITIAL_SELECTION: 'initial_selection',    // NEW: Multi-select concerns
  FOCUS_SELECTION: 'focus_selection',        // NEW: Which to focus on first
  TOPIC_SELECTION: 'topic_selection',
  TOPIC_EXPLORATION: 'topic_exploration',
  PERSONAL_DETAILS: 'personal_details',
  DRAFT_GENERATION: 'draft_generation',
  DRAFT_REVIEW: 'draft_review',
};

// Action types for the reducer
const ACTIONS = {
  SELECT_TOPIC: 'SELECT_TOPIC',
  DESELECT_TOPIC: 'DESELECT_TOPIC',
  TOGGLE_TOPIC: 'TOGGLE_TOPIC',           // NEW: For multi-select toggle
  SET_TOPICS: 'SET_TOPICS',               // NEW: Set multiple topics at once
  SELECT_ARGUMENT: 'SELECT_ARGUMENT',
  DESELECT_ARGUMENT: 'DESELECT_ARGUMENT',
  SET_PERSONAL_DETAILS: 'SET_PERSONAL_DETAILS',
  ADD_NOTE: 'ADD_NOTE',
  SET_STAGE: 'SET_STAGE',
  SET_CURRENT_TOPIC: 'SET_CURRENT_TOPIC',
  RESET: 'RESET',
};

/**
 * Initial state for the submission
 */
const initialState = {
  // Topics the user wants to focus on (max 3)
  selectedTopics: [],
  
  // Arguments selected within each topic
  // Structure: { topicId: [argumentId, argumentId, ...] }
  selectedArguments: {},
  
  // User's personal details for the submission
  personalDetails: {
    name: null,
    location: null,           // 'ireland_resident' | 'irish_abroad' | 'other'
    locationDetail: null,     // Free text (e.g., "Dublin", "London")
    connection: null,         // 'agriculture' | 'veterinary' | 'consumer' | 'animal_welfare_org' | 'other'
    connectionDetail: null,   // Free text elaboration
  },
  
  // Free-form notes captured from conversation
  freeformNotes: [],
  
  // Current conversation stage
  currentStage: STAGES.OPENING,
  
  // Currently exploring topic (when in TOPIC_EXPLORATION stage)
  currentTopic: null,
  
  // Index of current topic being explored (for navigation)
  currentTopicIndex: 0,
};

/**
 * Reducer function - handles all state updates
 * 
 * Using a reducer pattern makes state updates predictable and
 * easier to debug. Each action describes what happened, and
 * the reducer determines how state should change.
 */
function submissionReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SELECT_TOPIC: {
      // Don't add if already selected or at max (3)
      if (state.selectedTopics.includes(action.payload) || 
          state.selectedTopics.length >= 3) {
        return state;
      }
      return {
        ...state,
        selectedTopics: [...state.selectedTopics, action.payload],
        // Initialize empty arguments array for this topic
        selectedArguments: {
          ...state.selectedArguments,
          [action.payload]: [],
        },
      };
    }

    case ACTIONS.DESELECT_TOPIC: {
      const newTopics = state.selectedTopics.filter(t => t !== action.payload);
      const { [action.payload]: removed, ...remainingArgs } = state.selectedArguments;
      return {
        ...state,
        selectedTopics: newTopics,
        selectedArguments: remainingArgs,
        // Reset current topic if it was the one deselected
        currentTopic: state.currentTopic === action.payload ? null : state.currentTopic,
      };
    }

    // NEW: Toggle a topic on/off (for multi-select mode)
    case ACTIONS.TOGGLE_TOPIC: {
      const topicId = action.payload;
      const isSelected = state.selectedTopics.includes(topicId);
      
      if (isSelected) {
        // Deselect it
        const newTopics = state.selectedTopics.filter(t => t !== topicId);
        const { [topicId]: removed, ...remainingArgs } = state.selectedArguments;
        return {
          ...state,
          selectedTopics: newTopics,
          selectedArguments: remainingArgs,
          currentTopic: state.currentTopic === topicId ? null : state.currentTopic,
        };
      } else {
        // Select it (no limit in multi-select mode)
        return {
          ...state,
          selectedTopics: [...state.selectedTopics, topicId],
          selectedArguments: {
            ...state.selectedArguments,
            [topicId]: [],
          },
        };
      }
    }

    // NEW: Set multiple topics at once
    case ACTIONS.SET_TOPICS: {
      const topicIds = action.payload;
      const newArguments = {};
      topicIds.forEach(id => {
        newArguments[id] = state.selectedArguments[id] || [];
      });
      return {
        ...state,
        selectedTopics: topicIds,
        selectedArguments: newArguments,
      };
    }

    case ACTIONS.SELECT_ARGUMENT: {
      const { topicId, argumentId } = action.payload;
      const currentArgs = state.selectedArguments[topicId] || [];
      
      // Don't add if already selected
      if (currentArgs.includes(argumentId)) {
        return state;
      }
      
      return {
        ...state,
        selectedArguments: {
          ...state.selectedArguments,
          [topicId]: [...currentArgs, argumentId],
        },
      };
    }

    case ACTIONS.DESELECT_ARGUMENT: {
      const { topicId, argumentId } = action.payload;
      const currentArgs = state.selectedArguments[topicId] || [];
      return {
        ...state,
        selectedArguments: {
          ...state.selectedArguments,
          [topicId]: currentArgs.filter(a => a !== argumentId),
        },
      };
    }

    case ACTIONS.SET_PERSONAL_DETAILS: {
      return {
        ...state,
        personalDetails: {
          ...state.personalDetails,
          ...action.payload,
        },
      };
    }

    case ACTIONS.ADD_NOTE: {
      return {
        ...state,
        freeformNotes: [...state.freeformNotes, action.payload],
      };
    }

    case ACTIONS.SET_STAGE: {
      return {
        ...state,
        currentStage: action.payload,
      };
    }

    case ACTIONS.SET_CURRENT_TOPIC: {
      const topicIndex = state.selectedTopics.indexOf(action.payload);
      return {
        ...state,
        currentTopic: action.payload,
        currentTopicIndex: topicIndex >= 0 ? topicIndex : 0,
      };
    }

    case ACTIONS.RESET: {
      return initialState;
    }

    default:
      return state;
  }
}

/**
 * useSubmissionState Hook
 * 
 * Returns the current state and action functions to update it.
 * All updates go through the reducer for predictability.
 */
export function useSubmissionState() {
  const [state, dispatch] = useReducer(submissionReducer, initialState);

  // Action creators - these are memoized to prevent unnecessary re-renders

  const selectTopic = useCallback((topicId) => {
    dispatch({ type: ACTIONS.SELECT_TOPIC, payload: topicId });
  }, []);

  const deselectTopic = useCallback((topicId) => {
    dispatch({ type: ACTIONS.DESELECT_TOPIC, payload: topicId });
  }, []);

  // NEW: Toggle a topic on/off (for multi-select UI)
  const toggleTopic = useCallback((topicId) => {
    dispatch({ type: ACTIONS.TOGGLE_TOPIC, payload: topicId });
  }, []);

  // NEW: Set multiple topics at once
  const setTopics = useCallback((topicIds) => {
    dispatch({ type: ACTIONS.SET_TOPICS, payload: topicIds });
  }, []);

  const selectArgument = useCallback((topicId, argumentId) => {
    dispatch({ 
      type: ACTIONS.SELECT_ARGUMENT, 
      payload: { topicId, argumentId } 
    });
  }, []);

  const deselectArgument = useCallback((topicId, argumentId) => {
    dispatch({ 
      type: ACTIONS.DESELECT_ARGUMENT, 
      payload: { topicId, argumentId } 
    });
  }, []);

  const setPersonalDetails = useCallback((details) => {
    dispatch({ type: ACTIONS.SET_PERSONAL_DETAILS, payload: details });
  }, []);

  const addNote = useCallback((note) => {
    dispatch({ type: ACTIONS.ADD_NOTE, payload: note });
  }, []);

  const setStage = useCallback((stage) => {
    dispatch({ type: ACTIONS.SET_STAGE, payload: stage });
  }, []);

  const setCurrentTopic = useCallback((topicId) => {
    dispatch({ type: ACTIONS.SET_CURRENT_TOPIC, payload: topicId });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: ACTIONS.RESET });
  }, []);

  // Helper to move to the next topic in the selected list
  const nextTopic = useCallback(() => {
    const nextIndex = state.currentTopicIndex + 1;
    if (nextIndex < state.selectedTopics.length) {
      const nextTopicId = state.selectedTopics[nextIndex];
      dispatch({ type: ACTIONS.SET_CURRENT_TOPIC, payload: nextTopicId });
      return nextTopicId;
    }
    return null; // No more topics
  }, [state.currentTopicIndex, state.selectedTopics]);

  // Check if there are more topics to explore
  const hasMoreTopics = state.currentTopicIndex < state.selectedTopics.length - 1;

  // Get count of selected arguments for a topic
  const getArgumentCount = useCallback((topicId) => {
    return (state.selectedArguments[topicId] || []).length;
  }, [state.selectedArguments]);

  // Get total argument count across all topics
  const getTotalArgumentCount = useCallback(() => {
    return Object.values(state.selectedArguments).reduce(
      (total, args) => total + args.length, 
      0
    );
  }, [state.selectedArguments]);

  return {
    // State
    state,
    
    // Convenience accessors
    selectedTopics: state.selectedTopics,
    selectedArguments: state.selectedArguments,
    personalDetails: state.personalDetails,
    freeformNotes: state.freeformNotes,
    currentStage: state.currentStage,
    currentTopic: state.currentTopic,
    hasMoreTopics,
    
    // Actions
    selectTopic,
    deselectTopic,
    toggleTopic,      // NEW
    setTopics,        // NEW
    selectArgument,
    deselectArgument,
    setPersonalDetails,
    addNote,
    setStage,
    setCurrentTopic,
    nextTopic,
    reset,
    
    // Helpers
    getArgumentCount,
    getTotalArgumentCount,
  };
}

export default useSubmissionState;


