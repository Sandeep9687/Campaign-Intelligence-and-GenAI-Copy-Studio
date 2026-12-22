# Auto Demo Feature - Deployment Checklist

## Pre-Deployment

- [x] Backup created: `BACKUP_20261222_132118/`
- [x] Demo script created: `demo_script.yaml` (26 scenes, 2m 46s)
- [x] JavaScript created: `demo_assets/auto_demo.js` (23KB)
- [x] App modified: `app.py` with demo integration
- [x] Data-demo-id attributes added to key elements
- [x] Test script created: `test_demo.py`
- [x] Documentation created: `AUTO_DEMO_README.md`
- [x] All tests passing

## Deployment Steps

### 1. Run Tests

```bash
cd marketing_app
python test_demo.py
```

Expected: `✓ ALL TESTS PASSED`

### 2. Deploy to Databricks Apps

```bash
# Option A: Using Databricks CLI
databricks apps deploy marketing_app

# Option B: Using Databricks UI
# 1. Go to Databricks workspace
# 2. Navigate to Apps
# 3. Create new app or update existing
# 4. Upload marketing_app folder
# 5. Configure SQL warehouse resource
# 6. Deploy
```

### 3. Verify Deployment

- [ ] App loads successfully
- [ ] All 6 pages render correctly
- [ ] Data loads from Unity Catalog
- [ ] No console errors (F12)

### 4. Test Auto Demo Feature

- [ ] "🎬 Auto Demo" button appears in top-right
- [ ] Clicking button opens modal panel
- [ ] Both modes selectable (Bot narrates / I present)
- [ ] Captions toggle works
- [ ] Start Recording opens browser screen picker

### 5. Test Bot Narrates Mode

- [ ] Select "Browser tab" in screen picker
- [ ] Check "Share tab audio" (if available)
- [ ] Recording starts automatically
- [ ] Bot navigates through pages
- [ ] Synthesized voice plays
- [ ] Elements highlight correctly
- [ ] Captions appear (if enabled)
- [ ] Recording stops automatically after last scene
- [ ] Video downloads successfully
- [ ] Video plays with audio

### 6. Test I Present Mode

- [ ] Microphone permission requested
- [ ] Recording UI shows timer
- [ ] Pause button works
- [ ] Resume button works
- [ ] Stop & Save button works
- [ ] Video downloads successfully
- [ ] Video contains microphone audio

## Post-Deployment

### Verify Video Output

- [ ] Video file exists in downloads
- [ ] Filename format: `marketing-intelligence-demo-YYYY-MM-DD-HHMMSS.webm`
- [ ] Video plays in media player
- [ ] Video dimensions are even (no green line)
- [ ] Audio is present (Bot mode: check tab audio was shared)
- [ ] Visual quality is acceptable
- [ ] Duration matches tour length (~2m 46s for bot mode)

### Check for Issues

- [ ] No JavaScript errors in console
- [ ] No broken highlights
- [ ] No navigation failures
- [ ] No audio glitches
- [ ] No recording failures

## Rollback Plan

If issues occur, restore from backup:

```bash
# Stop the app
# Restore original files
cp -r BACKUP_20261222_132118/marketing_app/* marketing_app/

# Redeploy
databricks apps deploy marketing_app
```

## Known Limitations

1. **Audio Capture (Bot Mode)**
   - Web Speech API audio may not be captured in all browsers
   - Best results: Chrome/Edge with "Share tab audio" checked
   - Alternative: Use "I present" mode with microphone

2. **Browser Compatibility**
   - Chrome/Edge: Full support ✅
   - Firefox: Limited tab audio support ⚠️
   - Safari: No tab audio support ❌

3. **Streamlit Rendering**
   - Page navigation may take 1-2 seconds
   - Wait times are built into the tour
   - If pages don't load, increase wait times in `auto_demo.js`

## Things to Check Manually

1. **Visual Tour Quality**
   - [ ] All pages appear in correct order
   - [ ] Highlights appear on correct elements
   - [ ] No overlapping highlights
   - [ ] Captions are readable
   - [ ] No UI elements blocking content

2. **Narration Quality**
   - [ ] Voice is clear and natural
   - [ ] Pacing is appropriate
   - [ ] No awkward pauses
   - [ ] Technical terms are explained
   - [ ] Total duration under 4 minutes

3. **Data Accuracy**
   - [ ] Script uses only real features
   - [ ] No invented numbers or metrics
   - [ ] Campaign names match actual data
   - [ ] Descriptions match actual functionality

4. **User Experience**
   - [ ] Button is easy to find
   - [ ] Modal is clear and intuitive
   - [ ] Instructions are helpful
   - [ ] Recording process is smooth
   - [ ] Video download is automatic

5. **Edge Cases**
   - [ ] Works after page refresh
   - [ ] Works with different screen sizes
   - [ ] Handles user canceling screen picker
   - [ ] Handles user stopping screen share mid-recording
   - [ ] Handles browser tab switching

## Success Criteria

✅ All tests pass  
✅ App deploys without errors  
✅ Auto Demo button appears and works  
✅ Bot mode completes full tour  
✅ Manual mode records successfully  
✅ Videos download and play correctly  
✅ No console errors  
✅ Documentation is complete  

## Support

If you encounter issues:

1. Check `AUTO_DEMO_README.md` Troubleshooting section
2. Run `python test_demo.py` to verify setup
3. Check browser console (F12) for errors
4. Verify `demo_script.yaml` syntax
5. Test in Chrome/Edge for best compatibility

## Maintenance

To update the tour:

1. Edit `demo_script.yaml` to change narration or scenes
2. Add new `data-demo-id` attributes in `app.py` for new elements
3. Test changes with `python test_demo.py`
4. Redeploy the app

## Backup Information

- **Location**: `Campaign-Intelligence-and-GenAI-Copy-Studio/BACKUP_20261222_132118/`
- **Contents**: Original `marketing_app/` folder
- **Date**: 2026-12-22 13:21:18 UTC
- **Size**: ~54KB (app.py)
