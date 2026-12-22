# Auto Demo Feature

## Overview

The Auto Demo feature allows you to create narrated video tours of the Marketing Intelligence app. It supports two modes:

1. **Bot narrates** - Automated tour with synthesized voice
2. **I present** - Manual tour with your own microphone

## Features

✅ **Automated tour** - Bot navigates through all 6 pages automatically  
✅ **Screen recording** - Records browser tab, window, or entire screen  
✅ **Synthesized narration** - Uses Web Speech API for bot voice  
✅ **Microphone support** - Record your own narration in manual mode  
✅ **Visual highlights** - Highlights key elements during the tour  
✅ **Captions** - Optional on-screen captions during recording  
✅ **MP4/WebM output** - Saves video in best available format  
✅ **Even dimensions** - Prevents green line artifacts  
✅ **Pause/Resume** - Control recording in manual mode  

## Files

```
marketing_app/
├── app.py                          # Modified with demo integration
├── demo_script.yaml                # Tour script (26 scenes, 2m 46s)
├── demo_assets/
│   └── auto_demo.js               # Auto Demo JavaScript (23KB)
├── test_demo.py                    # Test script
└── AUTO_DEMO_README.md            # This file
```

## How to Use

### 1. Deploy the App

Deploy the `marketing_app` folder to Databricks Apps as usual:

```bash
# From the Databricks workspace
databricks apps deploy marketing_app
```

### 2. Open the App

Navigate to your deployed app URL in a modern browser (Chrome, Edge, or Firefox recommended).

### 3. Start Recording

1. Click the **🎬 Auto Demo** button in the top-right corner
2. Choose your mode:
   - **Bot narrates**: Automated tour with synthesized voice
   - **I present**: Manual tour with your microphone
3. Toggle captions on/off
4. Click **Start Recording**
5. Select what to share in the browser picker:
   - **Browser tab** (recommended) - Select the app tab and check "Share tab audio"
   - **Window** - Select the browser window
   - **Entire screen** - Select your full screen

### 4. Recording

**Bot narrates mode:**
- The bot automatically navigates through all pages
- Synthesized voice narrates each scene
- Visual highlights appear on key elements
- Recording stops automatically after the last scene

**I present mode:**
- You manually navigate and speak
- Your microphone is recorded with noise suppression
- Use the Pause and Stop & Save buttons to control recording
- Recording continues until you click Stop & Save

### 5. Save the Video

The video downloads automatically when recording stops:
- Filename: `marketing-intelligence-demo-YYYY-MM-DD-HHMMSS.webm` (or `.mp4`)
- Location: Your browser's downloads folder

## Audio Capture Notes

### Bot Narrates Mode

The Web Speech API synthesizes audio that plays through your system speakers. To capture this audio in the recording:

**Best practice:**
1. Select **"Browser tab"** in the screen picker
2. Check **"Share tab audio"** (if available)
3. The synthesized voice will be captured

**Alternative:**
- If "Share tab audio" isn't available, the voice will play during recording but may not be captured in all browsers
- Chrome and Edge on desktop have the best support

### I Present Mode

Your microphone is captured directly with:
- Echo cancellation
- Noise suppression  
- Auto gain control

## Demo Script

The tour covers all 6 pages in 2 minutes 46 seconds:

1. **Executive Dashboard** (5 scenes)
   - Overview and KPIs
   - Campaign funnel
   - Segment filtering

2. **Campaign Intelligence** (4 scenes)
   - Campaign selection
   - Detailed metrics
   - Performance trends

3. **Customer Insights** (2 scenes)
   - Customer distribution
   - Engagement patterns

4. **GenAI Copy Studio** (8 scenes)
   - Copy generation pipeline
   - Campaign context
   - Email generation
   - Compliance checking

5. **Compliance Review** (2 scenes)
   - Review filters
   - Approval workflow

6. **Streaming Monitor** (5 scenes)
   - Real-time stats
   - Architecture overview
   - Technology stack

## Customization

### Modify the Tour Script

Edit `demo_script.yaml` to change:
- Narration text
- Page order
- Elements to highlight
- Actions to perform
- Scene duration

Example scene:
```yaml
- id: 1
  page: Executive Dashboard
  text: Welcome to Marketing Intelligence, a Databricks application...
  element: '[data-demo-id="kpi-metrics"]'
  action: null
  duration_estimate: 8s
```

### Add New Highlights

Add `data-demo-id` attributes to elements in `app.py`:

```python
st.markdown('<div data-demo-id="my-element">', unsafe_allow_html=True)
# Your content here
st.markdown('</div>', unsafe_allow_html=True)
```

Then reference it in `demo_script.yaml`:
```yaml
element: '[data-demo-id="my-element"]'
```

## Testing

Run the test script to verify all components:

```bash
cd marketing_app
python test_demo.py
```

Expected output:
```
✓ PASS - Demo script YAML
✓ PASS - Auto Demo JavaScript  
✓ PASS - Main app
✓ YAML is valid
  Scenes: 26
  Duration: 2m 46s
✓ ALL TESTS PASSED
```

## Troubleshooting

### Recording doesn't start
- Ensure you granted screen sharing permission
- Try refreshing the page and clicking Auto Demo again

### No audio in the video (Bot mode)
- Make sure you selected "Browser tab" and checked "Share tab audio"
- Try Chrome or Edge for best audio capture support
- Alternative: Use "I present" mode with your microphone

### Elements not highlighting
- Check that `data-demo-id` attributes exist in the app
- Verify the selector in `demo_script.yaml` matches
- Open browser console (F12) to see any errors

### Video has green line at bottom
- This is fixed automatically by ensuring even dimensions
- If it persists, check browser console for dimension warnings

### Tour skips pages
- Streamlit may take time to re-render after navigation
- Increase wait times in `auto_demo.js` if needed
- Check browser console for navigation errors

## Browser Compatibility

| Browser | Screen Recording | Tab Audio | Microphone | Recommended |
|---------|-----------------|-----------|------------|-------------|
| Chrome  | ✅ | ✅ | ✅ | ✅ Yes |
| Edge    | ✅ | ✅ | ✅ | ✅ Yes |
| Firefox | ✅ | ⚠️ Limited | ✅ | ⚠️ OK |
| Safari  | ✅ | ❌ No | ✅ | ❌ No |

## Backup

A backup of the original app was created at:
```
Campaign-Intelligence-and-GenAI-Copy-Studio/BACKUP_20261222_132118/
```

To restore the original app:
```bash
cp -r BACKUP_20261222_132118/marketing_app/* marketing_app/
```

## Technical Details

### Architecture

1. **Demo Script** (`demo_script.yaml`)
   - YAML format with 26 scenes
   - Each scene: page, text, element, action, duration

2. **JavaScript Controller** (`auto_demo.js`)
   - Parses YAML script
   - Controls navigation and highlighting
   - Manages Web Speech API
   - Handles MediaRecorder API
   - Mixes audio streams with Web Audio API

3. **App Integration** (`app.py`)
   - Loads demo script and JavaScript
   - Injects via `st.components.v1.html`
   - Adds `data-demo-id` attributes to elements

### Audio Mixing

```
Bot Mode:
  Screen Video → MediaRecorder
  Tab Audio (Web Speech) → MediaRecorder
  
Manual Mode:
  Screen Video → MediaRecorder
  Microphone → Web Audio Context → MediaRecorder
```

### Recording Flow

1. User clicks "Start Recording"
2. Browser shows screen picker
3. User selects tab/window/screen
4. MediaRecorder starts
5. Tour runs (bot mode) or user presents (manual mode)
6. Recording stops automatically (bot) or manually
7. Video downloads as WebM or MP4

## License

This Auto Demo feature is part of the Marketing Intelligence app and follows the same license.

## Support

For issues or questions:
1. Check the Troubleshooting section above
2. Run `python test_demo.py` to verify setup
3. Check browser console (F12) for JavaScript errors
4. Review `demo_script.yaml` for syntax errors
