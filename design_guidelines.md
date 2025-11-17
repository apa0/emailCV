# Design Guidelines: GestureMail - Retro Gesture-Controlled Email Sorter

## Design Approach
**System:** Retro 70s/80s Computing Nostalgia with Modern Gesture Interface
**Rationale:** Warm, human-centered email management inspired by Tavus.io's vintage aesthetic. Combines nostalgic design language with cutting-edge hand tracking technology for a friendly, approachable experience.

## Core Design Principles
1. **Warmth Over Clinical:** Cream backgrounds, soft edges, human touches
2. **Vintage Typography:** Serif headings evoke classic computing, clean sans-serif for readability
3. **Tactile Interactions:** Buttons feel pressable, corners feel magnetic
4. **Retro Color Story:** Warm greens, muted pastels, dark browns - no harsh blues or grays
5. **Organic Shapes:** Generous rounded corners, pill-shaped buttons, circular elements

## Color Palette

**Backgrounds:**
- Primary Background: Warm cream/beige (#FAF8F3)
- Card Background: Soft white with warm undertone (#FFFDF7)
- Subtle Accent Background: Light peach/pink (#FFF5E6)

**Text Colors:**
- Primary Text: Rich dark brown (#2B1810)
- Secondary Text: Medium warm brown (#5C4033)
- Muted Text: Soft brown (#8B7355)

**Accent Colors:**
- Primary Action: Warm sage green (#7FA878)
- Primary Hover: Deeper sage (#6B8E6B)
- Success: Soft mint green (#A8D5A8)
- Warning: Warm apricot (#F4B860)
- Error: Muted terracotta (#D87C5C)

**Corner Category Colors:**
- Top-Left (Reply): Soft lavender (#B8A8D8)
- Top-Right (Important): Warm gold (#E8C468)
- Bottom-Left (Read Later): Calm sky blue (#8CB8D8)
- Bottom-Right (Trash): Muted coral (#E89878)

## Typography

**Font Stack:**
- **Headings (Serif):** 'Libre Baskerville', Georgia, serif
  - Use for: Page titles, email subjects, corner labels
  - Weights: 400 (regular), 700 (bold)
  - Style: Classic, readable, vintage computer terminals
  
- **Body (Sans-Serif):** 'DM Sans', -apple-system, sans-serif
  - Use for: Body text, email previews, UI elements
  - Weights: 400 (regular), 500 (medium), 600 (semibold)
  - Style: Clean, friendly, modern readability

**Type Scale:**
- Hero Title: 3.5rem (56px) - Libre Baskerville bold
- Page Title: 2.5rem (40px) - Libre Baskerville bold
- Section Header: 1.75rem (28px) - Libre Baskerville regular
- Email Subject: 1.25rem (20px) - Libre Baskerville regular
- Body Large: 1.125rem (18px) - DM Sans regular
- Body: 1rem (16px) - DM Sans regular
- Body Small: 0.875rem (14px) - DM Sans regular
- Caption: 0.75rem (12px) - DM Sans medium, uppercase, letter-spacing

## Layout System

**Spacing Philosophy:**
- Generous breathing room between elements
- Organic, asymmetric layouts where appropriate
- Visual hierarchy through size and weight, not just color

**Spacing Scale:**
- Tight: 0.5rem (8px) - Within button groups
- Cozy: 1rem (16px) - Between related elements
- Comfortable: 1.5rem (24px) - Between UI sections
- Spacious: 2rem (32px) - Between major sections
- Generous: 3rem (48px) - Page margins

**Full Viewport Layout:**
- App occupies full screen (100vh, 100vw) - no scrolling
- Four fixed corners for category zones
- Center region (60% of viewport) for email card
- Each corner has detection zone of ~25% viewport area

## Component Design

### Buttons

**Primary Button (Pill Shape):**
- Border radius: 100px (full pill)
- Padding: 0.875rem 2rem (14px 32px)
- Font: DM Sans, 500 weight, 1rem
- Background: Warm sage green (#7FA878)
- Text: White
- Hover: Scale(1.02), deeper green, subtle shadow
- Active: Scale(0.98), even deeper green
- Transition: all 150ms ease-out

**Secondary Button:**
- Same shape as primary
- Background: Transparent
- Border: 2px solid warm brown (#5C4033)
- Text: Warm brown
- Hover: Background warm cream, scale(1.02)
- Active: Scale(0.98)

**Ghost Button:**
- Same shape, no border
- Background: Transparent
- Text: Warm brown
- Hover: Background light cream
- Active: Slightly darker cream

### Email Card (Center)

**Structure:**
- Max width: 640px
- Min height: 480px
- Border radius: 24px (organic, soft corners)
- Padding: 2.5rem (40px)
- Background: Soft white (#FFFDF7)
- Border: 3px solid warm cream (#F0EBE3)
- Shadow: Soft, warm shadow (not harsh gray)
  - box-shadow: 0 8px 32px rgba(43, 24, 16, 0.08)

**Content Layout:**
- Sender info with vintage circular avatar (80px)
- Subject in Libre Baskerville (1.25rem)
- Preview text in DM Sans (1rem, line-height 1.6)
- Timestamp in caption style
- Generous line-height (1.6-1.8) for readability

### Corner Category Zones

**Visual Treatment:**
- Size: 140x140px visual area
- Border radius: 20px (softer than modern sharp corners)
- Background: Semi-transparent category color (opacity: 0.15)
- Border: 3px solid category color (opacity: 0.3)
- Icon size: 40px
- Label: Libre Baskerville, 0.875rem, category color

**States:**
- Default: Subtle presence, low opacity
- Hand Hovering: 
  - Scale(1.08)
  - Opacity increases to 0.35 background
  - Border opacity to 0.6
  - Gentle pulsing glow
- Dwell Progress:
  - Circular progress ring (5px thick)
  - Warm gradient matching category color
  - Smooth 0-100% fill over 1.5s
- Triggered:
  - Brief scale(1.15) pulse
  - Full opacity flash
  - Card flies to corner

### Hand Skeleton Visualization

**Blue Skeleton Style:**
- Dots at 21 hand landmarks:
  - Fingertips: 6px diameter circles
  - Joints/knuckles: 4px diameter circles
- Connecting lines: 3px thick, rounded caps
- Color: Soft retro blue (#6B9BD8)
- Opacity: 80% (semi-transparent overlay)
- Layer: Behind cursor dot, above webcam

### Hand Cursor

**Design:**
- Size: 24px diameter circle
- Background: Warm sage green (#7FA878)
- Border: 3px solid white
- Shadow: 0 4px 12px rgba(127, 168, 120, 0.4)
- Smooth tracking: transition 75ms linear

### Statistics Dashboard

**Chart Style:**
- Retro bar charts with rounded tops
- Warm color palette for data visualization
- Grid lines in muted brown (very subtle)
- Numbers in Libre Baskerville
- Labels in DM Sans

**Cards:**
- Same treatment as email card
- Generous padding and spacing
- Soft shadows, warm backgrounds

## Animations & Interactions

**Philosophy:** Everything feels tactile and responsive, like physical buttons

**Button Interactions:**
- Hover: Scale(1.02), 150ms ease-out
- Active/Press: Scale(0.98), 100ms ease-in
- Release: Return to normal, 150ms ease-out
- Focus: Warm glow outline (not harsh blue)

**Card Sort Transition:**
- Duration: 650ms ease-out
- Email card flies from center to target corner
- Scale: 1 → 0.25 during flight
- Rotation: Subtle 5deg tilt toward corner
- Opacity: 1 → 0
- Next card: Fade in with gentle scale (0.95 → 1) over 400ms

**Corner Hover Feedback:**
- Entry: 200ms ease-out scale and opacity
- Dwell progress: Smooth 1500ms linear fill
- Exit: 150ms ease-in return to default

**Page Transitions:**
- Soft fade transitions (300ms)
- No harsh cuts or slides
- Gentle scale on page elements (0.98 → 1)

## Accessibility

**Keyboard Shortcuts:**
- 1-4: Corner actions
- S: Skip
- U: Undo
- ?: Help dialog
- Visual indicator: Warm toast notification

**Focus States:**
- Warm sage green outline (3px)
- No harsh blue browser defaults
- Visible on all interactive elements

**Contrast:**
- All text meets WCAG AA standards
- Warm colors chosen for readability
- No pure black or pure white

## Voice & Tone

**Visual Language:**
- Friendly, not corporate
- Warm, not clinical
- Nostalgic, not outdated
- Human, not robotic
- Playful, not silly

**Copy Style:**
- Conversational and warm
- "Sort your email like it's 1982" vibes
- Encouraging, not demanding
- Examples:
  - "Let's sort some email!" not "Process inbox"
  - "Nice work!" not "Task completed"
  - "Oops, want to undo?" not "Action failed"

## Special Touches

**Micro-interactions:**
- Buttons have subtle shadow shift on press
- Cards have gentle hover lift
- Success states show warm checkmarks
- Loading states use retro spinner (not modern infinite)

**Rounded Everything:**
- Buttons: Full pill (border-radius: 100px)
- Cards: Generous (border-radius: 24px)
- Corners: Soft (border-radius: 20px)
- Avatars: Perfect circles
- Badges: Pills (border-radius: 100px)

**No Sharp Edges:**
- All borders have at least 8px radius
- Embrace organic, friendly shapes
- Modern sharp corners are for spreadsheets, not this app

---

This design system creates a warm, inviting email sorting experience that feels like stepping back to a friendlier era of computing while using cutting-edge gesture technology.
