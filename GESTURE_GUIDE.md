# Gesture Control Guide

## Overview
This application uses MediaPipe Hands for real-time hand tracking through your webcam. No special hardware required—just your hand and a camera!

## Hand Tracking Setup

### 1. Camera Permission
When you first open the app, your browser will request webcam access. Click **Allow** to enable hand tracking.

### 2. Optimal Conditions
For best results:
- **Lighting**: Ensure your face and hands are well-lit
- **Background**: Plain, uncluttered background works best
- **Distance**: Position yourself 1-3 feet from the camera
- **Hand visibility**: Keep your entire hand in frame

### 3. Single Hand Only
The app tracks **one hand at a time**. If you have both hands visible, it will track whichever one it detects first.

---

## Gestures

### 👍 Thumbs-Up (Authentication)

**Where**: Home screen (`/`)

**Purpose**: Trigger Gmail OAuth connection

**How to perform**:
1. Make a thumbs-up gesture: thumb pointing up, other fingers curled
2. Hold steady for **1 second**
3. You'll see a notification: "👍 Hold for 1 second to connect..."
4. After 1 second, Gmail OAuth will automatically start

**Tips**:
- Keep your thumb clearly pointing upward
- Curl your other four fingers
- Hold very still while the timer counts down
- You can also just click the "Connect to Gmail" button if gesture detection fails

---

### ☝️ Index Finger (Cursor Control)

**Where**: All screens with hand tracking enabled

**Purpose**: Control the Windows 98 cursor pointer

**How it works**:
- Your **index finger tip** position controls the cursor
- The cursor appears as a pixelated Windows 98 mouse pointer
- Movement is **mirrored** (like looking in a mirror) for natural interaction

**Tips**:
- Extend your index finger for best tracking
- Keep your hand flat and palm facing the camera
- Small movements of your finger = small cursor movements
- If cursor disappears, check that your hand is fully visible in frame

---

### ✋ Corner Dwell (Email Sorting)

**Where**: Email sorting screen (`/demo`)

**Purpose**: Sort emails into categories

**How to perform**:
1. Move your **index finger** toward one of the four corner zones:
   - **Top-left** 💼 Reply (needs attention)
   - **Top-right** ⭐ Important (save for later)
   - **Bottom-left** 📰 Archive (newsletters/read later)
   - **Bottom-right** 🗑️ Delete (trash)

2. Once in a corner zone, **hold still for 1.5 seconds**
3. You'll see a colored progress ring counting down
4. When the ring completes, the email flies to that corner and is sorted

**Corner Zones**:
Each corner represents **25% of the screen**:
```
┌─────────────┬─────────────┐
│  Reply      │  Important  │
│  (25%)      │  (25%)      │
├─────────────┼─────────────┤
│  Archive    │  Delete     │
│  (25%)      │  (25%)      │
└─────────────┴─────────────┘
```

**Visual Feedback**:
- **Corner highlight**: The target zone lights up when your cursor enters
- **Progress ring**: Animated ring shows dwell countdown (1.5 seconds)
- **Email animation**: Email card flies to the corner when action completes
- **Icon**: The corner action icon enlarges on hover

**Tips**:
- Move deliberately to the corner—don't rush
- Hold completely still once in the corner zone
- If you leave the corner, the timer resets
- You can cancel by moving your hand to a different area
- Each corner is large (25% of screen) so you don't need pixel-perfect accuracy

---

### 👊 Fist (Undo) - *Future Feature*

**Status**: ⚠️ **NOT CURRENTLY AVAILABLE**

**Current workaround**: Press the **U key** on your keyboard to undo

**Purpose**: Undo the last email sorting action

**Planned behavior** (not yet implemented):
1. Make a fist gesture
2. Last sorted email returns to inbox
3. Gmail label is removed

**Why not implemented yet**: Fist gesture detection requires different hand landmark analysis. For now, use the keyboard shortcut (**U key**) which works immediately.

---

## Troubleshooting

### Hand Not Detected
- ✅ Check webcam permission in browser
- ✅ Ensure good lighting on your hand
- ✅ Keep your hand fully visible in frame
- ✅ Try moving your hand slowly
- ✅ Refresh the page if tracking stops

### Cursor Jumpy or Inaccurate
- ✅ Improve lighting (add light source in front of you)
- ✅ Remove clutter from background
- ✅ Keep your hand flat, palm facing camera
- ✅ Extend index finger clearly

### Gesture Not Triggering
- ✅ Hold gesture **completely still** for full dwell time
- ✅ For thumbs-up: curl all 4 fingers, thumb clearly up
- ✅ For corner dwell: ensure cursor is fully inside corner zone (25% area)
- ✅ Check that progress ring appears (indicates gesture detected)

### MediaPipe Errors
- ✅ These sometimes appear after hot reload during development
- ✅ Simply refresh the page to restart hand tracking
- ✅ Hand tracking will reinitialize automatically

---

## Keyboard Shortcuts

Keyboard controls are always available alongside gestures:

- **Space**: Skip to next email (same as clicking "Next Email" button)
- **U**: **Undo last action** (currently the ONLY way to undo - gesture not yet implemented)
- **1**: Sort to top-left corner (Reply)
- **2**: Sort to top-right corner (Important)
- **3**: Sort to bottom-left corner (Archive)
- **4**: Sort to bottom-right corner (Delete)

> **Note**: Undo is currently **keyboard-only** (U key). The fist gesture for undo is planned but not yet implemented.

---

## Privacy & Performance

### Privacy
- **All hand tracking happens in your browser** (client-side)
- **No video is sent to the server**
- **MediaPipe runs locally** using your device's CPU/GPU
- Only email metadata (subject, sender, labels) is sent to backend for Gmail API calls

### Performance
- Hand tracking uses ~10-20% CPU
- Works best on desktop with good camera
- Mobile support coming soon
- Older devices may experience lag

---

## Technical Details

### Libraries Used
- **MediaPipe Hands**: Google's hand tracking ML model
- **@mediapipe/hands**: Browser-compatible WASM module
- **@mediapipe/camera_utils**: Webcam stream management

### Detection Parameters
```javascript
{
  maxNumHands: 1,           // Track single hand
  modelComplexity: 1,       // Medium accuracy/performance
  minDetectionConfidence: 0.7,  // 70% confidence threshold
  minTrackingConfidence: 0.7    // 70% tracking threshold
}
```

### Landmark Tracking
MediaPipe tracks **21 hand landmarks**:
- **Index finger tip** (landmark 8): Used for cursor position
- **Thumb tip** (landmark 4): Used for thumbs-up detection
- **All landmarks**: Used for skeleton visualization

---

## Tips for Best Experience

1. **Lighting is everything**: Good front lighting dramatically improves tracking
2. **Clean background**: Solid colors work better than busy patterns
3. **Steady movements**: Slow, deliberate gestures work better than quick flicks
4. **Use keyboard fallback**: If gestures fail, keyboard shortcuts always work
5. **Practice the dwell**: The 1.5-second hold takes practice but feels natural quickly

Enjoy sorting your emails with gestures! 🖐️✨
