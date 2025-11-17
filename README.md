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

## Gmail Connector Setup

### Required Scopes

For full functionality, the Gmail connector needs these additional OAuth scopes:

- `https://www.googleapis.com/auth/gmail.readonly` - Read inbox messages
- `https://www.googleapis.com/auth/gmail.modify` - Modify labels and move messages

### Current Limitation

The current Replit Gmail connector has limited scopes and cannot read inbox messages. The application automatically falls back to demonstration mode with mock data when these scopes are unavailable.

### Reauthorizing with Proper Scopes

To use with your real Gmail inbox:

1. Contact Replit support to request additional Gmail API scopes
2. Reauthorize the Gmail connector with the updated permissions
3. The application will automatically detect the permissions and use real data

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
