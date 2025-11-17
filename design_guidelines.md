# Design Guidelines: Gesture-Controlled Gmail Sorter

## Design Approach
**System:** Material Design with custom gesture interface components
**Rationale:** Utility-focused email management app requiring clear visual feedback, minimal distractions, and custom gesture tracking elements. Material Design provides solid foundation for cards and feedback while allowing custom gesture UI.

## Core Design Principles
1. **Clarity Over Decoration:** Every visual element serves the gesture interaction
2. **Immediate Feedback:** User always knows where their hand is and what action will trigger
3. **Spatial Consistency:** Corner regions maintain fixed positions and visual treatment
4. **Focus Hierarchy:** Email card is hero, everything else is supporting context

## Layout System

**Spacing Units:** Tailwind units of 2, 4, 8, and 16 (p-2, h-8, m-4, p-16, etc.)

**Full Viewport Layout:**
- App occupies full screen (100vh, 100vw) - no scrolling
- Four fixed corners for category zones
- Center region (60% of viewport) for email card
- Each corner has detection zone of ~25% viewport area

**Grid Structure:**
```
[Important]              [Reply]
    
         [Email Card]
         
[Unsubscribe]           [Trash]
```

## Typography

**Font Family:** 
- Primary: Inter (Google Fonts) for UI elements
- Email Content: System fonts for authenticity

**Hierarchy:**
- Email Subject: text-xl font-semibold
- Sender Name: text-base font-medium
- Email Preview: text-sm font-normal
- Corner Labels: text-xs font-semibold uppercase tracking-wide
- Timestamps: text-xs font-normal

## Component Library

### Email Card (Center)
- Floating card with elevation (shadow-2xl)
- Max width: 600px, min-height: 400px
- Rounded corners: rounded-2xl
- Padding: p-8
- Structure: Sender avatar/icon → Subject → Preview (3-4 lines) → Timestamp
- White background with subtle border

### Corner Category Zones
- Fixed positioned in each corner
- Size: 120x120px active zone, 80x80px visual indicator
- Icon + Label layout (vertical stack)
- Icons: Material Icons (Star for Important, Reply arrow, Unsubscribe, Trash)
- Spacing from edge: m-8

**Visual States:**
- Default: Semi-transparent overlay (opacity-40)
- Hand Hovering: Glowing border, scale-110 transform, opacity-80
- Dwell Progress: Radial progress indicator around icon (0-100%)
- Completed: Brief pulse animation, opacity-100

### Hand Position Indicator
- Small circular cursor (w-6 h-6) following hand position
- Soft glow effect (shadow-lg with spread)
- Smooth tracking with CSS transitions (transition-all duration-75)
- Visible over all content (z-50)

### Gmail Connect Button (Pre-Auth)
- Positioned in top-right corner (replacing Reply category)
- Primary button style with Google branding colors reference
- Size: px-6 py-3
- Text: "Connect Gmail" with Gmail icon
- Rounded: rounded-lg

### Skip Button
- Minimal icon button (outline only)
- Positioned bottom-center of email card
- Size: w-10 h-10
- Icon: Forward/Next arrow
- Hover: subtle scale and border enhancement

### Undo Feedback
- Toast notification appearing top-center
- Duration: 3 seconds
- Text: "Action undone" with checkmark
- Dismissible with fade animation

## Animations

**Critical Animations Only:**

1. **Card Sort Transition:**
   - Duration: 600ms ease-out
   - Email card flies from center to target corner
   - Scale down during flight (scale from 1 to 0.3)
   - Fade out opacity
   - New card fades in from center immediately after

2. **Dwell Progress:**
   - Circular progress ring around corner icon
   - Duration: 1.5 seconds (dwell time)
   - Smooth fill animation

3. **Undo Return:**
   - Card flies back from corner to center
   - Duration: 400ms ease-in
   - Scale up from 0.3 to 1

4. **Hand Cursor:**
   - Smooth position tracking (75ms transition)
   - No easing for natural feel

## Visual Feedback System

**Corner Highlight States:**
- Inactive: Subtle outline, low opacity
- Active (hand present): Bright glow, increased opacity, pulsing border
- Triggered: Brief flash, then card animation begins

**Connection States:**
- Loading: Spinner in center
- Error: Red toast notification top-center
- Success: Green checkmark, fade to main interface

## Accessibility & Clarity

- High contrast for corner labels and icons
- Clear visual boundaries for gesture zones
- Keyboard shortcut overlay (toggle with '?' key): I=Important, R=Reply, U=Unsubscribe, T=Trash, S=Skip, Z=Undo
- Camera permission prompt with clear explanation
- Webcam feed thumbnail (small, bottom-left, 160x120px) for hand tracking verification

## Images

**No hero images needed.** This is a full-screen utility application where every pixel serves the gesture interaction. The email card displays sender avatars (generated from initials if no profile picture) as the only imagery.