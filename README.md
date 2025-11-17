# GestureMail - Gesture-Controlled Gmail Sorter

Sort your Gmail inbox using intuitive hand gestures! This application uses webcam-based hand tracking to let you organize emails with simple movements.

## Features

- **Hand Gesture Control**: Uses MediaPipe Hands for real-time hand tracking
- **Four Sorting Categories**: Important, Reply, Unsubscribe, and Trash
- **Dwell-Time Detection**: Hold your hand in a corner for 1.5 seconds to sort
- **Visual Feedback**: Animated progress rings show dwell progress
- **Undo Functionality**: Show a thumbs-down gesture to undo the last action
- **Clean UI**: Minimal, distraction-free interface focused on email sorting
- **Gmail Integration**: Uses Replit Gmail connector for authentication

## How to Use

1. **Allow webcam access** when prompted
2. **Position your hand** in view of the camera
3. **Move your index finger** to control the cursor
4. **Hold in a corner** for 1.5 seconds to sort:
   - **Top Left**: Mark as Important
   - **Top Right**: Add to Reply folder
   - **Bottom Left**: Add to Unsubscribe folder
   - **Bottom Right**: Move to Trash
5. **Thumbs down** to undo the last action
6. **Skip button** to manually move to next email

## Gmail OAuth Setup

This application uses **direct Google OAuth** (not Replit connectors) for Gmail API access.

### Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Gmail API**
4. Go to **APIs & Services** → **Credentials**

### Step 2: Create OAuth 2.0 Client ID

1. Click **Create Credentials** → **OAuth client ID**
2. Choose application type: **Web application**
3. Add authorized redirect URI:
   ```
   https://YOUR_REPLIT_DOMAIN/oauth2callback
   ```
   For this Repl, the redirect URI is:
   ```
   https://9d3dd90b-7364-42d5-aa22-e65362678c48-00-weyysh8xqqo1.picard.replit.dev/oauth2callback
   ```
4. Copy your **Client ID** and **Client Secret**

### Step 3: Configure Replit Secrets

1. In your Replit project, go to **Secrets** (lock icon in sidebar)
2. Add these secrets:
   - `GOOGLE_CLIENT_ID`: Your OAuth Client ID
   - `GOOGLE_CLIENT_SECRET`: Your OAuth Client Secret
   - `SESSION_SECRET`: Random string for session encryption

### Step 4: Connect Gmail

1. Click the "Connect Gmail" button in the app
2. Sign in with your Google account
3. Grant permissions for Gmail access
4. You'll be redirected back to the app

The application will automatically store your OAuth tokens securely in the session and refresh them when needed.

## Technology Stack

- **Frontend**: React, TypeScript, Framer Motion
- **Hand Tracking**: MediaPipe Hands
- **Backend**: Express.js, Node.js
- **Gmail API**: Google APIs Node.js Client
- **Styling**: Tailwind CSS, shadcn/ui components

## Project Structure

```
├── client/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── hooks/          # Custom hooks for gesture tracking
│   │   ├── pages/          # Main GestureSorter page
│   │   └── lib/            # Query client and utilities
├── server/
│   ├── routes.ts           # API endpoints
│   └── gmail.ts            # Gmail client setup
└── shared/
    └── schema.ts           # TypeScript types and schemas
```

## Development

This project uses Replit's fullstack JavaScript template.

- Run `npm run dev` to start development server
- Frontend: React with Vite
- Backend: Express.js with hot reload
- Both run on the same port (5000)

## Design Philosophy

The UI follows Material Design principles with a focus on:

- **Clarity**: Every visual element serves the gesture interaction
- **Immediate Feedback**: Users always know where their hand is and what action will trigger
- **Spatial Consistency**: Corner regions maintain fixed positions
- **Focus Hierarchy**: Email card is the hero, everything else supports it
