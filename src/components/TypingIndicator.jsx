import React from 'react';

/**
 * TypingIndicator - Animated "Bot is typing" Indicator
 * 
 * Shows three animated dots to indicate the assistant is
 * generating a response. This provides visual feedback to
 * the user that something is happening.
 * 
 * Design:
 * - Matches assistant message bubble styling
 * - Three dots that bounce in sequence
 * - Subtle animation that's not distracting
 */
function TypingIndicator() {
  return (
    <div className="flex justify-start animate-fade-in">
      <div className="bg-[var(--color-bot-bubble)] rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
        <div className="flex items-center gap-1" aria-label="Assistant is typing">
          {/* Three animated dots */}
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className="w-2 h-2 bg-[var(--color-text-muted)] rounded-full"
              style={{
                animation: 'bounce 1.4s ease-in-out infinite',
                animationDelay: `${index * 0.2}s`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default TypingIndicator;


