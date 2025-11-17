# GestureMail - Gesture-Controlled Gmail Sorter

## Overview

GestureMail is a single-page web application that enables users to sort Gmail messages using hand gestures detected via webcam. The application uses MediaPipe Hands for real-time hand tracking and maps hand positions to four corner zones representing different email sorting actions (Important, Reply, Unsubscribe, Trash). Users can also undo actions using a thumbs-down gesture. The application includes a demo mode with mock data when proper Gmail API scopes are unavailable.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query (React Query) for server state, React hooks for local state
- **UI Framework**: Radix UI primitives with custom shadcn/ui components
- **Styling**: Tailwind CSS with custom design tokens following Material Design principles
- **Animation**: Framer Motion for gesture feedback, card animations, and visual transitions

**Key Design Decisions**:
- Full viewport layout (no scrolling) to maintain focus on gesture interaction
- Four fixed corner detection zones (25% of viewport each)
- Center-focused email card (60% viewport, max 600px width)
- Dwell-time detection pattern (1.5 seconds hover to trigger action)
- Real-time visual feedback through animated progress rings and hand cursor overlay

### Hand Tracking System

**Library**: MediaPipe Hands (browser-based)
- Runs entirely in the browser for privacy and low latency
- Tracks single hand with index finger tip as cursor position
- Normalized coordinates (0-1) mapped to viewport
- Gesture detection for thumbs-down undo action

**Detection Zones**:
- Top-left (25% threshold): Important
- Top-right (25% threshold): Reply  
- Bottom-left (25% threshold): Unsubscribe
- Bottom-right (25% threshold): Trash

**Rationale**: Browser-based hand tracking eliminates server processing, provides immediate feedback, and maintains user privacy by keeping video data client-side.

### Backend Architecture

**Framework**: Express.js with TypeScript
- **Development Server**: Vite for hot module replacement and fast builds
- **API Routes**: RESTful endpoints for Gmail operations
- **Session Management**: Connect-pg-simple for session storage (prepared for PostgreSQL)

**API Endpoints**:
- `GET /api/gmail/status` - Check Gmail connection status
- `GET /api/gmail/messages` - Fetch inbox messages with automatic fallback to demo mode
- `POST /api/gmail/label` - Apply labels/actions to messages
- `POST /api/gmail/undo` - Reverse last action

**Rationale**: Minimal backend footprint with server only handling Gmail API calls and authentication. Client handles all gesture processing and UI logic.

### Data Storage

**Database**: PostgreSQL (via Neon serverless)
- **ORM**: Drizzle ORM with type-safe queries
- **Schema Management**: Drizzle Kit for migrations
- **Current Usage**: Session storage and user data
- **Future Extensions**: Prepared for storing action history, user preferences

**Rationale**: Drizzle provides excellent TypeScript support and minimal overhead. PostgreSQL chosen for relational data structure and Replit compatibility.

### Gmail Integration Pattern

**Authentication**: Replit Gmail Connector
- OAuth2 flow managed by Replit infrastructure
- Access tokens refreshed automatically
- Graceful degradation when scopes unavailable

**Scope Requirements**:
- `gmail.readonly` - Read inbox messages
- `gmail.modify` - Apply labels and move messages

**Fallback Behavior**: When proper scopes are unavailable, application automatically switches to demonstration mode with realistic mock data. This ensures the application remains functional for testing and development.

**Label Management**:
- Creates custom labels if they don't exist (Reply, Unsubscribe)
- Uses Gmail's built-in Important and Trash functionality
- Maintains previous label state for undo functionality

**Rationale**: Replit connectors simplify OAuth complexity. Fallback mode enables development and demonstration without full API access. Label-based approach allows non-destructive sorting.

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
- `@mediapipe/hands` - Hand landmark detection
- `@mediapipe/camera_utils` - Webcam stream management
- `@mediapipe/drawing_utils` - Visual debugging utilities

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