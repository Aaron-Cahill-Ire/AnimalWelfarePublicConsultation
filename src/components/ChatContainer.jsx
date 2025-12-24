import React from 'react';
import MessageList from './MessageList';
import InputArea from './InputArea';

/**
 * ChatContainer - Main Chat Layout Component
 * 
 * This component provides the structure for the chat interface:
 * 1. A scrollable message list that takes up available space
 * 2. A fixed input area at the bottom
 * 
 * It receives messages and callbacks from App and distributes them
 * to child components.
 * 
 * @param {Object} props
 * @param {Array} props.messages - Array of message objects to display
 * @param {boolean} props.isTyping - Whether the bot is currently "typing"
 * @param {Function} props.onSendMessage - Callback when user sends a message
 * @param {Object} props.multiSelectState - State for multi-select mode (optional)
 */
function ChatContainer({ 
  messages, 
  isTyping, 
  onSendMessage,
  multiSelectState = null,
}) {
  return (
    <div className="h-full flex flex-col max-w-3xl mx-auto">
      {/* Messages Area - Scrollable */}
      <div className="flex-1 overflow-hidden">
        <MessageList 
          messages={messages} 
          isTyping={isTyping}
          onChipClick={onSendMessage}
          multiSelectState={multiSelectState}
        />
      </div>

      {/* Input Area - Fixed at bottom */}
      <div className="flex-shrink-0 border-t border-[var(--color-border)] bg-white">
        <InputArea 
          onSendMessage={onSendMessage}
          disabled={isTyping}
        />
      </div>
    </div>
  );
}

export default ChatContainer;


