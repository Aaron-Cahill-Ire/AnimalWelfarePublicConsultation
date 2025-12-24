import React from 'react';

/**
 * Chip - Individual Clickable Suggestion Button
 * 
 * A chip is a compact, clickable element that represents a suggested
 * response or action. When clicked, it sends that option as the user's
 * message.
 * 
 * Design:
 * - Pill-shaped with rounded corners
 * - Subtle border and background
 * - Hover and active states for feedback
 * - Accessible button element
 * 
 * @param {Object} props
 * @param {Object} props.chip - Chip object { id, label }
 * @param {Function} props.onClick - Click handler
 */
function Chip({ chip, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="
        inline-flex items-center
        px-4 py-2
        text-sm font-medium
        text-[var(--color-chip-text)]
        bg-[var(--color-chip-bg)]
        border border-[var(--color-chip-border)]
        rounded-full
        transition-all duration-150 ease-in-out
        hover:bg-[var(--color-chip-hover)]
        hover:border-[var(--color-primary-light)]
        hover:shadow-sm
        active:scale-[0.98]
        focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:ring-offset-2
        cursor-pointer
        select-none
      "
    >
      {chip.label}
    </button>
  );
}

export default Chip;


