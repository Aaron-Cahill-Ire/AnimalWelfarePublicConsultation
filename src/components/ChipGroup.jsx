import React from 'react';
import Chip from './Chip';

/**
 * ChipGroup - Container for Suggestion Chips
 * 
 * Renders a group of clickable chips below assistant messages.
 * Chips allow users to quickly select predefined responses instead
 * of typing.
 * 
 * Layout:
 * - Chips wrap to multiple lines on narrow screens
 * - Consistent spacing between chips
 * - Fade-in animation for the group
 * 
 * @param {Object} props
 * @param {Array} props.chips - Array of chip objects { id, label }
 * @param {Function} props.onChipClick - Callback when any chip is clicked
 */
function ChipGroup({ chips, onChipClick }) {
  if (!chips || chips.length === 0) {
    return null;
  }

  return (
    <div 
      className="flex flex-wrap gap-2 animate-fade-in"
      role="group"
      aria-label="Suggested responses"
    >
      {chips.map((chip) => (
        <Chip
          key={chip.id}
          chip={chip}
          onClick={() => onChipClick(chip.label)}
        />
      ))}
    </div>
  );
}

export default ChipGroup;


