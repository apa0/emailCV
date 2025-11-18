# 🖐️ Swipe Mail - The Future of Emails

**Sort your real Gmail inbox with hand gestures in a Windows 98 interface.**

## 📸 Demo 
[![Demo Video](thumbnail.JPG)](https://youtu.be/aof1HOOeCBA)

> **^ Click the image above to view video or use this link https://youtu.be/aof1HOOeCBA?si=R97fuTmp5Sq7F7MF**

### Features:
1. **Home screen** - Webcam background with Windows 98 popup and thumbs-up gesture
2. **Email sorting** - Hand cursor hovering over corner zone with progress ring
3. **Email card** - Windows 98 browser-style email display
4. **Statistics dashboard** - Analytics and sorting patterns
5. **Corner zones** - All four zones highlighted with their icons

---

Note: To try it out, visit [swipe-email.replit.app/demo](https://swipe-email.replit.app/demo), or email me to be added as a test user — this uses a Google Cloud Console Gmail API project and the OAuth app is currently in development mode.

## 🎯 What Makes This Compelling

Imagine sorting through your actual Gmail inbox by simply moving your hand—no mouse, no keyboard, just natural gestures in a delightfully retro Windows 98 aesthetic. When authenticated with Gmail, this is a fully functional email client that:

- **Authenticates with thumbs-up gesture** - Hold a 👍 for 1 second to connect your real Gmail
- **Sorts real emails with hand movements** - Move your hand to corner zones to file emails
- **Undo email sort with downs-up gesture** - Hold a thumbs down to undo the action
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

   c. Enable **Gmail API** for your Google Cloud Console API project.

   d. Configure the **OAuth consent screen**:
     - User Type: External
     - App status: In testing (development)
     - Add the test users (email addresses) you want to allow access
     - Save

   e. Create **OAuth 2.0 Client ID** credentials:
      - Application type: Web application
      - Authorized redirect URI: `https://YOUR-REPLIT-DOMAIN/oauth2callback`

   f. Copy your Client ID and Client Secret

   Note: While the OAuth app is in development/testing, only added test users can authorize successfully.

3. **Add Replit Secrets**

   Under Replit Tools, search for "App Secrets" and add these:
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

Happy Sorting!

---

## 🏗️ Technical Approach & Key Decisions

#### 1. Google connection & auth (why not Replit’s Gmail connector)
- I first tried Replit’s Gmail connector, but its scopes are limited (e.g., `gmail.send`, `gmail.labels`, `gmail.addons.*`) and do not include `gmail.readonly`/`gmail.modify`.
- We specifically need `https://www.googleapis.com/auth/gmail.readonly` or `https://www.googleapis.com/auth/gmail.modify` to list inbox messages and apply labels/moves/trash.
- Solution: implement first‑party OAuth with a Google Cloud Console Gmail API project:
  - Consent: External, App status In testing; add test users.
  - OAuth 2.0 Web client with redirect URIs for Replit and local dev.
- Backend uses `googleapis` to store/refresh tokens and call Gmail REST directly (list messages, label, trash, then remove `INBOX` when applicable).

#### 2. Frontend interaction: MediaPipe Hands + Framer Motion (why this stack)
- I chose MediaPipe Hands because it runs entirely in the browser, needs no custom ML training or server GPU, and keeps video private on‑device.
- What we use it for:
  - Mirror x‑coords for natural control; use landmark 8 (index fingertip) as the cursor.
  - Treat the outer 25% edges as corner zones; a 1.5s dwell confirms the action.
  - Gestures: 👍 on Home to start OAuth; 👎 in the sorter for undo.
- Framer Motion handles high‑signal motion:
  - “Fly to corner” animation on sort (≈0.65s easeInOut) and smooth enter/exit transitions for the email card.

#### 3. Future‑meets‑retro UX (why this design)
- Blends the “cool future” of gesture‑based sorting with a vintage Windows 98 look.
- Fun and effective: playful animations reduce friction while keeping triage fast and intentional.
- Shareable and memorable: the retro aesthetic makes the demo instantly recognizable and worth showing others.
- Lowers intimidation: familiar, chunky UI chrome makes novel interaction feel approachable.

---

## 💡 How this helps builders understand Replit’s potential

Replit lets you ship a full stack in one place: frontend, backend, database, and OAuth all live in a single Repl, so there’s no context switching and environment variables are managed right in the UI. 

This isn’t a just mock as it uses a real Gmail OAuth flow with token refresh and production‑ready external service integration to read and modify an inbox. 

The UI runs modern AI/ML entirely in the browser via MediaPipe Hands, so it’s accessible, private, and incurs no GPU server costs. That proves AI features can be practical and lightweight for builders. 

Thanks to Replit’s rapid feedback loop (and Agent assistance), this went from concept to a working demo in hours, with iterative refinement baked into the workflow. In short, Replit streamlines idea → integration → deployment without leaving the workspace.


### What Makes Others Want to Learn More

- **"Wait, you can do hand tracking in the browser?"** - Yes, and it's surprisingly simple
- **"This actually modifies my Gmail?"** - Real integrations, not smoke and mirrors
- **"I love the Windows 98 vibe"** - Design makes it shareable and memorable
- **"How hard was this to build?"** - Easier than you think with the right tools

The demo proves you don't need a PhD in ML or weeks of development to build something impressive. With Replit and modern libraries, ambitious ideas become achievable.

---

## 🤖 How I Used Replit Agent

Built iteratively with Replit Agent in a few focused steps. Here are the exact, crisp prompts that defined the build:

### Development process (Build prompts)

1) Build the gesture‑controlled Gmail sorter (MediaPipe + Replit Gmail connectors)  
> "You are an expert full‑stack engineer in a Replit web app project. Build a gesture‑controlled Gmail sorter. Use MediaPipe Hands in the browser to track a single hand. Show one Gmail message at a time in the center as a card. When the user moves their hand into one of the four screen corners and dwells for a moment, sort that email into the Gmail label mapped to that corner. Use Replit’s Gmail connector for OAuth and inbox access. Show a Connect Gmail button before auth. Use React + Vite on the frontend and a minimal backend only for connector calls.  
>  
> Corner defaults: top‑left Important, top‑right Reply, bottom‑left Unsubscribe, bottom‑right Trash. Animate the email card flying into the chosen corner. Support a thumbs‑down gesture to undo the last action and restore the email. Keep the UI minimal: card in center, 4 labels in corners, hand‑cursor overlay, skip button. After summarizing the architecture, scaffold the full project and implement step by step."

2) Replace connectors with full Gmail OAuth + REST (Google Cloud credentials)  
> "You are upgrading an already‑built gesture email sorter. Remove all reliance on Replit Gmail connectors. Implement direct Gmail OAuth2 and Gmail REST API access using my Google Cloud project credentials stored in Replit secrets: GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI. Use scopes gmail.readonly, gmail.modify, and gmail.labels.  
>  
> Add /auth/google to start OAuth, and /oauth2callback to exchange the code for tokens. Store access and refresh tokens in the existing Postgres database via Drizzle, tied to the current session. Replace the backend Gmail service so that /api/gmail/messages, /api/gmail/labels, /api/gmail/label, and /api/gmail/undo now call Gmail’s REST API instead of demo data. Keep the front‑end API contract identical. Preserve demo mode fallback when no tokens exist. Refactor only the Gmail integration layer and keep the rest of the app unchanged."

3) Apply the Windows 98 UI (98.css)  
> "Apply a full visual redesign of the existing web app using the 98.css UI style. Replace current styling with Windows 98–style components: window frames, buttons, panels, title bars, and system colors. Do not change any app logic or routes. Only modify the React components and CSS classes so the entire interface appears themed in 98.css while keeping layout, gesture elements, and email card interactions identical. Ensure the theme works responsively and does not break the hand‑tracking overlay or animations."

Note: My workflow is iterative: start with a big build prompt, then use Replit Edit Mode to select elements and make precise tweaks before moving on to the next big build prompt.

### Insights
- The Agent immediately recognized Replit Gmail connector scope limits and proposed a Demo Mode fallback until full gmail.readonly/gmail.modify scopes were available.
- Rapid edits were easy: live tweaks in Replit Edit Mode and fast hot‑reloads kept iteration tight.
- MediaPipe Hands ran entirely in‑browser, avoiding ML infrastructure and keeping video private; a quick page refresh resolved the rare hot‑reload hiccup.
- Secrets and OAuth setup were straightforward in Replit; redirects adapted cleanly for dev vs. deployed domains.

---

## 🔮 Future Enhancements

Given more time, here's what would make this even better:

### High Priority

1. **Rendering full email bodies (beyond Gmail “snippet”)**
   - Problem: Gmail’s `snippet` is always truncated. With `messages.get({ format: 'full' })`, the real body lives in MIME parts and may be `text/plain` or `text/html`, often wrapped in `multipart/*`.
   - Requirements:
      - Decode base64url payloads (Gmail uses URL-safe base64).
      - Prefer `text/html` when present; otherwise fall back to `text/plain`.
      - Sanitize HTML before rendering to avoid XSS.
      - Show attachments
      - inline reply

2. **Mobile Support**
   - Use device camera instead of webcam
   - Optimize gesture zones for portrait mode
   - Touch fallback for non-gesture interaction

3. **Additional Gestures**
   - ✌️ Peace sign → Mark as read
   - ✊ Fist → Select multiple emails
   - 👋 Wave → Refresh inbox
   - 🤚 Open palm → Pause tracking

4. **Voice Commands**
   - "Archive this email"
   - "Mark as important"
   - Accessibility for users who can't use hand gestures

5. **Customizable Actions**
   - Let users map their own Gmail labels to corners
   - Settings panel to configure dwell time
   - Choose between different gesture sets

6. **Multi-Hand Support**
   - Two hands for two-handed gestures
   - Pinch to zoom email preview
   - Rotate hand to categorize

---

## 🐛 Known Issues & Limitations

1. **Gesture Accuracy**
   - Hand tracking works best in good lighting, occasionally other motion can be detected as hand movement. 
   - **Solution**: Ensure face is well-lit and background is uncluttered

2. **OAuth in Replit Preview (embedded/iframe)**
   - The Google OAuth redirect may fail in the Replit Preview panel (embedded iframe), so the consent screen won’t appear.
   - **Workarounds**:
     - Open the app in an external browser tab (use the full Replit URL) so the redirect URI matches and third‑party cookies aren’t blocked.
     - Ensure your Google OAuth redirect URIs include the exact external domain.
     - Use Demo Mode inside the Preview to test gestures/UI without OAuth.
     - For local testing, open `http://localhost:5000` in an external browser; redirect URI: `http://localhost:5000/oauth2callback`.

---

## 📚 Documentation

- **[README.md](./README.md)** - This file (overview, setup, tech stack)
- **[GESTURE_GUIDE.md](./GESTURE_GUIDE.md)** - Comprehensive gesture controls guide
- **[design_guidelines.md](./design_guidelines.md)** - Design system and UI guidelines
- **[replit.md](./replit.md)** - Project context and development history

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
