import React, { useEffect, useRef } from 'react';
import Message from './Message';
import TypingIndicator from './TypingIndicator';

/**
 * MessageList - Scrollable Container for Chat Messages
 * 
 * This component:
 * 1. Renders all messages in the conversation
 * 2. Auto-scrolls to the newest message when messages change
 * 3. Shows a typing indicator when the bot is generating a response
 * 
 * The auto-scroll behavior uses a ref to track the bottom of the list
 * and scrollIntoView to smoothly scroll new messages into view.
 * 
 * @param {Object} props
 * @param {Array} props.messages - Array of message objects
 * @param {boolean} props.isTyping - Whether to show typing indicator
 * @param {Function} props.onChipClick - Callback when a chip is clicked
 * @param {Object} props.multiSelectState - State for multi-select mode (optional)
 */
function MessageList({ messages, isTyping, onChipClick, multiSelectState = null }) {
  // Ref to the bottom of the message list for auto-scrolling
  const messagesEndRef = useRef(null);

  /**
   * Auto-scroll to bottom when messages change or typing starts
   * 
   * We use 'smooth' scrolling for a nicer UX, and a small delay
   * to ensure the new message has been rendered.
   */
  useEffect(() => {
    const scrollToBottom = () => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // Small delay to ensure DOM has updated
    const timeoutId = setTimeout(scrollToBottom, 100);
    return () => clearTimeout(timeoutId);
  }, [messages, isTyping]);

  return (
    <div className="h-full overflow-y-auto px-4 py-6 space-y-4">
      {/* Render each message */}
      {messages.map((message, index) => (
        <Message
          key={message.id}
          message={message}
          onChipClick={onChipClick}
          // Only show chips on the last assistant message
          showChips={
            message.role === 'assistant' &&
            message.chips?.length > 0 &&
            index === messages.length - 1
          }
          // Pass multi-select state for last assistant message
          multiSelectState={
            message.role === 'assistant' && 
            index === messages.length - 1 
              ? multiSelectState 
              : null
          }
        />
      ))}

      {/* Typing indicator */}
      {isTyping && <TypingIndicator />}

      {/* Invisible element at the bottom for scroll targeting */}
      <div ref={messagesEndRef} aria-hidden="true" />
    </div>
  );
}

export default MessageList;


