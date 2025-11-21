# Discord Roblox Whitelist Bot - Design Guidelines

## Design Approach
**System Selected:** Material Design with Discord-inspired elements
**Rationale:** This is a utility-focused bot management interface requiring clear data display, efficient workflows, and familiar Discord-native aesthetics. Material Design provides robust patterns for dashboards, data tables, and forms while maintaining consistency with Discord's existing UI paradigms.

## Core Design Principles
1. **Clarity over decoration** - Information hierarchy is paramount
2. **Discord-native feel** - Users should feel at home in Discord's ecosystem
3. **Instant feedback** - All actions provide immediate visual confirmation
4. **Efficient workflows** - Minimize clicks for common tasks

## Typography System
**Font Families:**
- Primary: 'Inter' (all UI elements, headings, body text)
- Monospace: 'JetBrains Mono' (user IDs, tokens, file names)

**Type Scale:**
- Page Headers: text-2xl font-bold (24px)
- Section Headers: text-lg font-semibold (18px)
- Body Text: text-base font-medium (16px)
- Labels/Metadata: text-sm font-normal (14px)
- Small Text/Timestamps: text-xs (12px)

## Layout System
**Spacing Primitives:** Use Tailwind units of 2, 4, 6, and 8
- Component padding: p-4, p-6
- Section spacing: gap-4, gap-6, space-y-8
- Card margins: m-4, m-6
- Icon spacing: mr-2, ml-2

**Container Structure:**
- Max width: max-w-6xl for main content area
- Sidebar: Fixed width w-64
- Content grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 for stats/cards

## Component Library

### Navigation
**Left Sidebar:**
- Fixed navigation with bot logo at top
- Menu items: Dashboard, Purchases, Whitelist Manager, Settings
- Each item with icon (from Heroicons) + label
- Active state indicator (left border accent)
- Compact footer with bot status indicator

### Dashboard Components
**Stats Cards (3-column grid):**
- Total Purchases count with trend indicator
- Active Whitelists count
- Recent Activity counter
- Each card: rounded-lg, p-6, with icon, large number, small label

**Purchase History Table:**
- Columns: User, Discord ID, Purchase Date, Status, Actions
- Zebra striping for rows
- Inline action buttons: "Send Model", "View Details"
- Search/filter bar above table
- Pagination at bottom

**Whitelist Panel:**
- Two-column layout: "User's Slots" | "Actions"
- Visual slot indicator (2/2 filled)
- Add/Remove user buttons with input field
- List display showing whitelisted users with avatar thumbnails

### Forms & Inputs
**Input Fields:**
- Labels above inputs, text-sm font-medium
- Input height: h-10
- Border radius: rounded-md
- Focus state: ring-2 ring-offset-2

**Buttons:**
- Primary: Full-width or auto-width, h-10, px-6, rounded-md
- Secondary: Same size, bordered variant
- Icon buttons: Square, h-10 w-10, rounded-md
- Disabled state: reduced opacity-50

### Data Display
**User Cards:**
- Horizontal layout: Avatar (h-12 w-12, rounded-full) | User info | Status badge
- Info: Username (text-base font-semibold), Discord tag (text-sm text-gray-500)
- Status badges: Small pill shape, rounded-full, px-3, py-1, text-xs

**File Delivery Status:**
- Progress indicator for file sending
- Checkmark icon for completed deliveries
- Error state with retry button

### Modals & Overlays
**Confirmation Dialogs:**
- Centered overlay with backdrop blur
- Card style: max-w-md, rounded-lg, p-6
- Title, description, action buttons (Cancel | Confirm)

**Settings Panel:**
- Tab navigation for sections (General, Roblox Integration, Notifications)
- Form sections with clear dividers
- Toggle switches for enable/disable options

## Interaction Patterns
**Loading States:**
- Skeleton loaders for tables and cards
- Spinner for action buttons
- Progress bars for file operations

**Notifications:**
- Toast messages (top-right corner)
- Auto-dismiss after 5 seconds
- Icons indicating success/error/info

**Empty States:**
- Centered message with icon
- Helpful text explaining what to do
- Primary action button to get started

## Bot-Specific Features
**Purchase Verification Flow:**
1. Search bar to lookup Roblox username
2. Results display with gamepass verification status
3. "Send Model" action with confirmation
4. Real-time delivery status updates

**Whitelist Management:**
- Drag-and-drop to reorder whitelisted users
- Quick actions menu (three dots) per user
- Bulk operations toolbar when multiple selected

## Accessibility
- All interactive elements keyboard navigable
- Focus indicators on all inputs and buttons
- ARIA labels for icon-only buttons
- Status messages announced to screen readers

## Visual Rhythm
- Consistent card elevation (shadow-sm)
- Uniform border radius (rounded-lg for cards, rounded-md for inputs)
- Cohesive spacing between sections (space-y-8)
- Balanced density - not too cramped, not too sparse