import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

/**
 * useChat - Manages the conversation history
 * 
 * This hook handles:
 * - Storing all messages in the conversation
 * - Adding new user and assistant messages
 * - Managing the "typing" loading state
 * 
 * Messages are stored as an array of objects with:
 * - id: Unique identifier
 * - role: 'user' or 'assistant'
 * - content: The message text
 * - timestamp: When the message was created
 * - chips: (optional) Array of suggestion chips for assistant messages
 */

/**
 * Creates a new message object
 * 
 * @param {string} role - 'user' or 'assistant'
 * @param {string} content - The message text
 * @param {Array} chips - Optional array of chip objects
 * @returns {Object} Message object
 */
function createMessage(role, content, chips = null) {
  return {
    id: uuidv4(),
    role,
    content,
    timestamp: new Date(),
    ...(chips && { chips }),
  };
}

/**
 * useChat Hook
 * 
 * @param {Array} initialMessages - Optional array of messages to start with
 * @returns {Object} Chat state and methods
 */
export function useChat(initialMessages = []) {
  // Array of all messages in the conversation
  const [messages, setMessages] = useState(initialMessages);
  
  // Is the assistant currently generating a response?
  const [isTyping, setIsTyping] = useState(false);

  /**
   * Add a user message to the conversation
   * 
   * @param {string} content - The message text
   * @returns {Object} The created message
   */
  const addUserMessage = useCallback((content) => {
    const message = createMessage('user', content);
    setMessages((prev) => [...prev, message]);
    return message;
  }, []);

  /**
   * Add an assistant message to the conversation
   * 
   * @param {string} content - The message text
   * @param {Array} chips - Optional array of suggestion chips
   * @returns {Object} The created message
   */
  const addAssistantMessage = useCallback((content, chips = null) => {
    const message = createMessage('assistant', content, chips);
    setMessages((prev) => [...prev, message]);
    return message;
  }, []);

  /**
   * Start typing indicator
   */
  const startTyping = useCallback(() => {
    setIsTyping(true);
  }, []);

  /**
   * Stop typing indicator
   */
  const stopTyping = useCallback(() => {
    setIsTyping(false);
  }, []);

  /**
   * Add an assistant message with simulated typing delay
   * 
   * This creates a more natural feel by showing the typing
   * indicator before the response appears.
   * 
   * @param {string} content - The message text
   * @param {Array} chips - Optional array of suggestion chips
   * @param {number} delay - Delay in milliseconds (default: 800)
   * @returns {Promise<Object>} The created message
   */
  const addAssistantMessageWithDelay = useCallback((content, chips = null, delay = 800) => {
    return new Promise((resolve) => {
      setIsTyping(true);
      setTimeout(() => {
        const message = createMessage('assistant', content, chips);
        setMessages((prev) => [...prev, message]);
        setIsTyping(false);
        resolve(message);
      }, delay);
    });
  }, []);

  /**
   * Clear all messages and reset the conversation
   */
  const clearMessages = useCallback(() => {
    setMessages([]);
    setIsTyping(false);
  }, []);

  /**
   * Replace all messages (useful for resetting to initial state)
   * 
   * @param {Array} newMessages - Array of message objects
   */
  const setAllMessages = useCallback((newMessages) => {
    setMessages(newMessages);
  }, []);

  /**
   * Get the last message in the conversation
   * 
   * @returns {Object|null} The last message or null if empty
   */
  const getLastMessage = useCallback(() => {
    return messages.length > 0 ? messages[messages.length - 1] : null;
  }, [messages]);

  /**
   * Get the last assistant message
   * 
   * @returns {Object|null} The last assistant message or null
   */
  const getLastAssistantMessage = useCallback(() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'assistant') {
        return messages[i];
      }
    }
    return null;
  }, [messages]);

  return {
    // State
    messages,
    isTyping,
    
    // Message methods
    addUserMessage,
    addAssistantMessage,
    addAssistantMessageWithDelay,
    clearMessages,
    setAllMessages,
    
    // Typing methods
    startTyping,
    stopTyping,
    
    // Helpers
    getLastMessage,
    getLastAssistantMessage,
    messageCount: messages.length,
  };
}

export default useChat;


