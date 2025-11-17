# Design Guidelines - Windows 98 Theme

## Overview
GestureMail now uses a complete Windows 98 aesthetic powered by 98.css, evoking the nostalgia of late 90s computing with Internet Explorer-style browser windows, teal desktop backgrounds, and classic UI elements.

## Design System

### Color Palette
- **Desktop Background**: Teal (#008080) - Classic Windows 98 desktop
- **Window Background**: Silver/Gray (#C0C0C0) - Standard window color
- **Text**: Black (#000000) - High contrast for readability
- **Accent**: Navy Blue (#000080) - For headers and highlights
- **Borders**: Various grays for 3D beveled effects

### Typography
- **System Font**: MS Sans Serif, Arial, sans-serif (Windows 98 default)
- **Font Size**: 12px-14px for body text, 16px for headings
- **Style**: Clean, functional, no fancy fonts

### Components

#### Windows
- Use 98.css `.window` class for all window-style containers
- Title bars with `.title-bar` and `.title-bar-text`
- Window controls (minimize, maximize, close) on all windows
- Sunken/raised borders for that classic 3D look

#### Buttons
- All buttons use 98.css default `<button>` styling
- No custom styling needed - 98.css handles it automatically
- Raised appearance with shadow effects
- Pressed state on click

#### Email Browser Window
- Styled as Microsoft Internet Explorer window
- Menu bar (File, Edit, View, Favorites, Help)
- Toolbar with Back, Forward, Stop, Refresh, Home buttons
- Address bar showing mailto: links
- White content area for email body
- Status bar at bottom with action buttons

#### Corner Zones (Desktop Icons)
- Styled as Windows 98 desktop icons
- Icon image with text label below
- Blue selection highlight on hover/active
- Click to trigger sort action

### Layout
- **Desktop**: Full teal background (#008080)
- **Windows**: Floating window panels with gray borders
- **Fixed layouts**: Like classic Windows - no modern scrolling
- **Z-index**: Windows can overlap

### Interactions
- **Click**: Standard button press with bevel effects
- **Hover**: Subtle highlights
- **Active**: Pressed/selected states with darker borders
- **Animations**: Minimal - Windows 98 was functional, not flashy

## Implementation Notes

### Using 98.css
Import via CDN:
```css
@import url('https://unpkg.com/98.css');
```

### Window Structure
```html
<div class="window">
  <div class="title-bar">
    <div class="title-bar-text">Window Title</div>
    <div class="title-bar-controls">
      <button aria-label="Minimize"></button>
      <button aria-label="Maximize"></button>
      <button aria-label="Close"></button>
    </div>
  </div>
  <div class="window-body">
    <!-- Content here -->
  </div>
</div>
```

### Buttons
Simply use `<button>` tags - 98.css styles them automatically with the classic raised 3D button look

### Input Fields
Use standard `<input>` tags - 98.css provides the sunken border styling

### Desktop Icons
Position icons absolutely on the teal desktop background with inline styles

## Best Practices
1. Keep it simple - Windows 98 was utilitarian
2. Use system fonts only
3. Embrace the gray/teal color scheme
4. 3D beveled borders everywhere
5. Pixel-perfect to the era
6. No gradients, no shadows (except built-in 3D effects)
7. Functional over flashy
