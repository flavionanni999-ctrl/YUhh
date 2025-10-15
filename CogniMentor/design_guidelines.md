# Design Guidelines: AI Study Assistant (Atlas AI-Inspired)

## Design Approach

**Selected Approach:** Design System with Atlas AI Reference Patterns

This educational productivity tool prioritizes clarity, focus, and efficiency for high school students. Drawing from Atlas AI's proven patterns combined with modern design system principles (Material Design + Notion-like workspace aesthetics), creating a clean, distraction-free study environment.

**Key Design Principles:**
- **Focus First:** Minimal visual noise to maintain student concentration
- **Contextual Clarity:** Always show what materials AI is using
- **Workspace Separation:** Clear visual distinction between Chat, Quiz, Study Guide, and Flashcard modes
- **Educational Integrity:** Design encourages learning, not just answer-getting

---

## Core Design Elements

### A. Color Palette

**Light Mode:**
- Primary Brand: 220 70% 50% (Professional blue for trust/education)
- Background: 0 0% 100% (Pure white for clarity)
- Surface: 220 15% 97% (Light gray for cards/panels)
- Border: 220 13% 91% (Subtle borders)
- Text Primary: 220 10% 20% (Near black for readability)
- Text Secondary: 220 9% 46% (Muted for labels)
- Success (Quiz correct): 142 71% 45% (Green)
- Warning (Review): 38 92% 50% (Orange)
- Error (Incorrect): 0 84% 60% (Red)

**Dark Mode:**
- Primary Brand: 220 70% 55% (Slightly lighter blue)
- Background: 220 15% 12% (Deep navy-gray)
- Surface: 220 15% 16% (Elevated surface)
- Border: 220 10% 25% (Subtle dark borders)
- Text Primary: 220 15% 95% (Near white)
- Text Secondary: 220 10% 65% (Muted light)

**Subject Color Coding (for material organization):**
- Math: 260 60% 55% (Purple)
- Science: 142 60% 50% (Green)
- Language: 30 80% 55% (Orange)
- History: 15 75% 50% (Red-orange)
- Default: Primary brand blue

### B. Typography

**Font Families:**
- Primary (UI): Inter or system-ui (-apple-system, BlinkMacSystemFont)
- Secondary (Content): "Plus Jakarta Sans" via Google Fonts for warmth
- Monospace (Code): "JetBrains Mono" for technical content

**Type Scale:**
- Hero/Page Title: text-4xl font-bold (36px)
- Section Headers: text-2xl font-semibold (24px)
- Card Titles: text-lg font-semibold (18px)
- Body: text-base (16px)
- Secondary/Labels: text-sm (14px)
- Captions: text-xs (12px)

**Hierarchy Rules:**
- Student questions: font-semibold
- AI responses: font-normal with subtle background
- Metadata (sources, dates): text-sm text-muted

### C. Layout System

**Spacing Primitives:** Tailwind units of 2, 3, 4, 6, 8, 12, 16, 20 (e.g., p-4, gap-6, mb-8)

**Grid Structure:**
```
Desktop Layout (>1024px):
├─ Sidebar: w-64 (256px fixed)
├─ Main Content: flex-1 (dynamic)
└─ Right Panel: w-80 (320px, contextual - shown for sources/history)

Tablet (768-1023px):
├─ Collapsible Sidebar: w-64 (overlay on demand)
└─ Main Content: w-full

Mobile (<768px):
└─ Full-width with bottom navigation + hamburger menu
```

**Container Max Widths:**
- Chat messages: max-w-3xl (centered)
- Quiz/Study Guide content: max-w-4xl
- Flashcard deck: max-w-6xl (allows 3-column grid on large screens)
- Material library grid: max-w-7xl

### D. Component Library

**Navigation Sidebar:**
- Logo/Header: h-16, border-b
- Workspace switcher: Pill-style tabs with icons (Chat, Quiz, Study Guide, Flashcard)
- Material library: Expandable tree view by subject
- Upload button: Primary CTA, sticky at bottom
- Language toggle: Flag icons (🇬🇧/🇫🇷) in top-right

**Chat Interface:**
- Message bubbles: User (right-aligned, primary bg), AI (left-aligned, surface bg)
- Input area: Sticky bottom, h-20, with file attachment icon
- Source citations: Small chips below AI responses linking to specific pages
- Streaming indicator: Animated dots while AI responds

**Material Cards:**
- Thumbnail preview (if PDF/image)
- File name truncated with tooltip
- Subject color-coded left border (4px)
- Metadata: Upload date, file size, page count
- Quick actions: View, Delete (hover state)
- Grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4

**Quiz Generator:**
- Settings panel: Question count, difficulty, question types (multiple choice, true/false, short answer)
- Question cards: Numbered, with option buttons (A/B/C/D)
- Submit button: Primary, disabled until all answered
- Results view: Score badge, question-by-question breakdown with explanations

**Study Guide:**
- Hierarchical outline format (H2, H3, bullet lists)
- Collapsible sections for each chapter/topic
- Export button (PDF, Markdown) in header
- Print-optimized styling

**Flashcard Deck:**
- Card view: 3D flip animation on click
- Deck navigation: Arrow keys + buttons
- Progress indicator: "12 / 45" cards reviewed
- Mastery tracking: Color-coded (red=new, yellow=learning, green=mastered)
- Grid view option: See all cards at once (grid-cols-2 lg:grid-cols-3)

**File Upload:**
- Drag-and-drop zone: Dashed border, hover state with primary color
- Multi-file support with progress bars
- Supported formats badge: "PDF, DOCX, JPG, PNG"
- Processing status: Spinner → Checkmark when indexed

**Conversation History (Right Panel):**
- Chronological list of past chats
- Search functionality at top
- Preview snippet (first 50 chars)
- Date stamps
- Click to restore conversation

### E. Animations

Use sparingly for purposeful feedback only:

**Essential Animations:**
- Page transitions: Fade (150ms)
- Sidebar collapse/expand: Slide (200ms ease-in-out)
- Flashcard flip: 3D rotate (300ms)
- Message appearance: Slide-up + fade (200ms)
- File upload progress: Linear indeterminate bar
- Loading states: Subtle pulse on skeleton screens

**No Animations For:**
- Hover states (instant color change only)
- Button clicks (rely on browser defaults)
- Scroll effects
- Background patterns

---

## Workspace-Specific Patterns

**Chat Workspace:**
- Full-height scrollable message area
- Persistent input bar at bottom
- Context panel (right side) shows active materials
- "New Chat" button in sidebar

**Quiz Workspace:**
- Two-panel layout: Settings (left) → Preview/Take Quiz (right)
- Question counter at top
- Timer (optional, user-configurable)
- Immediate feedback mode toggle

**Study Guide Workspace:**
- Table of contents sidebar (auto-generated from headings)
- Main content area with generous line-height (1.7)
- Highlight and annotate tools in toolbar
- Export options always visible

**Flashcard Workspace:**
- Mastery dashboard at top (pie chart of learning progress)
- Study mode: Single card centered, large text
- Review mode: Show answer automatically after 3s
- Shuffle and reset deck buttons

---

## Accessibility & Localization

**Language Switching:**
- Toggle in top-right corner (persistent across all views)
- Instant UI translation (no page reload)
- AI responses in selected language
- Saved conversations maintain original language

**Accessibility:**
- All form inputs have visible labels
- Keyboard navigation: Tab through all interactive elements
- Focus indicators: 2px ring in primary color
- ARIA labels for icon-only buttons
- Color contrast: AAA standard (7:1 for body text)
- Screen reader announcements for AI responses

---

## Images

**Hero Section:** No large hero image. This is a productivity tool, not a marketing page. Start immediately with functional interface (sidebar + workspace).

**Contextual Images:**
- **Empty States:** Illustration of student at desk when no materials uploaded (friendly, encouraging tone)
- **Material Thumbnails:** Auto-generated from PDF/image uploads
- **Subject Icons:** Simple line icons for Math (calculator), Science (beaker), Language (book), History (scroll)
- **Avatar Placeholders:** Geometric shapes with initials for user profile

All illustrations should use the primary color palette with a clean, friendly style (similar to Undraw or Storyset illustrations, but simplified).