# UI/UX Specifications

This document defines the visual design and user experience for the Animal Welfare Submission Assistant.

---

## Design Philosophy

- **Clean and approachable** - Not clinical or corporate
- **Trust-building** - Users are sharing views on sensitive topics
- **Conversational** - Feels like chatting with a helpful guide
- **Accessible** - Works for all users, including mobile

---

## Color Palette

### Primary Colors
| Token | Value | Usage |
|-------|-------|-------|
| `--color-primary` | `#2D6A4F` | Primary green (CTA buttons, links) |
| `--color-primary-dark` | `#1B4332` | Hover states |
| `--color-primary-light` | `#40916C` | Secondary accents |

### Neutral Colors
| Token | Value | Usage |
|-------|-------|-------|
| `--color-bg` | `#FAFAFA` | Page background |
| `--color-surface` | `#FFFFFF` | Cards, message bubbles |
| `--color-text` | `#1A1A1A` | Primary text |
| `--color-text-muted` | `#666666` | Secondary text |
| `--color-border` | `#E5E5E5` | Dividers, borders |

### Accent Colors
| Token | Value | Usage |
|-------|-------|-------|
| `--color-user-bubble` | `#2D6A4F` | User message background |
| `--color-user-text` | `#FFFFFF` | User message text |
| `--color-bot-bubble` | `#F0F4F1` | Bot message background |
| `--color-chip` | `#E8F5E9` | Chip background |
| `--color-chip-border` | `#81C784` | Chip border |

---

## Typography

### Font Stack
```css
--font-primary: 'Nunito', 'Segoe UI', system-ui, sans-serif;
--font-mono: 'JetBrains Mono', 'Consolas', monospace;
```

### Type Scale
| Element | Size | Weight | Line Height |
|---------|------|--------|-------------|
| H1 | 28px | 700 | 1.2 |
| H2 | 22px | 600 | 1.3 |
| Body | 16px | 400 | 1.5 |
| Small | 14px | 400 | 1.4 |
| Chip | 14px | 500 | 1.2 |

---

## Component Specifications

### Chat Container
```
┌────────────────────────────────┐
│  🐾 Animal Welfare Assistant   │  Header (fixed)
├────────────────────────────────┤
│                                │
│  ┌──────────────────┐          │
│  │ Bot message      │          │  Messages scroll
│  └──────────────────┘          │
│                                │
│          ┌──────────────────┐  │
│          │ User message     │  │
│          └──────────────────┘  │
│                                │
│  ┌──────────────────┐          │
│  │ Bot message      │          │
│  │ [Chip] [Chip]    │          │
│  │ [Chip] [Chip]    │          │
│  └──────────────────┘          │
│                                │
├────────────────────────────────┤
│ [Type message...        ] [→]  │  Input (fixed)
└────────────────────────────────┘
```

### Message Bubbles

**Bot Message:**
- Background: `#F0F4F1`
- Border-radius: `0 16px 16px 16px`
- Padding: `16px`
- Max-width: `80%`
- Align: left

**User Message:**
- Background: `#2D6A4F`
- Text: white
- Border-radius: `16px 0 16px 16px`
- Padding: `12px 16px`
- Max-width: `70%`
- Align: right

### Chips

```css
.chip {
  display: inline-flex;
  padding: 8px 16px;
  margin: 4px;
  background: #E8F5E9;
  border: 1px solid #81C784;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  color: #2D6A4F;
  cursor: pointer;
  transition: all 0.15s ease;
}

.chip:hover {
  background: #C8E6C9;
  border-color: #66BB6A;
}

.chip:active {
  transform: scale(0.98);
}
```

### Input Area

- Fixed to bottom
- Background: white with subtle shadow
- Input field: full width minus button
- Send button: circular, primary color
- Padding: 12px 16px

---

## Animations

### Message Appear
```css
@keyframes messageSlide {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.message {
  animation: messageSlide 0.3s ease-out;
}
```

### Typing Indicator
Three animated dots indicating bot is "typing"
```css
.typing-dot {
  animation: bounce 1.4s ease-in-out infinite;
}
.typing-dot:nth-child(2) { animation-delay: 0.2s; }
.typing-dot:nth-child(3) { animation-delay: 0.4s; }
```

### Chip Hover
Subtle scale and color shift on hover

---

## Responsive Breakpoints

| Breakpoint | Width | Adjustments |
|------------|-------|-------------|
| Mobile | < 640px | Full width, smaller text |
| Tablet | 640-1024px | Centered container, 700px max |
| Desktop | > 1024px | Centered container, 800px max |

### Mobile Adjustments
- Message max-width: 90%
- Chips wrap more aggressively
- Modal becomes full-screen
- Input padding reduced

---

## Draft Modal

```
┌────────────────────────────────────────┐
│                              [×] Close │
│                                        │
│  📧 Your Draft Submission              │
│  ─────────────────────────────         │
│                                        │
│  [Draft text content here...           │
│   Multiple paragraphs displayed        │
│   in a readable format with good       │
│   line height and spacing...]          │
│                                        │
│  ─────────────────────────────         │
│                                        │
│  [Shorter] [Formal] [Personal] [Strong]│
│  [More evidence] [Regenerate]          │
│                                        │
│  ─────────────────────────────         │
│                                        │
│  [📋 Copy to clipboard]  [✉️ Open Gmail]│
│                                        │
└────────────────────────────────────────┘
```

---

## Loading States

### Generating Response
- Show typing indicator (3 dots)
- Disable input field
- Show subtle loading text

### Generating Draft
- Full-screen or modal overlay
- Animated spinner
- "Generating your submission..." text
- Progress indication if possible

### Error State
- Red accent color
- Clear error message
- Retry button
- Option to continue without AI

---

## Accessibility

- Color contrast: WCAG AA minimum (4.5:1)
- Focus indicators: visible on all interactive elements
- Keyboard navigation: full support
- Screen reader: semantic HTML, ARIA labels
- Motion: respect `prefers-reduced-motion`

---

## Empty States

### Initial Load
Welcome message appears immediately - no empty state needed

### No Topics Selected
"You haven't selected any topics yet. Choose 1-3 to focus on."

### No Arguments Selected
"You haven't added any arguments to your submission yet. Explore the topics to find what resonates with you."


