# System Architecture

## Component Hierarchy

```
App
├── ChatContainer
│   ├── MessageList
│   │   ├── Message (bot)
│   │   │   └── ChipGroup (suggested responses)
│   │   └── Message (user)
│   └── InputArea
│       ├── TextInput
│       └── SendButton
├── SubmissionStatePanel (optional: shows what's been selected)
└── DraftModal (displays generated draft with copy/send actions)
```

## Component Responsibilities

### App.jsx
- Root component
- Initializes global state
- Provides context providers
- Manages modal visibility

### ChatContainer.jsx
- Main layout wrapper for chat interface
- Coordinates between MessageList and InputArea
- Handles scroll management

### MessageList.jsx
- Renders array of Message components
- Auto-scrolls to newest message
- Manages message animation/transitions

### Message.jsx
- Renders individual chat bubble
- Differentiates user vs assistant styling
- Contains ChipGroup for assistant messages with chips

### ChipGroup.jsx
- Container for multiple Chip components
- Handles chip layout and wrapping
- Manages "sticky" chips that persist

### Chip.jsx
- Individual clickable suggestion button
- Handles hover/active states
- Triggers message send on click

### InputArea.jsx
- Text input field
- Send button
- Handles keyboard submission (Enter key)

### DraftModal.jsx
- Overlay/modal for draft display
- Modification chips
- Copy to clipboard functionality
- Gmail link button

### SubmissionStatePanel.jsx (Optional)
- Debug/display panel showing current state
- Useful for development
- Can be hidden in production

---

## Data Flow

```
User Input (chip click OR text) 
    │
    ▼
ChatEngine processes input
    │
    ├─────────────────────────────┐
    ▼                             ▼
Updates conversationHistory[]   Updates submissionState{}
    │                             │
    └──────────┬──────────────────┘
               ▼
Determines next bot response + chips
(either scripted logic OR Claude API call)
    │
    ▼
Renders new messages
    │
    ▼
[On "generate draft"]
    │
    ▼
Calls Claude API with submissionState + knowledgeBase
    │
    ▼
Displays draft in DraftModal
    │
    ▼
User copies + opens Gmail
```

---

## State Objects

### conversationHistory

Stores the full chat history for display and context.

```typescript
type Message = {
  id: string;           // Unique identifier (UUID)
  role: 'user' | 'assistant';
  content: string;      // The message text
  timestamp: Date;      // When message was created
  chips?: Chip[];       // Only for assistant messages
};

type ConversationHistory = Message[];
```

### submissionState

Tracks user selections and progress through the consultation.

```typescript
type SubmissionState = {
  // Topics selected (max 2-3)
  selectedTopics: TopicId[];
  
  // Arguments selected within each topic
  selectedArguments: {
    [topicId: string]: ArgumentId[];
  };
  
  // Personal details
  personalDetails: {
    name: string | null;
    location: 'ireland_resident' | 'irish_abroad' | 'other' | null;
    connection: 'agriculture' | 'veterinary' | 'consumer' | 'animal_welfare_org' | 'other' | null;
    connectionDetail: string | null; // free-text elaboration
  };
  
  // Free-form notes captured from conversation
  freeformNotes: string[];
  
  // Conversation stage for flow control
  currentStage: 'opening' | 'topic_selection' | 'topic_exploration' | 'personal_details' | 'draft_generation' | 'draft_review';
  
  // Currently exploring topic (if in topic_exploration)
  currentTopic: TopicId | null;
};
```

### Initial State

```javascript
const initialSubmissionState = {
  selectedTopics: [],
  selectedArguments: {},
  personalDetails: {
    name: null,
    location: null,
    connection: null,
    connectionDetail: null,
  },
  freeformNotes: [],
  currentStage: 'opening',
  currentTopic: null,
};
```

---

## Hooks Architecture

### useChat.js

Manages the conversation history and message handling.

```javascript
const useChat = () => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  
  const addMessage = (role, content, chips) => { ... };
  const sendMessage = async (content) => { ... };
  
  return { messages, isLoading, sendMessage };
};
```

### useSubmissionState.js

Manages the submission state object.

```javascript
const useSubmissionState = () => {
  const [state, dispatch] = useReducer(submissionReducer, initialState);
  
  const selectTopic = (topicId) => { ... };
  const selectArgument = (topicId, argumentId) => { ... };
  const setPersonalDetails = (details) => { ... };
  const addNote = (note) => { ... };
  const setStage = (stage) => { ... };
  
  return { state, selectTopic, selectArgument, ... };
};
```

### useClaude.js

Handles Claude API communication using the official `@anthropic-ai/sdk`.

```javascript
import Anthropic from '@anthropic-ai/sdk';
import { callClaude } from '../services/claudeApi';

const useClaude = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState(null);
  
  // All methods use the SDK under the hood
  const interpretFreeText = async (message, context) => { ... };
  const generateDraft = async (submissionState, knowledgeBase) => { ... };
  const modifyDraft = async (draft, instruction) => { ... };
  const clearError = () => setError(null);
  
  return { isGenerating, error, clearError, interpretFreeText, generateDraft, modifyDraft };
};
```

---

## Services Architecture

### chatEngine.js

Core logic for determining conversation flow.

```javascript
// Determines next response based on current state and user input
export const processInput = (input, submissionState, knowledgeBase) => {
  // Returns: { response, chips, stateUpdates }
};

// Checks if input matches any chip intents
export const matchChipIntent = (input, availableChips) => { ... };

// Gets the initial message for a stage
export const getStageIntro = (stage, knowledgeBase) => { ... };
```

### claudeApi.js

API communication layer using the official Anthropic SDK.

```javascript
import Anthropic from '@anthropic-ai/sdk';

// SDK client initialization (browser mode for PoC)
const anthropic = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
  dangerouslyAllowBrowser: true  // PoC only - use serverless function in production
});

export const callClaude = async ({ messages, systemPrompt, maxTokens }) => {
  // Uses SDK's messages.create() method
  // Handles SDK-typed errors (RateLimitError, AuthenticationError, etc.)
  // Returns response text content
};

export const askClaude = async (question, systemPrompt, maxTokens) => {
  // Convenience wrapper for single-turn conversations
};
```

### draftGenerator.js

Constructs prompts for draft generation.

```javascript
export const buildDraftPrompt = (submissionState, knowledgeBase) => {
  // Constructs the system prompt and user message
  // for generating the submission draft
};

export const buildModificationPrompt = (currentDraft, modification) => {
  // Constructs prompt for modifying existing draft
};
```

---

## Key Design Decisions

### 1. Chip clicks = user messages

When a user clicks a chip, it appears in the chat as their message. This:
- Maintains conversational feel
- Preserves full history
- Makes the conversation transparent

### 2. Submission state is derived

The state object is built incrementally from conversation. Could theoretically be reconstructed from message history if needed.

### 3. Hybrid scripted + LLM approach

| Use Case | Approach |
|----------|----------|
| Topic selection | Scripted |
| Navigation between stages | Scripted |
| Argument explanations | Scripted (from knowledge base) |
| Free-text questions | Claude API |
| Draft generation | Claude API |
| Draft modification | Claude API |

### 4. No backend for PoC

All logic runs client-side. API key in `.env` file. Would need serverless function for production security.

### 5. No persistence

Refreshing the page loses conversation. Could add `localStorage` persistence later.

---

## State Flow Diagram

```
┌─────────────┐
│   opening   │
└──────┬──────┘
       │ "Show me topics" / "Let's start"
       ▼
┌──────────────────┐
│ topic_selection  │◄─────────────────┐
└────────┬─────────┘                  │
         │ Select 1-3 topics          │
         ▼                            │
┌───────────────────┐                 │
│ topic_exploration │─────────────────┤
└────────┬──────────┘  "Back to       │
         │             topics"        │
         │ All topics explored        │
         ▼                            │
┌──────────────────┐                  │
│ personal_details │                  │
└────────┬─────────┘                  │
         │                            │
         ▼                            │
┌──────────────────┐                  │
│ draft_generation │                  │
└────────┬─────────┘                  │
         │                            │
         ▼                            │
┌──────────────┐                      │
│ draft_review │──────────────────────┘
└──────────────┘  "Add more topics"
       │
       │ "I'm happy with this"
       ▼
   [Copy & Send]
```

