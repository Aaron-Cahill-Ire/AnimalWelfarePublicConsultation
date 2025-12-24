# Implementation Plan

This document outlines the phased approach to building the Animal Welfare Submission Assistant.

---

## Overview

| Phase | Focus | Duration |
|-------|-------|----------|
| Phase 1 | Static Chat UI | 1-2 days |
| Phase 2 | Conversation Flow (Scripted) | 2-3 days |
| Phase 3 | Knowledge Base Integration | 1-2 days |
| Phase 4 | Claude API Integration | 1-2 days |
| Phase 5 | Polish & Testing | 1-2 days |

**Total estimated: 6-11 days**

---

## Phase 1: Static Chat UI

### Goal
Build the visual component hierarchy with hardcoded messages to validate the UI.

### Tasks

1. **Project Setup**
   - Verify Vite + React + Tailwind configuration
   - Set up folder structure (`/src/components`, `/src/hooks`, etc.)
   - Add base CSS variables for design tokens

2. **Build Components**
   - [ ] `App.jsx` - Root component with basic layout
   - [ ] `ChatContainer.jsx` - Main chat wrapper
   - [ ] `MessageList.jsx` - Scrollable message container
   - [ ] `Message.jsx` - Individual message bubble (bot/user variants)
   - [ ] `ChipGroup.jsx` - Container for chips
   - [ ] `Chip.jsx` - Individual clickable chip
   - [ ] `InputArea.jsx` - Text input + send button

3. **Static Content**
   - Hardcode 5-6 sample messages
   - Include sample chips
   - Test visual appearance

4. **Basic Interactions**
   - Chip click sends chip label as user message
   - Text input sends message on Enter/click
   - Auto-scroll to newest message

### Deliverable
A working chat UI where clicking chips and sending messages adds new bubbles (no logic yet).

---

## Phase 2: Conversation Flow (Scripted)

### Goal
Implement the stage-based conversation engine without Claude API.

### Tasks

1. **State Management**
   - [ ] `useChat.js` hook for conversation history
   - [ ] `useSubmissionState.js` hook for tracking selections
   - [ ] Define initial states

2. **Chat Engine**
   - [ ] `chatEngine.js` service
   - [ ] Stage transition logic
   - [ ] Chip intent matching
   - [ ] Response generation from templates

3. **Implement Stages**
   - [ ] Opening stage (welcome, orientation)
   - [ ] Topic selection stage (show 6 topics)
   - [ ] Topic exploration stage (per-topic flow)
   - [ ] Personal details stage
   - [ ] Draft generation trigger (placeholder)
   - [ ] Draft review stage (placeholder)

4. **Dynamic Chips**
   - [ ] `chipSelector.js` utility
   - [ ] Chips change based on stage
   - [ ] Topic-specific chips when exploring

5. **State Updates**
   - [ ] `stateUpdater.js` utility
   - [ ] Update `selectedTopics` on selection
   - [ ] Update `selectedArguments` on inclusion
   - [ ] Update `personalDetails` on collection

### Deliverable
Complete flow from opening to personal details using only chips (no free text, no Claude).

---

## Phase 3: Knowledge Base Integration

### Goal
Create the full knowledge base and connect it to the flow.

### Tasks

1. **Knowledge Base Creation**
   - [ ] `src/data/knowledgeBase.js`
   - [ ] Complete all 6 topics with arguments
   - [ ] Add counterarguments and economic data
   - [ ] Include all chip definitions

2. **Connect to Flow**
   - [ ] Pull topic descriptions from KB
   - [ ] Pull argument details from KB
   - [ ] Pull counterargument content from KB
   - [ ] Dynamic chip generation from KB

3. **Content Display**
   - [ ] Format argument details nicely
   - [ ] Handle evidence lists
   - [ ] Format policy asks

### Deliverable
Full conversation with real content, all from the knowledge base.

---

## Phase 4: Claude API Integration

### Goal
Add Claude for free-text handling, exploration, and draft generation.

### Tasks

1. **API Setup**
   - [ ] `src/services/claudeApi.js`
   - [ ] Environment variable handling
   - [ ] Basic API call function
   - [ ] Error handling

2. **useClaude Hook**
   - [ ] `src/hooks/useClaude.js`
   - [ ] Loading state management
   - [ ] Error state management

3. **Prompt Templates**
   - [ ] `src/services/draftGenerator.js`
   - [ ] Free-text interpretation prompt
   - [ ] Deep exploration prompt
   - [ ] Draft generation prompt
   - [ ] Draft modification prompt

4. **Free-text Handling**
   - [ ] When user types (not clicks), send to Claude
   - [ ] Parse response and display
   - [ ] Extract any intent/preferences

5. **Draft Generation**
   - [ ] `DraftModal.jsx` component
   - [ ] Call Claude with full state
   - [ ] Display generated draft
   - [ ] Modification chip handling
   - [ ] Re-generation on request

6. **Final Actions**
   - [ ] Copy to clipboard functionality
   - [ ] Gmail link generation
   - [ ] Response form link

### Deliverable
Complete working app with Claude-powered free text and draft generation.

---

## Phase 5: Polish & Testing

### Goal
Refine UX, handle edge cases, ensure production readiness.

### Tasks

1. **Loading States**
   - [ ] Typing indicator for bot
   - [ ] Generating draft spinner
   - [ ] Disable input during loading

2. **Error Handling**
   - [ ] API error display
   - [ ] Retry functionality
   - [ ] Graceful degradation (continue without AI)

3. **Responsive Design**
   - [ ] Test on mobile viewport
   - [ ] Adjust padding/spacing
   - [ ] Full-screen modal on mobile

4. **Accessibility**
   - [ ] Keyboard navigation
   - [ ] Focus management
   - [ ] ARIA labels
   - [ ] Color contrast check

5. **Testing**
   - [ ] Manual flow testing
   - [ ] Test all chip paths
   - [ ] Test free-text scenarios
   - [ ] Test draft generation/modification

6. **Final Touches**
   - [ ] Favicon and title
   - [ ] Meta tags
   - [ ] README updates

### Deliverable
Production-ready PoC deployable to static hosting.

---

## File Creation Checklist

### Components
- [ ] `src/components/App.jsx`
- [ ] `src/components/ChatContainer.jsx`
- [ ] `src/components/MessageList.jsx`
- [ ] `src/components/Message.jsx`
- [ ] `src/components/ChipGroup.jsx`
- [ ] `src/components/Chip.jsx`
- [ ] `src/components/InputArea.jsx`
- [ ] `src/components/DraftModal.jsx`
- [ ] `src/components/TypingIndicator.jsx`
- [ ] `src/components/SubmissionStatePanel.jsx` (optional)

### Hooks
- [ ] `src/hooks/useChat.js`
- [ ] `src/hooks/useSubmissionState.js`
- [ ] `src/hooks/useClaude.js`

### Services
- [ ] `src/services/chatEngine.js`
- [ ] `src/services/claudeApi.js`
- [ ] `src/services/draftGenerator.js`

### Data
- [ ] `src/data/knowledgeBase.js`

### Utilities
- [ ] `src/utils/chipSelector.js`
- [ ] `src/utils/stateUpdater.js`

### Styles
- [ ] `src/index.css` (Tailwind + custom CSS)

### Root
- [ ] `src/main.jsx`
- [ ] `index.html`
- [ ] `.env.example`
- [ ] `.gitignore` (ensure .env is ignored)

---

## Key Decisions Recap

| Decision | Choice | Rationale |
|----------|--------|-----------|
| No routing | Single page | Simple PoC, no need |
| Client-side API | Direct Claude calls | Fast PoC, accept security trade-off |
| No persistence | In-memory only | PoC scope |
| Scripted + Claude hybrid | Use scripts for structure, Claude for flexibility | Best of both |
| Copy-paste to Gmail | No direct email sending | User controls their email |

---

## Success Metrics

Before considering the PoC complete, verify:

1. [ ] User can complete full flow without errors
2. [ ] All 6 topics explorable
3. [ ] At least 2 arguments per topic work
4. [ ] Free-text questions get sensible responses
5. [ ] Draft generation produces quality output
6. [ ] Draft modification works
7. [ ] Copy to clipboard works
8. [ ] Gmail link opens correctly
9. [ ] Mobile viewport usable
10. [ ] No console errors in happy path


