# Animal Welfare Submission Assistant

A single-page React application that helps users submit responses to Ireland's Animal Welfare Strategy 2026-2030 consultation.

## Overview

This app uses a **hybrid chat interface** where users can either click suggested response chips OR type free-form messages. The conversation guides them through understanding the issues, forming their views, and generating a personalised email submission.

### Core Concept

This is a **RAG-style chat application** where:
- The knowledge base is structured content extracted from an animal welfare consultation guide
- Users interact via a chat interface with both free-text input AND clickable chip suggestions
- The conversation progressively builds a "submission state" object
- At the end, an LLM generates a personalised draft email based on accumulated state
- Users copy the draft and send via their own Gmail

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 (SPA) |
| Styling | Tailwind CSS |
| LLM | Claude API (Anthropic) |
| State | React useState/useReducer |
| Build | Vite |
| Deployment | Static hosting (Netlify/Vercel/GitHub Pages) |

## Quick Start

```bash
# Install dependencies
npm install

# Create .env file with your Claude API key
echo "VITE_CLAUDE_API_KEY=your_key_here" > .env

# Start development server
npm run dev

# Build for production
npm run build
```

## Documentation

Detailed documentation is available in the `/docs` folder:

- [Architecture](./docs/ARCHITECTURE.md) - System design, component hierarchy, data flow
- [Conversation Flow](./docs/CONVERSATION_FLOW.md) - Chat stages, transitions, and logic
- [Knowledge Base Spec](./docs/KNOWLEDGE_BASE_SPEC.md) - Data structure and content
- [API Integration](./docs/API_INTEGRATION.md) - Claude API usage and prompt templates
- [UI Specifications](./docs/UI_SPECS.md) - Design system and UX patterns
- [Implementation Plan](./docs/IMPLEMENTATION_PLAN.md) - Phased development approach

## Project Structure

```
src/
├── components/
│   ├── App.jsx
│   ├── ChatContainer.jsx
│   ├── MessageList.jsx
│   ├── Message.jsx
│   ├── ChipGroup.jsx
│   ├── Chip.jsx
│   ├── InputArea.jsx
│   ├── DraftModal.jsx
│   └── SubmissionStatePanel.jsx
├── hooks/
│   ├── useChat.js
│   ├── useSubmissionState.js
│   └── useClaude.js
├── services/
│   ├── chatEngine.js
│   ├── claudeApi.js
│   └── draftGenerator.js
├── data/
│   └── knowledgeBase.js
├── utils/
│   ├── chipSelector.js
│   └── stateUpdater.js
└── index.jsx
```

## Success Criteria

The PoC is successful if a user can:
1. ✅ Open the app and understand what it's for
2. ✅ Select 2 topics via chips
3. ✅ Explore arguments within those topics
4. ✅ Ask at least one free-text question and get a relevant answer
5. ✅ Provide basic personal details
6. ✅ Generate a draft submission
7. ✅ Copy the draft and have Gmail open with recipient pre-filled

## API Key Handling

For the proof of concept:
- Store in `.env` file as `VITE_CLAUDE_API_KEY`
- **Never commit API keys to version control**

Production deployment would require a serverless function to proxy API calls securely.

## License

Private - GroupM Internal Use Only

## Contributing

See [Implementation Plan](./docs/IMPLEMENTATION_PLAN.md) for development phases and guidelines.


