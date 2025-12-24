import React, { useState, useRef, useEffect } from 'react';

/**
 * InputArea - Message Input Component
 * 
 * Provides a text input field and send button for user messages.
 * 
 * Features:
 * - Auto-expanding textarea (grows with content)
 * - Send on Enter (Shift+Enter for new line)
 * - Send button with icon
 * - Disabled state when bot is typing
 * - Focus management
 * 
 * @param {Object} props
 * @param {Function} props.onSendMessage - Callback when message is sent
 * @param {boolean} props.disabled - Whether input is disabled
 */
function InputArea({ onSendMessage, disabled }) {
  const [inputValue, setInputValue] = useState('');
  const textareaRef = useRef(null);

  /**
   * Auto-resize textarea based on content
   * Resets to minimum height then expands to fit content
   */
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 150)}px`;
    }
  }, [inputValue]);

  /**
   * Handle form submission
   */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputValue.trim() && !disabled) {
      onSendMessage(inputValue);
      setInputValue('');
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  /**
   * Handle keyboard events
   * Enter sends message, Shift+Enter creates new line
   */
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4">
      <div className="flex items-end gap-3 bg-[var(--color-bg)] rounded-2xl border border-[var(--color-border)] p-2 focus-within:border-[var(--color-primary)] focus-within:ring-1 focus-within:ring-[var(--color-primary)] transition-all">
        {/* Text Input */}
        <textarea
          ref={textareaRef}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your message..."
          disabled={disabled}
          rows={1}
          className="
            flex-1
            bg-transparent
            text-[var(--color-text)]
            placeholder:text-[var(--color-text-muted)]
            resize-none
            outline-none
            text-[15px]
            leading-relaxed
            px-2 py-1
            max-h-[150px]
            disabled:opacity-50
            disabled:cursor-not-allowed
          "
          aria-label="Message input"
        />

        {/* Send Button */}
        <button
          type="submit"
          disabled={disabled || !inputValue.trim()}
          className="
            flex-shrink-0
            w-10 h-10
            flex items-center justify-center
            bg-[var(--color-primary)]
            text-white
            rounded-xl
            transition-all duration-150
            hover:bg-[var(--color-primary-dark)]
            active:scale-95
            disabled:opacity-40
            disabled:cursor-not-allowed
            disabled:hover:bg-[var(--color-primary)]
            focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:ring-offset-2
          "
          aria-label="Send message"
        >
          {/* Send Icon (Arrow) */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-5 h-5"
          >
            <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
          </svg>
        </button>
      </div>

      {/* Helper text */}
      <p className="text-xs text-[var(--color-text-muted)] mt-2 text-center">
        Press Enter to send, Shift+Enter for new line
      </p>
    </form>
  );
}

export default InputArea;


