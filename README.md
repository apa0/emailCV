# 🖐️ GestureMail - The Future is Retro

**Sort your real Gmail inbox with hand gestures in a Windows 98 interface.**

## 📸 Screenshots & Demo

> **Note**: Add screenshots and demo GIF here to showcase the application

### Suggested Screenshots:
1. **Home screen** - Webcam background with Windows 98 popup and thumbs-up gesture
2. **Email sorting** - Hand cursor hovering over corner zone with progress ring
3. **Email card** - Windows 98 browser-style email display
4. **Statistics dashboard** - Analytics and sorting patterns
5. **Corner zones** - All four zones highlighted with their icons

### Demo GIF/Video:
- Screen recording showing:
  1. Thumbs-up gesture to authenticate
  2. Hand moving to corners to sort emails
  3. Visual feedback (progress rings, animations)
  4. Email flying to corner on completion

---

## 🎯 What Makes This Compelling

Imagine sorting through your actual Gmail inbox by simply moving your hand—no mouse, no keyboard, just natural gestures in a delightfully retro Windows 98 aesthetic. When authenticated with Gmail, this is a fully functional email client that:

- **Authenticates with thumbs-up gesture** - Hold a 👍 for 1 second to connect your real Gmail
- **Sorts real emails with hand movements** - Move your hand to corner zones to file emails
- **Tracks everything in real-time** - Your hand position controls a Windows 98 cursor pointer
- **Actually modifies your Gmail (when authenticated)** - Emails are labeled and organized in your real inbox
  - Creates custom labels if needed (Reply, Read later)
  - Uses Gmail's built-in IMPORTANT and TRASH functions
  - Removes emails from inbox after sorting
- **Demo mode fallback** - Works without authentication using realistic mock data
- **Shows statistics** - View your email sorting patterns and productivity metrics

The magic is in the contrast: cutting-edge computer vision (MediaPipe hand tracking) wrapped in nostalgic Windows 98 chrome. It's familiar yet futuristic, playful yet practical.

---

## 🚀 Quick Start

### Prerequisites
- A Google account with Gmail
- A webcam
- Google Cloud project with Gmail API enabled

### Setup Instructions

1. **Clone or Fork This Repl**
   ```bash
   # Already on Replit? Just fork this Repl!
   # Want to run locally? Clone and run:
   npm install
   npm run dev
   ```

2. **Configure Google Cloud OAuth**
   
   a. Go to [Google Cloud Console](https://console.cloud.google.com/)
   
   b. Create a new project or select existing one
   
   c. Enable **Gmail API**
   
   d. Create **OAuth 2.0 Client ID** credentials:
      - Application type: Web application
      - Authorized redirect URI: `https://YOUR-REPLIT-DOMAIN/oauth2callback`
   
   e. Copy your Client ID and Client Secret

3. **Add Replit Secrets**
   
   Click the lock icon in Replit sidebar and add:
   ```
   GOOGLE_CLIENT_ID=your_client_id_here
   GOOGLE_CLIENT_SECRET=your_client_secret_here
   ```

4. **Run the Application**
   
   The workflow "Start application" should auto-start. If not:
   ```bash
   npm run dev
   ```
   Visit the preview URL and allow webcam access.

5. **Connect Gmail**
   
   Give a thumbs-up gesture and hold for 1 second, or click "Connect to Gmail" button.

---

## 🎮 How to Use

### Authentication
- **Home screen** shows your webcam feed as the background
- Hold a **thumbs-up gesture** for 1 second to trigger Gmail OAuth
- Or click the "Connect to Gmail" button manually
- Authorize Gmail access when prompted

### Sorting Emails
Once authenticated, you're at `/demo` - the main gesture sorter:

1. **Hand Tracking** - Your hand controls a Windows 98 mouse pointer
2. **Corner Zones** (each 25% of screen):
   - **Top-left** 💼 Reply (Needs attention)
   - **Top-right** ⭐ Important (Save for later)
   - **Bottom-left** 📰 Archive (Newsletters/read later)
   - **Bottom-right** 🗑️ Delete (Trash)
3. **Dwell Time** - Hold your hand in a corner for 1.5 seconds
4. **Visual Feedback** - Progress ring shows countdown
5. **Email Flies Away** - Animated to the corner when sorted
6. **Statistics** - Click "Inbox" button to view sorting analytics

### Keyboard Shortcuts
- **Space** - Skip to next email
- **U** - Undo last action (currently keyboard-only; gesture coming soon)

### Logout
- Click "Log Out" button on email card to disconnect Gmail

---

## 🏗️ Technical Approach & Key Decisions

### Architecture Philosophy
**Put AI in the frontend, keep backend thin.**

The hand tracking runs entirely in the browser via MediaPipe, giving instant feedback with no server round-trips. The backend only handles Gmail API calls and OAuth.

### Technology Stack

**Frontend**
- React + TypeScript + Vite
- MediaPipe Hands (browser-based computer vision)
- Framer Motion (gesture animations)
- 98.css (authentic Windows 98 styling)
- TanStack Query (server state)

**Backend**
- Express.js + TypeScript
- Google APIs (Gmail integration with full OAuth2 flow)
- Session-based authentication
- PostgreSQL (Neon) + Drizzle ORM for user preferences and sorting statistics

**Styling**
- 98.css library for Windows 98 aesthetic
- Custom pixelated cursor (attached_assets/222074_1763364955135.png)
- CSS `image-rendering: pixelated` throughout

### Key Design Decisions

#### 1. **Windows 98 Aesthetic**
Why retro? Because the contrast between 90s UI and modern AI creates delight. It makes the demo memorable and shareable. Plus, 98.css provides authentic Windows chrome out of the box.

#### 2. **Browser-Based Hand Tracking**
MediaPipe Hands runs entirely client-side:
- ✅ No video data sent to server (privacy)
- ✅ Instant visual feedback (no latency)
- ✅ Works offline after initial load
- ✅ No GPU server costs

#### 3. **Thumbs-Up Authentication**
Instead of a boring "Connect Gmail" button, we detect a thumbs-up gesture and hold for 1 second. This:
- Shows off gesture detection immediately
- Makes auth flow part of the demo experience
- Feels magical and natural

#### 4. **Real Data with Smart Fallback**
When authenticated, this demo processes your actual Gmail inbox using the Gmail API. When you sort an email, it's labeled in your real Gmail:
- Labels are created/applied via Gmail API (Reply, Read later, IMPORTANT)
- Messages are moved to trash via `gmail.users.messages.trash()`
- Emails removed from inbox via `removeLabelIds: ['INBOX']`

When not authenticated, the app gracefully falls back to demo mode with realistic mock data so you can test the gesture interface without connecting Gmail.

#### 5. **Corner Zone Detection**
Four 25% quadrants of the screen map to email actions:
- Simple spatial model (easy to learn)
- Fast decision making (no complex menus)
- Leverages screen edges (Fitts's Law)
- Visual feedback with colored zones

#### 6. **Dwell Time Pattern**
Why 1.5 seconds? 
- Prevents accidental activation
- Gives user confidence (progress ring)
- Feels intentional, not random
- Industry standard for gesture UIs

---

## 💡 Why This Demonstrates Replit's Potential

### For Builders & Learners

This demo showcases what's possible when you combine:

1. **Full-Stack in One Place**
   - Frontend, backend, database, OAuth all in one Repl
   - No context switching between tools
   - Environment variables managed in Replit UI

2. **Real API Integration**
   - Not a mock or local-only demo
   - Actual Gmail OAuth flow with token refresh
   - Production-ready external service integration

3. **Modern AI/ML in Browser**
   - MediaPipe hand tracking (no ML expertise needed)
   - Runs on user's device (no GPU costs)
   - Shows AI can be accessible and practical

4. **Rapid Prototyping**
   - Built entirely with Replit Agent assistance
   - From concept to working demo in hours
   - Iterative refinement based on testing

### What Makes Others Want to Learn More

- **"Wait, you can do hand tracking in the browser?"** - Yes, and it's surprisingly simple
- **"This actually modifies my Gmail?"** - Real integrations, not smoke and mirrors
- **"I love the Windows 98 vibe"** - Design makes it shareable and memorable
- **"How hard was this to build?"** - Easier than you think with the right tools

The demo proves you don't need a PhD in ML or weeks of development to build something impressive. With Replit and modern libraries, ambitious ideas become achievable.

---

## 🤖 How We Used Replit Agent

This entire application was built iteratively through conversation with Replit Agent over multiple sessions. Here's the development journey:

### Development Process

The app evolved through several iterations with Replit Agent:

**Phase 1: Foundation**
- Started with basic React + TypeScript setup
- Integrated MediaPipe Hands for browser-based hand tracking
- Built corner zone detection (4 quadrants of 25% each)
- Added Gmail OAuth with Google Cloud credentials

**Phase 2: Windows 98 Aesthetic**
- Added 98.css library for authentic retro styling
- Styled email cards as Windows 98 browser windows
- Integrated pixelated cursor image for hand pointer
- Applied Windows 98 color palette (teal, gray, navy blue)

**Phase 3: Gesture Recognition**
- Implemented thumbs-up detection for authentication
- Added 1-second dwell time requirement
- Created visual feedback (notification toast)
- Refined hand tracking accuracy and mirroring

**Phase 4: Database & Statistics**
- Set up PostgreSQL with Drizzle ORM
- Created user preferences table (corner customization)
- Built sorting statistics tracking
- Added statistics dashboard page

**Phase 5: Polish & UX**
- Full-screen camera background
- Logout button on email card
- Multi-route structure (/, /demo, /statistics)
- Improved gesture dwell time feedback

### Key Insights from Using Replit Agent

**What Worked Incredibly Well:**
- **Rapid iteration**: "Make X bigger" → immediate results
- **Asset integration**: Agent correctly used attached Windows 98 cursor image
- **Bug fixing**: Agent debugged MediaPipe errors and hot reload issues
- **Routing changes**: Easily restructured from single-page to multi-route
- **Real API integration**: Agent handled OAuth flow complexity

**Agent Strengths:**
- Understanding context from conversation history
- Maintaining design consistency (Windows 98 aesthetic throughout)
- Suggesting technical solutions (e.g., gesture state machines)
- Writing clean TypeScript with proper typing
- Following framework conventions (React hooks, TanStack Query)

**Where Human Guidance Helped:**
- Design direction ("Windows 98 aesthetic" as creative vision)
- UX priorities ("thumbs-up should feel magical")
- Testing edge cases (what if hand leaves view mid-dwell?)
- Feature prioritization (logout button over advanced stats)

**Development Velocity:**
- Baseline React app: 5 minutes
- Hand tracking integration: 15 minutes
- Gmail OAuth setup: 20 minutes
- Gesture detection polish: 30 minutes
- Windows 98 styling: 10 minutes
- Total: ~1.5 hours of conversation to working demo

### Example Prompts That Worked

✅ **Specific & Actionable**
```
"Add a log out button to the bottom card next to inbox"
"Corner buttons must be 2x bigger (160px containers, 96px icon boxes)"
"Thumbs-up gesture triggers Gmail connect after 1 second hold"
```

✅ **Design Direction**
```
"Use Windows 98 aesthetic using 98.css library with pixelated rendering"
"Hand cursor should use Windows 98-style mouse pointer image"
```

✅ **Bug Reports with Context**
```
"MediaPipe library shows errors during hot reload - need app restart"
"Gesture detection works but timer resets when hand moves slightly"
```

---

## 🔮 Future Enhancements

Given more time, here's what would make this even better:

### High Priority

1. **Mobile Support**
   - Use device camera instead of webcam
   - Optimize gesture zones for portrait mode
   - Touch fallback for non-gesture interaction

2. **Additional Gestures**
   - ✌️ Peace sign → Mark as read
   - ✊ Fist → Select multiple emails
   - 👋 Wave → Refresh inbox
   - 🤚 Open palm → Pause tracking

3. **Voice Commands**
   - "Archive this email"
   - "Mark as important"
   - Accessibility for users who can't use hand gestures

4. **Customizable Actions**
   - Let users map their own Gmail labels to corners
   - Settings panel to configure dwell time
   - Choose between different gesture sets

### Nice to Have

5. **Analytics Dashboard**
   - Track sorting velocity (emails/minute)
   - Visualize sorting patterns over time
   - Leaderboard for fastest sorters

6. **Batch Mode**
   - Queue multiple emails for review
   - Bulk actions (archive all from sender)
   - Smart suggestions based on history

7. **Themes**
   - Windows XP mode
   - macOS System 7 retro
   - Cyberpunk neon aesthetic
   - Let users upload custom themes

8. **Multi-Hand Support**
   - Two hands for two-handed gestures
   - Pinch to zoom email preview
   - Rotate hand to categorize

9. **Email Preview Improvements**
   - Show attachments
   - Render HTML emails properly
   - Inline reply interface

10. **Performance Optimizations**
    - Reduce MediaPipe model size
    - Implement virtual scrolling for email list
    - Cache frequent API responses

---

## 📚 Documentation

- **[README.md](./README.md)** - This file (overview, setup, tech stack)
- **[GESTURE_GUIDE.md](./GESTURE_GUIDE.md)** - Comprehensive gesture controls guide
- **[design_guidelines.md](./design_guidelines.md)** - Design system and UI guidelines
- **[replit.md](./replit.md)** - Project context and development history

---

## 📁 Project Structure

```
gesture-email-sorter/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── EmailCard.tsx          # Windows 98 email display
│   │   │   ├── CornerZone.tsx         # Gesture target zones
│   │   │   ├── HandCursor.tsx         # Windows 98 cursor overlay
│   │   │   ├── HandSkeleton.tsx       # Debug hand tracking visual
│   │   │   └── ui/                    # shadcn components
│   │   ├── hooks/
│   │   │   └── useHandTracking.ts     # MediaPipe integration
│   │   ├── pages/
│   │   │   ├── Home.tsx               # Landing + thumbs-up auth
│   │   │   ├── GestureSorter.tsx      # Main email sorting UI
│   │   │   └── Statistics.tsx         # Analytics dashboard
│   │   ├── lib/
│   │   │   └── queryClient.ts         # TanStack Query setup
│   │   ├── App.tsx                    # Router + layout
│   │   └── index.css                  # Windows 98 theme
│   └── public/
│       └── attached_assets/
│           └── 222074.png             # Windows 98 cursor image
├── server/
│   ├── routes.ts                      # Express API endpoints
│   ├── gmail.ts                       # Gmail OAuth client
│   ├── storage.ts                     # Database interface
│   └── index.ts                       # Server entry point
├── shared/
│   └── schema.ts                      # TypeScript types & Zod schemas
├── 98.css                             # Windows 98 CSS library
├── package.json
├── vite.config.ts
└── README.md
```

---

## 🎨 Design Guidelines

The Windows 98 aesthetic is achieved through:

- **98.css library** - Authentic Windows 98 components (windows, buttons, inputs)
- **Pixelated rendering** - `image-rendering: pixelated` on cursor and icons
- **System fonts** - `ms_sans_serif` and pixel-style fonts
- **Color palette** - Classic Windows gray (#c0c0c0), blue titlebar (#000080)
- **Window chrome** - Title bars with minimize/maximize/close buttons
- **Address bar** - Shows email sender as mailto: link
- **Status bar** - Bottom action buttons styled as Windows buttons

---

## 🐛 Known Issues & Limitations

1. **MediaPipe Hot Reload**
   - Hand tracking may break during Vite HMR
   - **Solution**: Refresh the page if hand tracking stops

2. **Camera Permission**
   - Some browsers require HTTPS for webcam access
   - **Solution**: Replit provides HTTPS by default

3. **Gmail API Rate Limits**
   - Google limits API calls per user
   - **Solution**: Demo mode fallback when API unavailable

4. **Gesture Accuracy**
   - Hand tracking works best in good lighting
   - **Solution**: Ensure face is well-lit and background is uncluttered

5. **Browser Compatibility**
   - MediaPipe works best in Chrome/Edge
   - **Solution**: Use Chromium-based browser for best experience

---

## 📝 License

MIT License - Feel free to fork, modify, and build upon this demo!

---

## 🙏 Acknowledgments

- **MediaPipe** - Google's excellent hand tracking library
- **98.css** - Authentic Windows 98 CSS framework by Jordan Scales
- **Replit** - Platform that made rapid prototyping possible
- **Gmail API** - For enabling real email integration

---

## 📬 Contact & Feedback

Built as a demonstration of Replit's capabilities for building full-stack applications with modern AI/ML features.

**Questions? Feedback? Want to collaborate?**
- Open an issue in this Repl
- Fork and build your own version
- Share what you create!

---

**Made with 🖐️ gestures and 💾 nostalgia**
