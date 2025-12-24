import React, { useState } from 'react';
import knowledgeBase from '../data/knowledgeBase';

/**
 * DraftModal - Modal for displaying and interacting with the generated draft
 * 
 * This component:
 * - Displays the generated submission draft
 * - Provides modification chips (shorter, formal, etc.)
 * - Has copy to clipboard functionality
 * - Opens Gmail with pre-filled recipient
 * 
 * @param {Object} props
 * @param {string} props.draft - The draft text to display
 * @param {boolean} props.isLoading - Whether a modification is in progress
 * @param {Function} props.onModify - Callback when user wants to modify draft
 * @param {Function} props.onClose - Callback to close the modal
 */
function DraftModal({ draft, isLoading, onModify, onClose }) {
  const [copied, setCopied] = useState(false);

  /**
   * Copy draft to clipboard
   */
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = draft;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  /**
   * Open Gmail with pre-filled recipient and subject
   */
  const handleOpenGmail = () => {
    const email = knowledgeBase.meta.consultationEmail;
    const subject = encodeURIComponent('Submission to Animal Welfare Strategy 2026-2030');
    const gmailUrl = `https://mail.google.com/mail/?view=cm&to=${email}&su=${subject}`;
    window.open(gmailUrl, '_blank');
  };

  /**
   * Open the official response form
   */
  const handleOpenForm = () => {
    window.open(knowledgeBase.meta.responseFormUrl, '_blank');
  };

  // Modification options
  const modifications = [
    { id: 'shorter', label: 'Make it shorter', instruction: 'Condense this to about 300 words while keeping the main points' },
    { id: 'formal', label: 'More formal', instruction: 'Use more formal, professional language throughout' },
    { id: 'personal', label: 'More personal', instruction: 'Add more personal feeling and emotional connection' },
    { id: 'stronger', label: 'Stronger', instruction: 'Make the language more assertive and urgent' },
    { id: 'evidence', label: 'More evidence', instruction: 'Include more specific facts and statistics from the arguments' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[var(--color-border)]">
          <div className="flex items-center gap-2">
            <span className="text-xl">📧</span>
            <h2 className="text-lg font-bold text-[var(--color-primary-dark)]">
              Your Draft Submission
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:bg-[var(--color-bg)] rounded-lg transition-colors"
            aria-label="Close"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        {/* Draft Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-4">
                <div className="w-8 h-8 border-4 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
                <p className="text-[var(--color-text-muted)]">Updating your draft...</p>
              </div>
            </div>
          ) : (
            <div className="prose prose-sm max-w-none">
              <div className="whitespace-pre-wrap text-[var(--color-text)] leading-relaxed">
                {draft}
              </div>
            </div>
          )}
        </div>

        {/* Modification Chips */}
        <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-bg)]">
          <p className="text-sm text-[var(--color-text-muted)] mb-3">
            Refine your draft:
          </p>
          <div className="flex flex-wrap gap-2">
            {modifications.map((mod) => (
              <button
                key={mod.id}
                onClick={() => onModify(mod.instruction)}
                disabled={isLoading}
                className="
                  px-3 py-1.5
                  text-sm font-medium
                  text-[var(--color-chip-text)]
                  bg-white
                  border border-[var(--color-chip-border)]
                  rounded-full
                  transition-all duration-150
                  hover:bg-[var(--color-chip-hover)]
                  disabled:opacity-50 disabled:cursor-not-allowed
                "
              >
                {mod.label}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 border-t border-[var(--color-border)] flex flex-wrap gap-3">
          <button
            onClick={handleCopy}
            disabled={isLoading}
            className="
              flex-1 min-w-[140px]
              flex items-center justify-center gap-2
              px-4 py-3
              text-sm font-semibold
              bg-[var(--color-primary)]
              text-white
              rounded-xl
              transition-all duration-150
              hover:bg-[var(--color-primary-dark)]
              disabled:opacity-50
            "
          >
            {copied ? (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                  <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
                </svg>
                Copy to clipboard
              </>
            )}
          </button>

          <button
            onClick={handleOpenGmail}
            disabled={isLoading}
            className="
              flex-1 min-w-[140px]
              flex items-center justify-center gap-2
              px-4 py-3
              text-sm font-semibold
              bg-white
              text-[var(--color-primary)]
              border-2 border-[var(--color-primary)]
              rounded-xl
              transition-all duration-150
              hover:bg-[var(--color-primary)] hover:text-white
              disabled:opacity-50
            "
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
              <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
            </svg>
            Open Gmail
          </button>

          <button
            onClick={handleOpenForm}
            disabled={isLoading}
            className="
              flex items-center justify-center gap-2
              px-4 py-3
              text-sm font-medium
              text-[var(--color-text-secondary)]
              bg-[var(--color-bg)]
              border border-[var(--color-border)]
              rounded-xl
              transition-all duration-150
              hover:bg-white hover:border-[var(--color-text-muted)]
              disabled:opacity-50
            "
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
            </svg>
            Response form
          </button>
        </div>
      </div>
    </div>
  );
}

export default DraftModal;


