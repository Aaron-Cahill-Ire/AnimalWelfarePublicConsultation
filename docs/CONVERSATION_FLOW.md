# Conversation Flow

This document details the conversation stages, transitions, and chip logic for the Animal Welfare Submission Assistant.

---

## Stage Overview

| Stage | Purpose | Key Actions |
|-------|---------|-------------|
| `opening` | Welcome and orientation | Three distinct paths, no duplicates |
| `initial_selection` | **NEW** Multi-select issues | Checkbox-style selection of ALL concerns |
| `focus_selection` | **NEW** Choose focus | Which topic to explore first |
| `topic_selection` | Add more topics | Fallback for adding additional topics |
| `topic_exploration` | Deep dive into topics | Explore arguments, evidence, counterarguments |
| `personal_details` | Collect user context | Name, location, connection to issue |
| `draft_generation` | Create submission | Call Claude to generate draft |
| `draft_review` | Refine and send | Modify draft, copy, open Gmail |

## Key Design Principles

1. **Every button has a unique path** — No two buttons produce the same response
2. **Multi-select at start** — Users select ALL issues they care about upfront
3. **Focus selection after multi-select** — Then choose which to explore first
4. **Skip to submission always available** — Fast path for quick submissions

---

## Stage: Opening

### Trigger
App load (automatic)

### Bot Message
```
Did you know 81% of Irish people want better protections for farm animals? 
You're probably one of them.

The government is asking for your input on Ireland's Animal Welfare Strategy 
for 2026-2030. This is a real opportunity to shape policy — and it only takes 
a few minutes.

You don't need to be an expert or an activist. Your perspective as an ordinary 
person matters.

How would you like to proceed?
```

### Chips Shown (THREE UNIQUE PATHS)
| Chip Label | Intent | Unique Path |
|------------|--------|-------------|
| "📚 Tell me more about this consultation" | Learn first | → Educational info, then choice |
| "🎯 Let me pick issues I care about" | Start selecting | → `initial_selection` (multi-select) |
| "⚡ Quick submission (just the essentials)" | Fast path | → `personal_details` directly |

### Transitions

| User Action | Next Stage | Bot Response |
|-------------|------------|--------------|
| "Tell me more" | `opening` (stays) | Explains consultation, then offers 2 choices |
| "Let me pick issues" | `initial_selection` | Multi-select topic screen |
| "Quick submission" | `personal_details` | Skip straight to personal details |

---

## Stage: Initial Selection (NEW)

### Trigger
User chose "Let me pick issues I care about"

### Bot Message
```
What issues matter to you?

Select ALL that apply — you can choose as many as you like. Then we'll decide 
which to focus on first.

Here are the main areas where Ireland needs to improve:
```

### Chips Shown (MULTI-SELECT MODE)
Users can toggle multiple options on/off:

| Chip Label | Topic ID |
|------------|----------|
| "🐄 Cattle Export" | cattle |
| "🐷 Pig Welfare" | pigs |
| "🐔 Hens & Chickens" | poultry |
| "🐑 Sheep Welfare" | sheep |
| "🐟 Fish Farming" | marine |
| "📋 Enforcement & Accountability" | general |

Plus action buttons:
- **Continue** (requires 1+ selection) → `focus_selection`
- **Skip — just submit quickly** → `personal_details`

### Behaviour
- Chips use checkbox-style UI (toggle on/off)
- Visual feedback for selected items (checkmark, highlighted)
- "Continue" button enabled only when 1+ items selected
- If only 1 topic selected, skips `focus_selection` → `topic_exploration`

---

## Stage: Focus Selection (NEW)

### Trigger
User selected 2+ topics in `initial_selection`

### Bot Message
```
Great choices! You've selected: [list of topics]

Which would you like to explore first?

I'll help you understand the issues and build your arguments. Each topic you 
explore will make your submission stronger.
```

### Chips Shown
Dynamic based on selections:

| Chip Label | Intent |
|------------|--------|
| "[emoji] [Topic 1]" | Focus on topic 1 |
| "[emoji] [Topic 2]" | Focus on topic 2 |
| "📋 Touch on all briefly" | Quick overview |
| "⚡ Skip to draft (use my selections)" | Generate draft |

Each chip leads to a UNIQUE path:
- Topic chips → `topic_exploration` for that specific topic
- "Touch on all" → Quick summary of all selected topics
- "Skip to draft" → `personal_details`

---

## Stage: Topic Selection

### Trigger
User is ready to pick topics

### Bot Message
```
Here are the six main topic areas. You can choose up to 3 to focus on:

🐄 **Cattle Export** - Live export suffering, calf welfare, pregnant cattle transport

🐷 **Pig Welfare** - Tail docking, sow stalls, CO2 stunning, living conditions

🐔 **Poultry Welfare** - Battery cages, broiler chicken conditions, turkey welfare

🐑 **Sheep Welfare** - Tail docking without pain relief

🐟 **Marine Welfare** - Fish farming density, humane handling

📋 **General Issues** - Government accountability, EU compliance, public opinion

Which topics matter most to you? (Select 1-3)
```

### Chips Shown
| Chip Label | Intent |
|------------|--------|
| "Cattle Export" | Select cattle topic |
| "Pig Welfare" | Select pig topic |
| "Poultry Welfare" | Select poultry topic |
| "Sheep Welfare" | Select sheep topic |
| "Marine Welfare" | Select marine topic |
| "General Issues" | Select general topic |
| "What are the worst issues?" | Wants prioritization help |
| "Where can I have most impact?" | Wants strategic guidance |

### Behaviour

1. **Selection tracking**: Each topic chip click adds to `selectedTopics[]`
2. **Confirmation after selection**: After 1+ selected, ask "Any others, or shall we dive in?"
3. **Max 3 topics**: After 3 selected, encourage moving on
4. **Free text interpretation**: Claude interprets typed messages to extract topic intent

### Response: After First Selection
```
Great choice! [Topic name] is an important issue.

Would you like to add another topic (you can choose up to 3), or shall we explore 
[Topic name] in detail?
```

### Response: "What are the worst issues?"
```
In terms of scale and suffering, these are arguably the most severe:

1. **Pig welfare** - 99% have tails docked, most live in intensive confinement
2. **Poultry** - Over 100 million birds slaughtered annually, many in poor conditions
3. **Live cattle export** - Animals endure long, stressful journeys

But "worst" can also mean where Ireland is most out of step with public opinion 
or EU standards. For that, pig tail docking and battery cages stand out.

What would you like to focus on?
```

### Response: "Where can I have most impact?"
```
Good strategic thinking! Here's where public pressure is most likely to work:

**High impact potential:**
- **Cattle export** - Already controversial, strong public opposition
- **Battery cages** - Clear EU direction toward phase-out
- **Government accountability** - Holding them to their 2021 promises

**Building momentum:**
- **Pig welfare** - Growing awareness of factory farming
- **CO2 stunning** - Emerging issue with clear alternatives

I'd suggest picking one high-impact topic and one you personally care most about.

Which resonates with you?
```

### Transitions

| Condition | Next Stage |
|-----------|------------|
| 1+ topics selected AND user confirms ready | `topic_exploration` |
| User asks meta-questions | Stay in `topic_selection` |

---

## Stage: Topic Exploration

### Trigger
Topics selected, now exploring each in depth

### Bot Message (entering topic)
```
Let's explore [Topic Name].

[Topic summary from knowledge base]

**What we're asking for:** [Core ask from knowledge base]

What aspects interest you most?
```

### Chips Shown

#### Topic-Specific Argument Chips
(Varies by topic - pulled from knowledgeBase.topics[topicId].arguments)

Example for Cattle Export:
| Chip Label | Intent |
|------------|--------|
| "Live export suffering" | Explore this argument |
| "Calf export age limits" | Explore this argument |
| "Pregnant cattle transport" | Explore this argument |
| "Economic arguments" | Explore this argument |

#### Exploration Chips (Global)
| Chip Label | Intent |
|------------|--------|
| "Tell me more" | Expand on last point |
| "What's the evidence?" | Provide citations/data |
| "What do opponents say?" | Present counterarguments |
| "Is this economically viable?" | Discuss feasibility |

#### Navigation Chips
| Chip Label | Intent |
|------------|--------|
| "Include this in my submission" | Add current argument to state |
| "Skip this" | Move past without including |
| "Next topic" | Move to next selected topic |
| "Back to topics" | Return to topic selection |
| "I'm ready to generate my draft" | Skip to draft generation |

### Behaviour

#### When user selects an argument chip:
```
[Argument detail from knowledge base]

**Evidence:** [Evidence points]

**Policy ask:** [Specific policy request]

Would you like to include this point in your submission?
```

#### When user clicks "Tell me more":
Expands on the last discussed point with additional context.

#### When user clicks "What's the evidence?":
```
Here's the evidence for [last point]:

• [Evidence item 1]
• [Evidence item 2]
• [Evidence item 3]

Sources include [source mentions from knowledge base].
```

#### When user clicks "What do opponents say?":
```
Fair question - it's important to understand all sides. Here are the main 
counterarguments:

**Argument:** [Counterargument from knowledge base]

**Response:** [How to address it from knowledge base]

Understanding these helps make your submission more robust.
```

#### When user clicks "Is this economically viable?":
```
Let's look at the economics:

[Economic viability content from knowledge base]

Key point: [Main economic takeaway]
```

#### When user clicks "Include this in my submission":
- Add argument to `selectedArguments[currentTopic]`
- Confirm: "Added! What else would you like to explore?"

#### Free text handling:
- Sent to Claude with current context
- Response generated based on knowledge base
- Any expressed preferences captured in `freeformNotes`

### Topic Completion
```
We've covered the main points on [Topic Name]. 

You've included [N] arguments in your submission:
• [Argument 1 label]
• [Argument 2 label]

[If more topics to explore:]
Ready to move on to [Next Topic Name]?

[If no more topics:]
Ready to add some personal details to strengthen your submission?
```

### Transitions

| Condition | Next Stage |
|-----------|------------|
| "Next topic" + more topics | `topic_exploration` (next topic) |
| "Next topic" + no more topics | `personal_details` |
| "I'm ready to generate my draft" | `personal_details` (if not collected) or `draft_generation` |
| "Back to topics" | `topic_selection` |

---

## Stage: Personal Details

### Trigger
Done exploring topics

### Bot Message
```
Excellent! You've built a strong foundation for your submission.

To make it more impactful, can you share a bit about yourself? Personal 
submissions carry more weight than anonymous ones.

What describes you best?
```

### Chips Shown
| Chip Label | Intent |
|------------|--------|
| "I live in Ireland" | Set location = ireland_resident |
| "I'm an Irish citizen abroad" | Set location = irish_abroad |
| "I work in agriculture/farming" | Set connection = agriculture |
| "I work in veterinary care" | Set connection = veterinary |
| "I'm a concerned consumer" | Set connection = consumer |
| "I work with an animal welfare organisation" | Set connection = animal_welfare_org |
| "Skip this" | Proceed without personal details |

### Behaviour

#### After location selection:
```
Thanks! [If Ireland:] Whereabouts in Ireland? (This is optional - you can skip 
if you prefer)

[If abroad:] That's great - showing that Irish people abroad care about this 
strengthens the message. Where are you based?
```

#### After connection selection:
```
Interesting! Would you like to add a brief detail about your work/experience? 
This can add credibility to your submission.

For example: "I've worked on dairy farms for 20 years" or "I'm a veterinary 
nurse in Cork"

(Type your response or skip)
```

### Chips After Detail Collection
| Chip Label | Intent |
|------------|--------|
| "That's all" | Proceed to draft |
| "Skip the details" | Proceed to draft |
| "Add more" | Continue collecting |

### Transitions

| Condition | Next Stage |
|-----------|------------|
| Details collected OR skipped | `draft_generation` |

---

## Stage: Draft Generation

### Trigger
Ready to generate

### Bot Message
```
Perfect! I'm now generating your personalised submission based on:

📋 **Topics:** [List selected topics]
✍️  **Key arguments:** [Count] points across your selected topics
👤 **About you:** [Summary of personal details or "Anonymous"]

This will take a few seconds...
```

### Loading State
Show typing indicator or loading spinner

### Action
1. Call Claude API with:
   - Full `submissionState`
   - Relevant `knowledgeBase` excerpts
   - Draft generation prompt template

2. Display result in DraftModal

### Transition
→ `draft_review`

---

## Stage: Draft Review

### Trigger
Draft generated

### Modal/Panel Display
```
📧 YOUR DRAFT SUBMISSION
━━━━━━━━━━━━━━━━━━━━━━━━

[Generated draft text]

━━━━━━━━━━━━━━━━━━━━━━━━

How does this look? You can refine it or send as-is.
```

### Chips Shown
| Chip Label | Intent |
|------------|--------|
| "Make it shorter" | Condense the draft |
| "Make it more formal" | Professional tone |
| "Make it more personal" | Warmer, more emotional |
| "Make it stronger" | More assertive language |
| "Add more evidence" | Include more data/citations |
| "Regenerate completely" | Start fresh |
| "I'm happy with this" | Proceed to send |

### Behaviour

#### Modification request:
1. Show loading state
2. Call Claude with modification prompt
3. Display updated draft
4. Return to review chips

#### "I'm happy with this":
Show final action buttons:

```
Great! Here's how to submit:

1. Click "Copy to clipboard" to copy your submission
2. Click "Open Gmail" to start a new email to the consultation
3. Paste your submission and send!

Don't forget to also fill in the official response form (optional but recommended):
[Link to response form]
```

### Final Action Buttons
| Button | Action |
|--------|--------|
| 📋 Copy to clipboard | Copies draft text |
| ✉️ Open Gmail | Opens compose with pre-filled recipient and subject |
| 📝 Official response form | Opens response form URL |

### Gmail Link Format
```
https://mail.google.com/mail/?view=cm&to=animalwelfareconsultation@agriculture.gov.ie&su=Submission%20to%20Animal%20Welfare%20Strategy%202026-2030
```

### Transitions

| Action | Result |
|--------|--------|
| Copy + Gmail | Stay in review (user may return) |
| "Add more topics" | → `topic_selection` |
| Close modal | Return to chat |

---

## Global Chips (Always Available)

These chips may appear in any stage:

| Chip Label | Intent | Behaviour |
|------------|--------|-----------|
| "Start over" | Reset conversation | Confirm, then reset to `opening` |
| "What stage am I at?" | Show progress | Display current stage and selections |
| "Show my selections" | Review choices | Display current `submissionState` summary |

---

## Error States

### Claude API Error
```
I'm having trouble connecting right now. You can:
• Try again in a moment
• Continue with the guided chips instead

[Retry] [Continue without AI]
```

### Empty Draft
```
I wasn't able to generate a draft. This usually means we need more content 
to work with.

[Go back and add more arguments] [Try generating anyway]
```

### Network Error
```
It looks like you're offline. Your conversation is saved - you can continue 
when you're back online.
```


