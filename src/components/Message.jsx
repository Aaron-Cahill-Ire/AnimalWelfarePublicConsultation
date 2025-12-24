import React from 'react';
import ChipGroup from './ChipGroup';
import MultiSelectChipGroup from './MultiSelectChipGroup';

/**
 * Message - Individual Chat Message Bubble
 * 
 * Renders a single message in the conversation, styled differently
 * based on whether it's from the user or the assistant (bot).
 * 
 * Features:
 * - Different styling for user vs assistant messages
 * - Supports markdown-style bold text (**text**)
 * - Renders chips for assistant messages when appropriate
 * - Supports multi-select chips for topic selection
 * - Fade-in animation for new messages
 * 
 * @param {Object} props
 * @param {Object} props.message - The message object
 * @param {Function} props.onChipClick - Callback when a chip is clicked
 * @param {boolean} props.showChips - Whether to display chips
 * @param {Object} props.multiSelectState - State for multi-select mode (optional)
 */
function Message({ message, onChipClick, showChips, multiSelectState = null }) {
  const isUser = message.role === 'user';

  return (
    <div
      className={`flex animate-fade-in-up ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`
          max-w-[85%] sm:max-w-[75%]
          ${isUser 
            ? 'bg-[var(--color-user-bubble)] text-[var(--color-user-text)] rounded-2xl rounded-br-md' 
            : 'bg-[var(--color-bot-bubble)] text-[var(--color-bot-text)] rounded-2xl rounded-bl-md'
          }
          px-4 py-3 shadow-sm
        `}
      >
        {/* Message Content */}
        <div 
          className="text-[15px] leading-relaxed whitespace-pre-wrap"
          // Using dangerouslySetInnerHTML to support simple markdown bold
          dangerouslySetInnerHTML={{ __html: formatMessageContent(message.content) }}
        />

        {/* Chips (only for assistant messages) */}
        {showChips && message.chips && message.chips.length > 0 && (
          <div className="mt-4">
            {/* Multi-select mode: show toggleable chips with confirm button */}
            {multiSelectState?.isActive ? (
              <MultiSelectChipGroup
                chips={message.chips}
                selectedIds={multiSelectState.selectedIds}
                onToggle={multiSelectState.onToggle}
                onConfirm={multiSelectState.onConfirm}
                onSkipToSubmission={multiSelectState.onSkipToSubmission}
                confirmLabel={multiSelectState.confirmLabel}
                minSelections={multiSelectState.minSelections}
              />
            ) : (
              <ChipGroup chips={message.chips} onChipClick={onChipClick} />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * formatMessageContent - Process message text for display
 * 
 * Converts simple markdown-style formatting to HTML:
 * - **text** becomes <strong>text</strong>
 * - Preserves line breaks
 * 
 * Note: We're being careful to only allow specific safe HTML.
 * In production, you'd want a proper markdown parser like marked.js
 * with sanitization.
 * 
 * @param {string} content - Raw message content
 * @returns {string} HTML-formatted content
 */
function formatMessageContent(content) {
  if (!content) return '';
  
  // Escape HTML to prevent XSS
  let formatted = content
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  
  // Convert **text** to <strong>text</strong>
  formatted = formatted.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  
  return formatted;
}

export default Message;


