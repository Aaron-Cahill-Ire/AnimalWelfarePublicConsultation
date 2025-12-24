import React from 'react';

/**
 * MultiSelectChipGroup - Checkbox-style Multi-Select Chips
 * 
 * Unlike regular ChipGroup where clicking sends a message immediately,
 * this component allows users to select MULTIPLE options before confirming.
 * 
 * Features:
 * - Visual checkmark/toggle state for each chip
 * - Chips can be toggled on/off
 * - Includes a "Continue" button to confirm selections
 * - Optional "Skip to submission" shortcut
 * 
 * @param {Object} props
 * @param {Array} props.chips - Array of chip objects { id, label, emoji? }
 * @param {Array} props.selectedIds - Array of currently selected chip IDs
 * @param {Function} props.onToggle - Callback when a chip is toggled (chipId)
 * @param {Function} props.onConfirm - Callback when user confirms selections
 * @param {Function} props.onSkipToSubmission - Optional callback to skip straight to submission
 * @param {string} props.confirmLabel - Label for confirm button (default: "Continue")
 * @param {number} props.minSelections - Minimum selections required (default: 1)
 */
function MultiSelectChipGroup({
  chips,
  selectedIds = [],
  onToggle,
  onConfirm,
  onSkipToSubmission,
  confirmLabel = "Continue with my selections",
  minSelections = 1,
}) {
  if (!chips || chips.length === 0) {
    return null;
  }

  const selectionCount = selectedIds.length;
  const canConfirm = selectionCount >= minSelections;

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Instruction text */}
      <p className="text-sm text-[var(--color-text-muted)] italic">
        Select all that apply (click to toggle):
      </p>

      {/* Multi-select chips */}
      <div 
        className="flex flex-wrap gap-2"
        role="group"
        aria-label="Select multiple options"
      >
        {chips.map((chip) => {
          const isSelected = selectedIds.includes(chip.id);
          
          return (
            <button
              key={chip.id}
              type="button"
              onClick={() => onToggle(chip.id)}
              aria-pressed={isSelected}
              className={`
                inline-flex items-center gap-2
                px-4 py-2
                text-sm font-medium
                border rounded-full
                transition-all duration-150 ease-in-out
                cursor-pointer select-none
                focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:ring-offset-2
                ${isSelected
                  ? 'bg-[var(--color-primary)] text-white border-[var(--color-primary)] shadow-md'
                  : 'bg-[var(--color-chip-bg)] text-[var(--color-chip-text)] border-[var(--color-chip-border)] hover:bg-[var(--color-chip-hover)] hover:border-[var(--color-primary-light)]'
                }
              `}
            >
              {/* Checkbox indicator */}
              <span className="w-4 h-4 flex items-center justify-center">
                {isSelected ? (
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <span className="w-3.5 h-3.5 border border-current rounded opacity-50" />
                )}
              </span>
              
              {/* Emoji + Label */}
              <span>
                {chip.emoji && <span className="mr-1">{chip.emoji}</span>}
                {chip.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selection count and confirm button */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        {/* Selection count */}
        <span className="text-sm text-[var(--color-text-muted)]">
          {selectionCount === 0 
            ? 'None selected' 
            : `${selectionCount} selected`}
        </span>

        {/* Confirm button */}
        <button
          type="button"
          onClick={onConfirm}
          disabled={!canConfirm}
          className={`
            inline-flex items-center gap-2
            px-5 py-2.5
            text-sm font-semibold
            rounded-full
            transition-all duration-150 ease-in-out
            focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:ring-offset-2
            ${canConfirm
              ? 'bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-dark)] shadow-md cursor-pointer'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }
          `}
        >
          {confirmLabel}
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </button>

        {/* Skip to submission option */}
        {onSkipToSubmission && (
          <button
            type="button"
            onClick={onSkipToSubmission}
            className="
              text-sm text-[var(--color-text-muted)]
              underline underline-offset-2
              hover:text-[var(--color-primary)]
              transition-colors duration-150
              cursor-pointer
            "
          >
            Skip — I just want to submit quickly
          </button>
        )}
      </div>
    </div>
  );
}

export default MultiSelectChipGroup;

