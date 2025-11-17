# GestureMail - Gesture-Controlled Gmail Sorter

## Overview

GestureMail is a production-ready gesture-controlled Gmail inbox manager using webcam-based hand tracking (MediaPipe Hands library) to sort emails into four customizable categories. The application features a complete retro 70s/80s computing aesthetic inspired by Tavus.io, with warm cream backgrounds, vintage serif typography (Libre Baskerville), and tactile pill-shaped buttons. Users can customize corner actions with their own Gmail labels, use keyboard shortcuts for accessibility, view expanded email previews, process emails in batch mode, and track sorting statistics with live updates. Includes demo mode with mock data when Gmail API scopes are unavailable.

## Production Features

All six production features are fully implemented and tested:

1. **Database Schema & Storage** - PostgreSQL tables for user preferences (corner category customization) and sorting statistics (action tracking with timestamps)
2. **Customizable Corner Categories** - Users can select any Gmail label for each corner zone via settings dialog
3. **Keyboard Shortcuts** - Complete keyboard support (1-4 for corners, S for skip, U for undo, ? for help)
4. **Email Preview Expansion** - Expand/collapse functionality to view full email content before sorting
5. **Batch Processing Mode** - High-speed email sorting with auto-advance and progress counter
6. **Statistics Dashboard** - Analytics page with charts showing sorting patterns, productivity metrics, and recent activity

## Recent Changes (November 17, 2024)

**Production Build Fix (MediaPipe Migration):**
- **Resolved Production Bundling Issue**: Migrated from legacy `@mediapipe/hands` to modern `@mediapipe/tasks-vision` API to fix "undefined is not a constructor" error in production builds
- **Modern API Integration**: Now using `HandLandmarker` with `FilesetResolver` instead of legacy `Hands` class
- **Improved Bundling**: New API works properly with Vite's production bundler without requiring configuration changes
- **Performance**: Using `requestAnimationFrame` loop with `detectForVideo()` for efficient frame processing
- **Maintained Functionality**: All hand tracking features preserved - mirrored landmarks, corner detection, thumbs-down gesture

**Retro Design System (Complete Redesign):**
- **Tavus.io-Inspired Aesthetic**: Complete retro 70s/80s computing nostalgia with warm, organic feel
- **Color Palette**: Warm cream backgrounds (#FAF8F3), dark brown text (#2B1810), warm sage green accents (#7FA878), muted terracotta for destructive actions
- **Typography**: Libre Baskerville serif for headings, DM Sans for body text, increased line-height for readability
- **Tactile Interactions**: Pill-shaped buttons (rounded-full) with warm glow effects, subtle scale transforms on hover
- **Corner Zones**: Distinct warm colors - lavender (top-left), gold (top-right), sky blue (bottom-left), coral (bottom-right)
- **Component Updates**: Generous rounded corners (rounded-3xl) on cards, warm shadows, retro progress rings
- **No Emoji Policy**: All emoji removed from UI per design guidelines - using text and Lucide icons only

**Critical Fixes:**
- **Per-User Statistics & Preferences**: Fixed major bug where all users shared the same statistics. Now each Gmail account has separate stats and preferences using their email address as user ID
- **Real Gmail Integration**: Enabled actual Gmail API calls (were previously commented out). Emails are now actually moved to labels/folders in Gmail
- **Live Statistics**: Added auto-refresh (every 2 seconds) to Statistics page with "Live Updates" indicator

**UI/UX Improvements:**
- **Full-screen Camera Background**: Webcam feed now covers entire viewport as immersive background
- **Mirrored Motion Tracking**: Hand movements mirror naturally (like looking in a mirror) for intuitive interaction
- **Fixed Dwell Detection**: Resolved timer reset bug - countdown now works correctly for corner selection
- **Demo Mode by Default**: Application now shows demo mode with gesture interface immediately, making authentication optional for testing

**Updated Corner Categories**:
- **Top-left**: "Needs reply" → Action queue for recruiters, friends, brand deals, school/work (Gmail label: Reply)
- **Top-right**: "Important keep" → Bank statements, receipts, tickets, contracts, invoices (Gmail label: IMPORTANT)
- **Bottom-left**: "Newsletters & read later" → Updates, promos, Substack, YouTube, product updates (Gmail label: Read later)
- **Bottom-right**: "Trash" → Spam and unwanted newsletters (Gmail trash)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state, React hooks for local state
- **UI Framework**: Radix UI primitives with custom shadcn/ui components
- **Styling**: Tailwind CSS with custom retro design tokens inspired by Tavus.io (warm cream backgrounds, vintage serif fonts, tactile pill-shaped buttons)
- **Animation**: Framer Motion for gesture feedback, card animations, and visual transitions

**Key Design Decisions**:
- Full viewport layout (no scrolling) to maintain focus on gesture interaction
- Four fixed corner detection zones (25% of viewport each)
- Center-focused email card (60% viewport, max 600px width)
- Dwell-time detection pattern (1.5 seconds hover to trigger action)
- Real-time visual feedback through animated progress rings and hand cursor overlay

### Hand Tracking System

**Library**: MediaPipe Tasks Vision (modern API, browser-based)
- Runs entirely in the browser for privacy and low latency
- Uses `HandLandmarker` with GPU acceleration for real-time detection
- Tracks single hand with index finger tip as cursor position
- Normalized coordinates (0-1) mapped to viewport
- Gesture detection for thumbs-down undo action
- Processes video frames via `requestAnimationFrame` loop

**Detection Zones** (Customizable):
- Top-left (25% threshold): Default = Needs reply (customizable via settings)
- Top-right (25% threshold): Default = Important keep (customizable via settings)
- Bottom-left (25% threshold): Default = Newsletters & read later (customizable via settings)
- Bottom-right (25% threshold): Default = Trash (customizable via settings)

**Rationale**: Browser-based hand tracking eliminates server processing, provides immediate feedback, and maintains user privacy by keeping video data client-side.

### Backend Architecture

**Framework**: Express.js with TypeScript
- **Development Server**: Vite for hot module replacement and fast builds
- **API Routes**: RESTful endpoints for Gmail operations
- **Session Management**: Connect-pg-simple for session storage (prepared for PostgreSQL)

**API Endpoints**:
- `GET /api/gmail/status` - Check Gmail connection status
- `GET /api/gmail/messages` - Fetch inbox messages with automatic fallback to demo mode
- `GET /api/gmail/labels` - Fetch available Gmail labels for customization
- `POST /api/gmail/label` - Apply labels/actions to messages and record statistics
- `POST /api/gmail/undo` - Reverse last action
- `GET /api/preferences` - Get user preferences for corner customization
- `POST /api/preferences` - Save user preferences for corner customization
- `GET /api/stats` - Get sorting statistics history
- `GET /api/statistics/summary` - Get statistics summary (total, by action, by corner)

**Rationale**: Minimal backend footprint with server only handling Gmail API calls and authentication. Client handles all gesture processing and UI logic.

### Data Storage

**Database**: PostgreSQL (via Neon serverless)
- **ORM**: Drizzle ORM with type-safe queries
- **Schema Management**: Drizzle Kit for migrations
- **Current Usage**: Session storage and user data
- **Future Extensions**: Prepared for storing action history, user preferences

**Rationale**: Drizzle provides excellent TypeScript support and minimal overhead. PostgreSQL chosen for relational data structure and Replit compatibility.

### Gmail Integration Pattern

**Authentication**: Direct Google OAuth2
- Custom OAuth implementation using googleapis library
- OAuth2 client with client ID and secret from Google Cloud Console
- Session-based token storage with express-session
- Automatic token refresh when expired
- CSRF protection via state parameter verification

**OAuth Configuration**:
- Client credentials: GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET (environment variables)
- Redirect URI: https://{REPLIT_DEV_DOMAIN}/oauth2callback
- Access type: offline (to receive refresh token)
- Prompt: consent (to ensure refresh token on first auth)

**Scope Requirements**:
- `gmail.readonly` - Read inbox messages
- `gmail.modify` - Apply labels and move messages

**Token Management**:
- Access and refresh tokens stored in session (httpOnly cookies)
- Refresh token preserved across token refreshes (Google only returns new one on first auth)
- Automatic token refresh when access token expires
- Session secret for encryption: SESSION_SECRET environment variable

**Security Features**:
- CSRF protection: Cryptographically random state parameter (32 bytes)
- State verification in OAuth callback before accepting tokens
- Secure session cookies with httpOnly flag
- Token refresh preserves existing refresh_token

**Fallback Behavior**: When not authenticated or API calls fail, application automatically switches to demonstration mode with realistic mock data. This ensures the application remains functional for testing and development.

**Label Management**:
- Creates custom labels if they don't exist (Reply, Unsubscribe)
- Uses Gmail's built-in Important and Trash functionality
- Maintains previous label state for undo functionality

**Rationale**: Direct OAuth provides full control over authentication flow and token management. Session-based storage ensures security. Fallback mode enables development and demonstration without authentication. Label-based approach allows non-destructive sorting.

## External Dependencies

### Third-Party Services

**Gmail API** (via Replit Connector)
- Purpose: Email inbox access and manipulation
- Authentication: OAuth2 through Replit infrastructure
- Scopes: gmail.readonly, gmail.modify
- Fallback: Demo mode with mock data

**Neon Database**
- Purpose: PostgreSQL serverless database
- Usage: Session storage, user preferences
- Connection: Via DATABASE_URL environment variable

### Key Libraries

**Hand Tracking**:
- `@mediapipe/tasks-vision` - Modern MediaPipe API with HandLandmarker for hand detection
- `@mediapipe/drawing_utils` - Visual debugging utilities (legacy, can be removed if not used)

**UI Framework**:
- `@radix-ui/*` - Accessible component primitives (20+ components)
- `framer-motion` - Animation and gesture feedback
- `tailwindcss` - Utility-first styling
- `lucide-react` - Icon system

**State & Data**:
- `@tanstack/react-query` - Server state management and caching
- `wouter` - Lightweight routing
- `zod` - Runtime schema validation

**Database**:
- `drizzle-orm` - Type-safe ORM
- `@neondatabase/serverless` - Neon PostgreSQL driver
- `drizzle-kit` - Schema migrations

**Development**:
- `vite` - Build tool and dev server
- `typescript` - Type safety
- `esbuild` - Server bundling

### Environment Variables

Required:
- `DATABASE_URL` - PostgreSQL connection string (Neon)
- `REPLIT_CONNECTORS_HOSTNAME` - Replit connector API host
- `REPL_IDENTITY` or `WEB_REPL_RENEWAL` - Replit authentication tokens